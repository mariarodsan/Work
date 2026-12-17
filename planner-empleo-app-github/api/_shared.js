const crypto = require('node:crypto');

const COOKIE_NAME = 'job_planner_session';
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const NOTION_VERSION = '2026-12-01';

function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map((part) => {
    const [key, ...rest] = part.trim().split('=');
    return [key, decodeURIComponent(rest.join('='))];
  }).filter(([key]) => key));
}

function sign(expiry, secret) {
  return crypto.createHmac('sha256', secret).update(String(expiry)).digest('hex');
}

function validSession(req) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return false;
  const token = parseCookies(req.headers.cookie || '')[COOKIE_NAME];
  if (!token) return false;
  const [expiry, supplied] = token.split('.');
  if (!expiry || !supplied || Number(expiry) < Math.floor(Date.now() / 1000)) return false;
  const expected = sign(expiry, secret);
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function issueCookie(res) {
  const expiry = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const value = `${expiry}.${sign(expiry, process.env.SESSION_SECRET)}`;
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_SECONDS}`);
}

function clearCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}

function json(res, status, body) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(body);
}

function configError() {
  if (!process.env.APP_PASSWORD) return 'Falta configurar APP_PASSWORD.';
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) return 'SESSION_SECRET debe tener al menos 32 caracteres.';
  if (!process.env.NOTION_API_TOKEN) return 'Falta configurar NOTION_API_TOKEN.';
  if (!process.env.NOTION_DATABASE_ID) return 'Falta configurar NOTION_DATABASE_ID.';
  return null;
}

async function notion(path, options = {}) {
  const response = await fetch(`https://api.notion.com/v1${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.NOTION_API_TOKEN}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.message || `Notion respondió ${response.status}.`);
    error.status = response.status;
    error.code = body.code;
    throw error;
  }
  return body;
}

function textFromRichText(items = []) {
  return items.map((item) => item.plain_text || item.text?.content || '').join('');
}

function readValue(property) {
  if (!property) return '';
  switch (property.type) {
    case 'title': return textFromRichText(property.title);
    case 'rich_text': return textFromRichText(property.rich_text);
    case 'url': return property.url || '';
    case 'select': return property.select?.name || '';
    case 'status': return property.status?.name || '';
    case 'multi_select': return (property.multi_select || []).map((item) => item.name).join(', ');
    case 'date': return property.date?.start || '';
    case 'number': return property.number ?? '';
    case 'checkbox': return Boolean(property.checkbox);
    case 'email': return property.email || '';
    case 'phone_number': return property.phone_number || '';
    case 'people': return (property.people || []).map((item) => item.name).filter(Boolean).join(', ');
    case 'created_time': return property.created_time || '';
    case 'last_edited_time': return property.last_edited_time || '';
    case 'formula': return readValue(property.formula);
    case 'rollup': return property.rollup?.array?.map(readValue).filter(Boolean).join(', ') || '';
    default: return '';
  }
}

function editorSchema(dataSource) {
  return Object.entries(dataSource.properties || {}).map(([name, p]) => ({
    id: p.id,
    name,
    type: p.type,
    options: p[p.type]?.options?.map((option) => option.name) || [],
  }));
}

function toNotionProperty(field, value) {
  const raw = typeof value === 'string' ? value.trim() : value;
  if (raw === '' || raw === null || raw === undefined) return null;
  switch (field.type) {
    case 'title': return { title: [{ text: { content: String(raw).slice(0, 2000) } }] };
    case 'rich_text': return { rich_text: [{ text: { content: String(raw).slice(0, 2000) } }] };
    case 'url': return { url: String(raw) };
    case 'select': return { select: { name: String(raw) } };
    case 'status': return { status: { name: String(raw) } };
    case 'date': return { date: { start: String(raw) } };
    case 'number': return { number: Number(raw) };
    case 'checkbox': return { checkbox: raw === true || raw === 'true' || raw === 'Sí' };
    case 'email': return { email: String(raw) };
    case 'phone_number': return { phone_number: String(raw) };
    case 'multi_select': return { multi_select: String(raw).split(',').map((name) => name.trim()).filter(Boolean).map((name) => ({ name })) };
    default: return undefined;
  }
}

async function getDataSource(databaseId = process.env.NOTION_DATABASE_ID) {
  const database = await notion(`/databases/${databaseId}`);
  const sources = database.data_sources || [];
  if (!sources.length) throw new Error('No encontré una fuente de datos en esa base. Comprueba que compartiste la base correcta con la conexión.');
  const details = await Promise.all(sources.map((source) => notion(`/data_sources/${source.id}`)));
  const score = (source) => Object.keys(source.properties || {}).reduce((total, name) => total + (['empresa','company','puesto','position','url'].includes(name.trim().toLocaleLowerCase('es')) ? 1 : 0), 0);
  const ranked = details.sort((a, b) => score(b) - score(a));
  // A database can contain more than one data source. Prefer the one that
  // actually contains rows, even when another source has a similar schema.
  for (const source of ranked) {
    const result = await notion(`/data_sources/${source.id}/query`, {
      method: 'POST',
      body: JSON.stringify({ page_size: 1 }),
    });
    if (result.results?.length) return source;
  }
  return ranked[0];
}

async function getAllPages(sourceId, schema = []) {
  const pages = [];
  let cursor;
  // Notion API 2026-12-01 returns only the title property for data-source
  // queries unless every requested property is named in filter_properties.
  const properties = schema.map((field) => field.name);
  do {
    const query = new URLSearchParams();
    for (const property of properties) query.append('filter_properties', property);
    const result = await notion(`/data_sources/${sourceId}/query?${query.toString()}`, {
      method: 'POST',
      body: JSON.stringify({ page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) }),
    });
    pages.push(...(result.results || []));
    cursor = result.has_more ? result.next_cursor : undefined;
  } while (cursor && pages.length < 1000);
  return pages;
}

module.exports = { clearCookie, configError, editorSchema, getAllPages, getDataSource, issueCookie, json, notion, readValue, toNotionProperty, validSession };
