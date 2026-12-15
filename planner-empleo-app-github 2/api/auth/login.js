const crypto = require('node:crypto');
const { configError, issueCookie, json } = require('../_shared');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Método no permitido.' });
  const config = configError();
  if (config) return json(res, 503, { error: config });
  const supplied = String(req.body?.password || '');
  const expected = process.env.APP_PASSWORD;
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return json(res, 401, { error: 'La contraseña no coincide.' });
  issueCookie(res);
  return json(res, 200, { ok: true });
};
