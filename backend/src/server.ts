// src/server.ts
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import items from './routes/items.js';
import categories from './routes/categories.js';
import units from './routes/units.js';
import stocks from './routes/stocks.js';
import shopping from './routes/shopping.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/items', items);
app.use('/categories', categories);
app.use('/units', units);
app.use('/stocks', stocks);
app.use('/shopping', shopping);

app.get('/health', (_req, res) => res.json({ ok: true }));

const PORT = Number(process.env.PORT ?? 3333);
app.listen(PORT, () => console.log(`API on ${PORT}`));
