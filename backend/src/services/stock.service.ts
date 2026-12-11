import { pool, withTransaction } from '../db.js';
import { HttpError } from '../http.js';

/** Saldo de um item: entradas − saídas. Espera as movimentações com o alias `m`. */
const BALANCE = `COALESCE(SUM(CASE WHEN m.type = 'in' THEN m.qty ELSE -m.qty END), 0)`;

export type StockRow = {
  id: number;
  name: string;
  unit: string | null;
  consumption_per_day: number;
  safety_buffer_pct: number;
  target_monthly_qty: number | null;
  current_qty: number;
};

export type Movement = {
  item_id: number;
  type: 'in' | 'out';
  qty: number;
  note: string | null;
};

/** Estoque atual de todos os itens, com os parâmetros de consumo usados na lista de compras. */
export async function listCurrentStock(): Promise<StockRow[]> {
  const [rows] = await pool.query(`
    SELECT i.id, i.name, u.short AS unit,
           i.consumption_per_day, i.safety_buffer_pct, i.target_monthly_qty,
           ${BALANCE} AS current_qty
    FROM items i
    LEFT JOIN stock_movements m ON m.item_id = i.id
    LEFT JOIN units u ON u.id = i.unit_id
    GROUP BY i.id, u.short
    ORDER BY i.name`);
  return rows as StockRow[];
}

/** Registra uma entrada ou saída. Uma saída maior que o saldo é recusada. */
export async function moveStock(mv: Movement): Promise<void> {
  await withTransaction(async (conn) => {
    // Trava a linha do item: duas saídas ao mesmo tempo não passam juntas pela checagem de saldo.
    const [items]: any = await conn.query('SELECT id FROM items WHERE id = ? FOR UPDATE', [mv.item_id]);
    if (!items.length) throw new HttpError(404, 'Item não encontrado');

    if (mv.type === 'out') {
      const [[{ balance }]]: any = await conn.query(
        `SELECT ${BALANCE} AS balance FROM stock_movements m WHERE m.item_id = ?`,
        [mv.item_id],
      );
      if (mv.qty > Number(balance)) {
        throw new HttpError(409, `Estoque insuficiente: o saldo atual é ${Number(balance)}.`);
      }
    }

    await conn.query('INSERT INTO stock_movements (item_id, type, qty, note) VALUES (?, ?, ?, ?)', [
      mv.item_id,
      mv.type,
      mv.qty,
      mv.note,
    ]);
  });
}
