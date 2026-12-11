export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333';

async function http<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  if (!res.ok) {
    // A API responde { message, issues? }; mostra a mensagem dela em vez do JSON cru
    const body = await res.json().catch(() => null);
    const issues = body?.issues?.map((i: { message: string }) => i.message).join('; ');
    throw new Error(issues || body?.message || `Erro ${res.status}`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export type Unit = { id: number; name: string; short: string };
export type Category = { id: number; name: string };
export type Item = {
  id: number;
  name: string;
  unit_id: number;
  category_id: number | null;
  unit?: string;
  category?: string | null;
  consumption_per_day: number;
  safety_buffer_pct: number;
  target_monthly_qty: number | null;
};
export type ItemInput = Omit<Item, 'id' | 'unit' | 'category'>;
export type StockRow = { id: number; name: string; unit: string | null; current_qty: number };
export type ShoppingList = {
  list_id: number | null; // null = lista ainda não gerada para o mês
  items: { id: number; item_id: number; name: string; needed_qty: number; unit: string | null }[];
};

const json = (method: string, data: unknown): RequestInit => ({ method, body: JSON.stringify(data) });

export const api = {
  items: {
    list: () => http<Item[]>('/items'),
    create: (data: ItemInput) => http<{ id: number }>('/items', json('POST', data)),
    update: (id: number, data: ItemInput) => http<{ ok: true }>(`/items/${id}`, json('PUT', data)),
    remove: (id: number) => http<void>(`/items/${id}`, { method: 'DELETE' }),
  },
  units: {
    list: () => http<Unit[]>('/units'),
  },
  categories: {
    list: () => http<Category[]>('/categories'),
  },
  stocks: {
    current: () => http<StockRow[]>('/stocks/current'),
    move: (data: { item_id: number; type: 'in' | 'out'; qty: number; note?: string }) =>
      http<{ ok: true }>('/stocks/move', json('POST', data)),
  },
  shopping: {
    generate: (year: number, month: number) => http<ShoppingList>('/shopping/generate', json('POST', { year, month })),
    get: (year: number, month: number) => http<ShoppingList>(`/shopping/${year}/${month}`),
  },
};
