import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Item } from '../api';
import ItemForm from '../components/ItemForm';

export default function Items(): JSX.Element {
  const [items, setItems] = useState<Item[]>([]);

  // agora retorna void
  const load = () => {
    void api.items.list().then(setItems).catch(console.error);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Novo Item</h2>
        <ItemForm onCreated={load} />
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Itens Cadastrados</h2>
        <table className="table">
          <thead>
            <tr><th>Nome</th><th>Un</th><th>Cat</th><th>Cons/dia</th><th>Buffer%</th></tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>{i.name}</td>
                <td>{(i as any).unit || i.unit_id}</td>
                <td>{(i as any).category || i.category_id || '-'}</td>
                <td>{i.consumption_per_day ?? 0}</td>
                <td>{i.safety_buffer_pct ?? 10}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
