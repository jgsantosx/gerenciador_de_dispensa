export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333';


async function http(path: string, opts: RequestInit = {}) {
const res = await fetch(`${API_URL}${path}`, {
headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
...opts,
});
if (!res.ok) throw new Error(await res.text());
return res.json();
}


export type Unit = { id: number; name: string; short: string };
export type Category = { id: number; name: string };
export type Item = {
id: number;
name: string;
unit_id: number;
category_id?: number | null;
unit?: string;
category?: string;
consumption_per_day?: number;
safety_buffer_pct?: number;
target_monthly_qty?: number | null;
};


export const api = {
items: {
list: () => http('/items'),
create: (data: Partial<Item>) => http('/items', { method: 'POST', body: JSON.stringify(data) }),
},
stocks: {
current: () => http('/stocks/current'),
move: (data: { item_id: number; type: 'in' | 'out'; qty: number; note?: string }) =>
http('/stocks/move', { method: 'POST', body: JSON.stringify(data) }),
},
shopping: {
generate: (year: number, month: number) =>
http('/shopping/generate', { method: 'POST', body: JSON.stringify({ year, month }) }),
get: (year: number, month: number) => http(`/shopping/${year}/${month}`),
},
};