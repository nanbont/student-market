import { isDatabaseConnected } from '../config/db.js';

export function getHealth(req, res) {
  res.json({
    status: 'ok',
    database: isDatabaseConnected() ? 'connected' : 'disconnected',
  });
}
