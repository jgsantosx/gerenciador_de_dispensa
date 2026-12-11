import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { HttpError, idParam } from '../http.js';

const r = Router();

const unitBody = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(50),
  short: z.string().trim().min(1, 'Sigla é obrigatória').max(10),
});

r.get('/', async (_req, res) => {
  const [rows] = await pool.query('SELECT id, name, short FROM units ORDER BY name');
  res.json(rows);
});

r.post('/', async (req, res) => {
  const { name, short } = unitBody.parse(req.body);
  const [result]: any = await pool.query('INSERT INTO units (name, short) VALUES (?, ?)', [name, short]);
  res.status(201).json({ id: result.insertId });
});

r.put('/:id', async (req, res) => {
  const id = idParam.parse(req.params.id);
  const { name, short } = unitBody.parse(req.body);
  const [result]: any = await pool.query('UPDATE units SET name = ?, short = ? WHERE id = ?', [name, short, id]);
  if (!result.affectedRows) throw new HttpError(404, 'Unidade não encontrada');
  res.json({ ok: true });
});

// Unidade usada por algum item não pode ser excluída (o errorHandler devolve 409).
r.delete('/:id', async (req, res) => {
  const id = idParam.parse(req.params.id);
  const [result]: any = await pool.query('DELETE FROM units WHERE id = ?', [id]);
  if (!result.affectedRows) throw new HttpError(404, 'Unidade não encontrada');
  res.status(204).end();
});

export default r;
