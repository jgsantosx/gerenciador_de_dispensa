import { Router } from 'express';
import dayjs from 'dayjs';
import { z } from 'zod';
import { generateShoppingList, getShoppingList } from '../services/shopping.service.js';

const r = Router();

const year = z.coerce.number().int().min(2000).max(2100);
const month = z.coerce.number().int().min(1).max(12);

// Gera (ou recalcula) a lista do mês. Sem ano/mês, usa o mês atual.
r.post('/generate', async (req, res) => {
  const body = z
    .object({ year: year.default(dayjs().year()), month: month.default(dayjs().month() + 1) })
    .parse(req.body ?? {});
  res.json(await generateShoppingList(body.year, body.month));
});

r.get('/:year/:month', async (req, res) => {
  const params = z.object({ year, month }).parse(req.params);
  res.json(await getShoppingList(params.year, params.month));
});

export default r;
