import { Router } from 'express';
import { pool } from '../db.js';

const r = Router();

// Listar categorias
r.get('/', async (_req, res) => {
  const [rows] = await pool.query('SELECT id, name FROM categories ORDER BY name');
  res.json(rows);
});

// Criar categoria
r.post('/', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ message: 'name é obrigatório' });

  const [result]: any = await pool.query('INSERT INTO categories (name) VALUES (?)', [name]);
  res.status(201).json({ id: result.insertId });
});

// Atualizar categoria
r.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const name = String(req.body?.name || '').trim();
  if (!id || !name) return res.status(400).json({ message: 'id e name são obrigatórios' });

  await pool.query('UPDATE categories SET name=? WHERE id=?', [name, id]);
  res.json({ ok: true });
});

// Deletar categoria
r.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ message: 'id inválido' });

  await pool.query('DELETE FROM categories WHERE id=?', [id]);
  res.status(204).end();
});

export default r;
