const { clearCookie, json } = require('../_shared');

module.exports = function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Método no permitido.' });
  clearCookie(res);
  return json(res, 200, { ok: true });
};
