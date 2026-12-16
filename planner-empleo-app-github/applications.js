const { configError, editorSchema, getAllPages, getDataSource, json, notion, readValue, toNotionProperty, validSession } = require('./_shared');

function buildProperties(schema, values) {
  const result = {};
  for (const field of schema) {
    if (!Object.prototype.hasOwnProperty.call(values || {}, field.name)) continue;
    const converted = toNotionProperty(field, values[field.name]);
    if (converted !== undefined && converted !== null) result[field.name] = converted;
  }
  return result;
}

module.exports = async function handler(req, res) {
  if (!validSession(req)) return json(res, 401, { error: 'Inicia sesión para continuar.' });
  const config = configError();
  if (config) return json(res, 503, { error: config });

  try {
    const dataSource = await getDataSource();
    const schema = editorSchema(dataSource);
    if (req.method === 'GET') {
      const pages = await getAllPages(dataSource.id, schema);
      const withAttachments = await Promise.all(pages.map(async (page) => {
        try {
          const children = await notion(`/blocks/${page.id}/children?page_size=100`);
          const attachments = (children.results || []).filter((block) => ['file','pdf'].includes(block.type)).map((block) => {
            const file = block[block.type] || {};
            return { name: file.name || 'Archivo adjunto', url: file.file?.url || file.url || file.external?.url || '', type: block.type };
          }).filter((file) => file.url);
          return { ...page, attachments };
        } catch { return { ...page, attachments: [] }; }
      }));
      return json(res, 200, {
        schema,
        pages: withAttachments.map((page) => ({
          id: page.id,
          url: page.url,
          createdTime: page.created_time,
          attachments: page.attachments,
          values: Object.fromEntries(schema.map((field) => [field.name, readValue(page.properties?.[field.name] ?? page.properties?.[field.id])])),
        })),
      });
    }

    if (req.method === 'POST') {
      const properties = buildProperties(schema, req.body?.values);
      const titleField = schema.find((field) => field.type === 'title');
      if (!titleField || !properties[titleField.name]?.title?.[0]?.text?.content) {
        return json(res, 400, { error: 'Completa el campo de título de la candidatura.' });
      }
      const created = await notion('/pages', { method: 'POST', body: JSON.stringify({ parent: { data_source_id: dataSource.id }, properties }) });
      return json(res, 201, { id: created.id, url: created.url });
    }

    if (req.method === 'PATCH') {
      const pageId = String(req.body?.id || '').replace(/[^a-f0-9-]/gi, '');
      if (!pageId) return json(res, 400, { error: 'Falta el identificador de la candidatura.' });
      const properties = buildProperties(schema, req.body?.values);
      if (!Object.keys(properties).length) return json(res, 400, { error: 'No hay cambios para guardar.' });
      const updated = await notion(`/pages/${pageId}`, { method: 'PATCH', body: JSON.stringify({ properties }) });
      return json(res, 200, { id: updated.id, url: updated.url });
    }

    if (req.method === 'DELETE') {
      const pageId = String(req.body?.id || '').replace(/[^a-f0-9-]/gi, '');
      if (!pageId) return json(res, 400, { error: 'Falta el identificador de la candidatura.' });
      const archived = await notion(`/pages/${pageId}`, { method: 'PATCH', body: JSON.stringify({ in_trash: true }) });
      return json(res, 200, { id: archived.id, in_trash: true });
    }

    return json(res, 405, { error: 'Método no permitido.' });
  } catch (error) {
    const status = error.status === 401 ? 502 : error.status === 403 ? 403 : error.status === 404 ? 404 : 502;
    const message = error.status === 403
      ? 'Notion denegó el acceso. Comprueba que la conexión está añadida a la base y tiene permisos de lectura y edición.'
      : error.status === 404
        ? 'No encuentro esa base. Comprueba el enlace y que la conexión tenga acceso.'
        : error.message || 'No pude conectar con Notion.';
    return json(res, status, { error: message });
  }
};
