import { Router } from 'express';
import { pool } from '../db.js'; // <- adicione .js

const r = Router();


r.get('/', async (_req, res) => {
const [rows] = await pool.query(`SELECT i.*, u.short AS unit, c.name AS category
FROM items i
LEFT JOIN units u ON u.id=i.unit_id
LEFT JOIN categories c ON c.id=i.category_id
ORDER BY i.name`);
res.json(rows);
});


r.post('/', async (req, res) => {
const { name, unit_id, category_id, consumption_per_day, safety_buffer_pct, target_monthly_qty } = req.body;
const [result]: any = await pool.query(
`INSERT INTO items (name, unit_id, category_id, consumption_per_day, safety_buffer_pct, target_monthly_qty)
VALUES (?,?,?,?,?,?)`,
[name, unit_id, category_id ?? null, consumption_per_day ?? 0, safety_buffer_pct ?? 10, target_monthly_qty ?? null]
);
res.status(201).json({ id: result.insertId });
});


export default r;