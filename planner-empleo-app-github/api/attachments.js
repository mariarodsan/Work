const { configError, json, validSession } = require('./_shared');

module.exports = async function handler(req, res) {
  if (!validSession(req)) return json(res, 401, { error: 'Inicia sesión para continuar.' });
  const config = configError();
  if (config) return json(res, 503, { error: config });
  if (req.method !== 'POST') return json(res, 405, { error: 'Método no permitido.' });
  try {
    const id = String(req.body?.id || '').replace(/[^a-f0-9-]/gi, '');
    const attachments = Array.isArray(req.body?.attachments) ? req.body.attachments : [];
    if (!id || attachments.length > 2) return json(res, 400, { error: 'Datos de adjuntos no válidos.' });
    const notionHeaders = { Authorization: `Bearer ${process.env.NOTION_API_TOKEN}`, 'Notion-Version': '2026-12-01' };
    const blocks = [];
    for (const item of attachments) {
      if (!item.filename || item.contentType !== 'application/pdf' || !item.base64) throw new Error('Solo se admiten archivos PDF.');
      const bytes = Buffer.from(item.base64, 'base64');
      if (bytes.length > 2000000) throw new Error('Cada PDF debe pesar menos de 2 MB.');
      const createdResponse = await fetch('https://api.notion.com/v1/file_uploads', { method: 'POST', headers: { ...notionHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'single_part', filename: item.filename, content_type: 'application/pdf' }) });
      const upload = await createdResponse.json();
      if (!createdResponse.ok) throw new Error(upload.message || 'Notion no pudo iniciar la carga del archivo.');
      const form = new FormData(); form.append('file', new Blob([bytes], { type: 'application/pdf' }), item.filename);
      const sentResponse = await fetch(`https://api.notion.com/v1/file_uploads/${upload.id}/send`, { method: 'POST', headers: notionHeaders, body: form });
      const sent = await sentResponse.json();
      if (!sentResponse.ok) throw new Error(sent.message || 'Notion no pudo recibir el archivo.');
      const completeResponse = await fetch(`https://api.notion.com/v1/file_uploads/${upload.id}/complete`, { method: 'POST', headers: { ...notionHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
      const complete = await completeResponse.json();
      if (!completeResponse.ok) throw new Error(complete.message || 'Notion no pudo completar la carga.');
      blocks.push({ object: 'block', type: 'file', file: { type: 'file_upload', file_upload: { id: upload.id }, name: item.filename } });
    }
    if (blocks.length) {
      const response = await fetch(`https://api.notion.com/v1/blocks/${id}/children`, { method: 'PATCH', headers: { ...notionHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({ children: blocks }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'No pude adjuntar los archivos a la candidatura.');
    }
    return json(res, 200, { ok: true });
  } catch (error) { return json(res, 502, { error: error.message || 'No pude subir los adjuntos a Notion.' }); }
};
