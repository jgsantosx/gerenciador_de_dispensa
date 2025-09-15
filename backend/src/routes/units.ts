import { Router } from 'express';
import { pool } from '../db.js';

const r = Router();

// Listar unidades
r.get('/', async (_req, res) => {
  const [rows] = await pool.query('SELECT id, name, short FROM units ORDER BY name');
  res.json(rows);
});

// Criar unidade
r.post('/', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const short = String(req.body?.short || '').trim();
  if (!name || !short) return res.status(400).json({ message: 'name e short são obrigatórios' });

  const [result]: any = await pool.query(
    'INSERT INTO units (name, short) VALUES (?,?)',
    [name, short]
  );
  res.status(201).json({ id: result.insertId });
});

// Atualizar unidade
r.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const name = String(req.body?.name || '').trim();
  const short = String(req.body?.short || '').trim();
  if (!id || !name || !short) return res.status(400).json({ message: 'id, name e short são obrigatórios' });

  await pool.query('UPDATE units SET name=?, short=? WHERE id=?', [name, short, id]);
  res.json({ ok: true });
});

// Deletar unidade
r.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ message: 'id inválido' });

  await pool.query('DELETE FROM units WHERE id=?', [id]);
  res.status(204).end();
});

export default r;
