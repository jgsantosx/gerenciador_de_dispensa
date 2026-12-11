import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { HttpError, idParam } from '../http.js';

const r = Router();

const categoryBody = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(60),
});

r.get('/', async (_req, res) => {
  const [rows] = await pool.query('SELECT id, name FROM categories ORDER BY name');
  res.json(rows);
});

r.post('/', async (req, res) => {
  const { name } = categoryBody.parse(req.body);
  const [result]: any = await pool.query('INSERT INTO categories (name) VALUES (?)', [name]);
  res.status(201).json({ id: result.insertId });
});

r.put('/:id', async (req, res) => {
  const id = idParam.parse(req.params.id);
  const { name } = categoryBody.parse(req.body);
  const [result]: any = await pool.query('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
  if (!result.affectedRows) throw new HttpError(404, 'Categoria não encontrada');
  res.json({ ok: true });
});

r.delete('/:id', async (req, res) => {
  const id = idParam.parse(req.params.id);
  const [result]: any = await pool.query('DELETE FROM categories WHERE id = ?', [id]);
  if (!result.affectedRows) throw new HttpError(404, 'Categoria não encontrada');
  res.status(204).end();
});

export default r;
