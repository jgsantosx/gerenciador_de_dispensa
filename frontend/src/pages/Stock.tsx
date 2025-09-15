import { useEffect, useState } from 'react';
import { api } from '../api';
import MovementForm from '../components/MovementForm';

type StockRow = {
  id: number;
  name: string;
  unit: string;
  current_qty: number;
};

export default function Stock(): JSX.Element {
  const [rows, setRows] = useState<StockRow[]>([]);

  // NÃO retornar Promise no effect:
  const load = () => {
    void api.stocks.current()
      .then((r: StockRow[]) => setRows(r))
      .catch(console.error);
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
                <td>{Number(r.current_qty).toLocaleString()}</td>{/* <- atenção ao L maiúsculo */}
                <td>{r.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
