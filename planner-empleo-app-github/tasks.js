const { configError, editorSchema, getAllPages, getDataSource, json, notion, validSession } = require('./_shared');

const norm = (value) => String(value || '').trim().toLocaleLowerCase('es');
const safeId = (value) => String(value || '').replace(/[^a-f0-9-]/gi, '');

module.exports = async function handler(req, res) {
  if (!validSession(req)) return json(res, 401, { error: 'Inicia sesión para continuar.' });
  const config = configError();
  if (config) return json(res, 503, { error: config });
  const databaseId = process.env.NOTION_TASKS_DATABASE_ID;
  if (!databaseId) return json(res, 503, { error: 'Falta configurar NOTION_TASKS_DATABASE_ID en Vercel.' });

  try {
    const source = await getDataSource(databaseId);
    const schema = editorSchema(source);
    const title = schema.find((field) => field.type === 'title');
    const relation = schema.find((field) => norm(field.name) === 'candidatura' && field.type === 'relation');
    const date = schema.find((field) => norm(field.name) === 'fecha' && field.type === 'date');
    const done = schema.find((field) => norm(field.name) === 'hecha' && field.type === 'checkbox');
    if (!title || !relation || !date || !done) return json(res, 400, { error: 'La base Tareas pendientes necesita Tarea (título), Candidatura (relación), Fecha y Hecha (casilla).' });

    if (req.method === 'GET') {
      const pages = await getAllPages(source.id, schema);
      const tasks = pages.map((page) => {
        const props = page.properties || {};
        const get = (field) => props[field.name] || props[field.id];
        return {
          id: page.id,
          title: get(title)?.title?.map((part) => part.plain_text || part.text?.content || '').join('') || '',
          applicationId: get(relation)?.relation?.[0]?.id || '',
          date: get(date)?.date?.start || '',
          done: Boolean(get(done)?.checkbox),
        };
      });
      return json(res, 200, { tasks });
    }

    if (req.method === 'POST') {
      const applicationId = safeId(req.body?.applicationId);
      const taskTitle = String(req.body?.title || '').trim();
      const taskDate = String(req.body?.date || '').slice(0, 10);
      if (!applicationId || !taskTitle || !taskDate) return json(res, 400, { error: 'Completa la tarea, la candidatura y la fecha.' });
      const properties = {
        [title.name]: { title: [{ text: { content: taskTitle.slice(0, 2000) } }] },
        [relation.name]: { relation: [{ id: applicationId }] },
        [date.name]: { date: { start: taskDate } },
        [done.name]: { checkbox: false },
      };
      const page = await notion('/pages', { method: 'POST', body: JSON.stringify({ parent: { data_source_id: source.id }, properties }) });
      return json(res, 201, { id: page.id });
    }

    if (req.method === 'PATCH') {
      const id = safeId(req.body?.id);
      if (!id || typeof req.body?.done !== 'boolean') return json(res, 400, { error: 'No pude identificar la tarea o su estado.' });
      const page = await notion(`/pages/${id}`, { method: 'PATCH', body: JSON.stringify({ properties: { [done.name]: { checkbox: req.body.done } } }) });
      return json(res, 200, { id: page.id, done: req.body.done });
    }
    return json(res, 405, { error: 'Método no permitido.' });
  } catch (error) {
    const status = error.status === 401 ? 502 : error.status === 403 ? 403 : error.status === 404 ? 404 : 502;
    const message = error.status === 403
      ? 'Notion denegó el acceso a Tareas pendientes. Añade la conexión de la app a esa base.'
      : error.status === 404
        ? 'No encuentro Tareas pendientes. Comprueba el ID y el acceso de la conexión.'
        : error.message || 'No pude conectar con Tareas pendientes.';
    return json(res, status, { error: message });
  }
};
