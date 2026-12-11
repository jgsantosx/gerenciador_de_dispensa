import { Router } from 'express';
import { z } from 'zod';
import { pool, withTransaction } from '../db.js';
import { HttpError, idParam } from '../http.js';

const r = Router();

const itemBody = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(100),
  unit_id: z.number().int().positive('Escolha uma unidade'),
  category_id: z.number().int().positive().nullable().default(null),
  consumption_per_day: z.number().min(0, 'Consumo/dia não pode ser negativo').default(0),
  safety_buffer_pct: z.number().min(0, 'Margem não pode ser negativa').max(1000).default(10),
  target_monthly_qty: z.number().positive('Meta mensal deve ser maior que zero').nullable().default(null),
});

r.get('/', async (_req, res) => {
  const [rows] = await pool.query(`
    SELECT i.*, u.short AS unit, c.name AS category
    FROM items i
    LEFT JOIN units u ON u.id = i.unit_id
    LEFT JOIN categories c ON c.id = i.category_id
    ORDER BY i.name`);
  res.json(rows);
});

r.post('/', async (req, res) => {
  const it = itemBody.parse(req.body);
  const [result]: any = await pool.query(
    `INSERT INTO items (name, unit_id, category_id, consumption_per_day, safety_buffer_pct, target_monthly_qty)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [it.name, it.unit_id, it.category_id, it.consumption_per_day, it.safety_buffer_pct, it.target_monthly_qty],
  );
  res.status(201).json({ id: result.insertId });
});

r.put('/:id', async (req, res) => {
  const id = idParam.parse(req.params.id);
  const it = itemBody.parse(req.body);
  const [result]: any = await pool.query(
    `UPDATE items SET name = ?, unit_id = ?, category_id = ?, consumption_per_day = ?,
                      safety_buffer_pct = ?, target_monthly_qty = ?
     WHERE id = ?`,
    [it.name, it.unit_id, it.category_id, it.consumption_per_day, it.safety_buffer_pct, it.target_monthly_qty, id],
  );
  if (!result.affectedRows) throw new HttpError(404, 'Item não encontrado');
  res.json({ ok: true });
});

// Excluir um item apaga também o histórico de movimentações e as linhas dele nas listas de compras.
// Os DELETEs são explícitos para funcionar mesmo em bancos criados sem ON DELETE CASCADE.
r.delete('/:id', async (req, res) => {
  const id = idParam.parse(req.params.id);
  await withTransaction(async (conn) => {
    await conn.query('DELETE FROM shopping_list_items WHERE item_id = ?', [id]);
    await conn.query('DELETE FROM stock_movements WHERE item_id = ?', [id]);
    const [result]: any = await conn.query('DELETE FROM items WHERE id = ?', [id]);
    if (!result.affectedRows) throw new HttpError(404, 'Item não encontrado');
  });
  res.status(204).end();
});

export default r;
