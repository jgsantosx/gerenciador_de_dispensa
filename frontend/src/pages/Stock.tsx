import { useEffect, useState } from 'react';
import { api } from '../api';
import type { StockRow } from '../api';
import MovementForm from '../components/MovementForm';

export default function Stock() {
  const [rows, setRows] = useState<StockRow[]>([]);

  const load = () => {
    api.stocks.current().then(setRows).catch(console.error);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Movimentar Estoque</h2>
        <MovementForm onMoved={load} />
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Estoque Atual</h2>
        <table className="table">
          <thead>
            <tr><th>Item</th><th>Qtd</th><th>Un</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{Number(r.current_qty).toLocaleString('pt-BR')}</td>
                <td>{r.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
