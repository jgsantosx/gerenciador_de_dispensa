import { Router } from 'express';
import { z } from 'zod';
import { listCurrentStock, moveStock } from '../services/stock.service.js';

const r = Router();

const movementBody = z.object({
  item_id: z.number().int().positive('Escolha um item'),
  type: z.enum(['in', 'out']),
  qty: z.number().positive('Quantidade deve ser maior que zero'),
  note: z
    .string()
    .trim()
    .max(255)
    .nullish()
    .transform((v) => v || null),
});

// Lançar entrada ou saída
r.post('/move', async (req, res) => {
  await moveStock(movementBody.parse(req.body));
  res.status(201).json({ ok: true });
});

// Estoque atual de cada item
r.get('/current', async (_req, res) => {
  res.json(await listCurrentStock());
});

export default r;
