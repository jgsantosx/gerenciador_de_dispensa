import { useEffect, useState } from 'react';
import { api } from '../api';
import type { ShoppingList } from '../api';

const validPeriod = (year: number, month: number) =>
  Number.isInteger(year) && year >= 2000 && year <= 2100 && Number.isInteger(month) && month >= 1 && month <= 12;

export default function Shopping() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [list, setList] = useState<ShoppingList | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Ao abrir a página ou trocar o mês, mostra a lista já gerada (se houver)
  useEffect(() => {
    setList(null);
    setError('');
    if (!validPeriod(year, month)) return;
    let ignore = false;
    api.shopping
      .get(year, month)
      .then((l) => !ignore && setList(l))
      .catch((e: Error) => !ignore && setError(e.message));
    return () => {
      ignore = true;
    };
  }, [year, month]);

  async function generate() {
    setLoading(true);
    setError('');
    try {
      setList(await api.shopping.generate(year, month));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const period = `${String(month).padStart(2, '0')}/${year}`;

  return (
    <div className="card">
      <h1 style={{ marginTop: 0 }}>Lista de Compras</h1>
      <div className="grid grid-2" style={{ marginBottom: 12 }}>
        <div>
          <label>Ano</label>
          <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} />
        </div>
        <div>
          <label>Mês</label>
          <input type="number" min={1} max={12} value={month} onChange={(e) => setMonth(Number(e.target.value))} />
        </div>
        <div className="actions">
          <button className="primary" onClick={generate} disabled={loading || !validPeriod(year, month)}>
            {loading ? 'Gerando…' : list?.list_id ? 'Recalcular' : 'Gerar'}
          </button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {list?.list_id === null && <p className="hint">Nenhuma lista gerada para {period}. Clique em Gerar.</p>}
      {list?.list_id != null && list.items.length === 0 && (
        <p className="hint">Nada para comprar em {period}: o estoque cobre o mês.</p>
      )}
      {list != null && list.items.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Comprar</th>
              <th>Un</th>
            </tr>
          </thead>
          <tbody>
            {list.items.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{Number(r.needed_qty).toLocaleString('pt-BR')}</td>
                <td>{r.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
