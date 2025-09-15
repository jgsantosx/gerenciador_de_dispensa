import { Router } from 'express';
import dayjs from 'dayjs';
import { pool } from '../db';
const r = Router();


r.post('/generate', async (req, res) => {
const year = Number(req.body.year) || dayjs().year();
const month = Number(req.body.month) || dayjs().month()+1; // 1..12
const daysInMonth = dayjs(`${year}-${String(month).padStart(2,'0')}-01`).daysInMonth();


const [items]: any = await pool.query(`
SELECT i.id, i.name, i.consumption_per_day, i.safety_buffer_pct, i.target_monthly_qty,
COALESCE(SUM(CASE WHEN m.type='in' THEN m.qty ELSE 0 END),0) -
COALESCE(SUM(CASE WHEN m.type='out' THEN m.qty ELSE 0 END),0) AS current_qty
FROM items i
LEFT JOIN stock_movements m ON m.item_id=i.id
GROUP BY i.id`);


const needed = items.map((it: any) => {
const monthly = it.target_monthly_qty ?? (Number(it.consumption_per_day || 0) * daysInMonth);
const buffer = monthly * (Number(it.safety_buffer_pct || 0)/100);
const need = Math.max(0, monthly + buffer - Number(it.current_qty || 0));
return { item_id: it.id, needed_qty: Number(need.toFixed(3)) };
});


const [insList]: any = await pool.query(`INSERT INTO shopping_lists (year, month) VALUES (?,?)
ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`, [year, month]);
const listId = insList.insertId;


await pool.query(`DELETE FROM shopping_list_items WHERE shopping_list_id=?`, [listId]);
const values = needed.map(n => [listId, n.item_id, n.needed_qty]);
if (values.length) {
await pool.query(`INSERT INTO shopping_list_items (shopping_list_id, item_id, needed_qty) VALUES ?`, [values]);
}


res.json({ list_id: listId, items: needed });
});


r.get('/:year/:month', async (req, res) => {
const { year, month } = req.params;
const [rows] = await pool.query(`
SELECT sli.id, i.name, sli.needed_qty, u.short AS unit
FROM shopping_list_items sli
JOIN items i ON i.id=sli.item_id
JOIN units u ON u.id=i.unit_id
WHERE sli.shopping_list_id = (
SELECT id FROM shopping_lists WHERE year=? AND month=?
)
ORDER BY i.name`, [year, month]);
res.json(rows);
});


export default r;