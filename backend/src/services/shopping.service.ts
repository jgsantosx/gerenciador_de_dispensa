import dayjs from 'dayjs';
import { pool, withTransaction } from '../db.js';
import { listCurrentStock } from './stock.service.js';
import type { StockRow } from './stock.service.js';

export type ShoppingList = {
  list_id: number | null; // null = ainda não foi gerada para esse mês
  items: { id: number; item_id: number; name: string; needed_qty: number; unit: string | null }[];
};

/**
 * Quanto comprar no mês:
 *   mensal      = meta mensal, ou consumo/dia × dias do mês
 *   necessidade = mensal × (1 + margem%) − estoque atual, nunca negativa
 */
export function neededQty(item: StockRow, daysInMonth: number): number {
  const monthly = item.target_monthly_qty ?? Number(item.consumption_per_day ?? 0) * daysInMonth;
  const withBuffer = monthly * (1 + Number(item.safety_buffer_pct ?? 0) / 100);
  return Math.max(0, Number((withBuffer - Number(item.current_qty)).toFixed(3)));
}

/** (Re)gera a lista do mês só com os itens que precisam ser comprados. */
export async function generateShoppingList(year: number, month: number): Promise<ShoppingList> {
  const days = dayjs(`${year}-${String(month).padStart(2, '0')}-01`).daysInMonth();
  const needed = (await listCurrentStock())
    .map((it) => ({ item_id: it.id, qty: neededQty(it, days) }))
    .filter((n) => n.qty > 0);

  await withTransaction(async (conn) => {
    const [list]: any = await conn.query(
      `INSERT INTO shopping_lists (year, month) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
      [year, month],
    );
    const listId = list.insertId;
    await conn.query('DELETE FROM shopping_list_items WHERE shopping_list_id = ?', [listId]);
    if (needed.length) {
      await conn.query('INSERT INTO shopping_list_items (shopping_list_id, item_id, needed_qty) VALUES ?', [
        needed.map((n) => [listId, n.item_id, n.qty]),
      ]);
    }
  });

  return getShoppingList(year, month);
}

export async function getShoppingList(year: number, month: number): Promise<ShoppingList> {
  const [lists]: any = await pool.query('SELECT id FROM shopping_lists WHERE year = ? AND month = ?', [
    year,
    month,
  ]);
  if (!lists.length) return { list_id: null, items: [] };

  const [items] = await pool.query(
    `SELECT sli.id, i.id AS item_id, i.name, sli.needed_qty, u.short AS unit
     FROM shopping_list_items sli
     JOIN items i ON i.id = sli.item_id
     LEFT JOIN units u ON u.id = i.unit_id
     WHERE sli.shopping_list_id = ? AND sli.needed_qty > 0
     ORDER BY i.name`,
    [lists[0].id],
  );
  return { list_id: lists[0].id, items: items as ShoppingList['items'] };
}
