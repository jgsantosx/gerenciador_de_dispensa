import { Router } from 'express';
import { pool } from '../db';
const r = Router();


// movimentar estoque
r.post('/move', async (req, res) => {
const { item_id, type, qty, note } = req.body;
await pool.query(`INSERT INTO stock_movements (item_id, type, qty, note) VALUES (?,?,?,?)`,
[item_id, type, qty, note ?? null]);
res.status(201).json({ ok: true });
});


// consultar estoque atual
r.get('/current', async (_req, res) => {
const [rows] = await pool.query(`
SELECT i.id, i.name, u.short AS unit,
COALESCE(SUM(CASE WHEN m.type='in' THEN m.qty ELSE 0 END),0) -
COALESCE(SUM(CASE WHEN m.type='out' THEN m.qty ELSE 0 END),0) AS current_qty
FROM items i
LEFT JOIN stock_movements m ON m.item_id=i.id
LEFT JOIN units u ON u.id=i.unit_id
GROUP BY i.id, i.name, u.short
ORDER BY i.name`);
res.json(rows);
});


export default r;