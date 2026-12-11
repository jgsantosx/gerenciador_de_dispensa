import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Item } from '../api';
import ItemForm from '../components/ItemForm';

const fmt = (n: number | null | undefined) => (n == null ? '-' : Number(n).toLocaleString('pt-BR'));

export default function Items() {
  const [items, setItems] = useState<Item[]>([]);
  const [editing, setEditing] = useState<Item | null>(null);
  const [error, setError] = useState('');

  const load = () => {
    api.items
      .list()
      .then(setItems)
      .catch((e: Error) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  async function remove(item: Item) {
    if (!confirm(`Excluir "${item.name}"? O histórico de movimentações dele também será apagado.`)) return;
    setError('');
    try {
      await api.items.remove(item.id);
      if (editing?.id === item.id) setEditing(null);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function saved() {
    setEditing(null);
    load();
  }

  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{editing ? `Editando: ${editing.name}` : 'Novo item'}</h2>
        {/* key remonta o formulário ao trocar de item, limpando o estado */}
        <ItemForm
          key={editing?.id ?? 'novo'}
          item={editing}
          onSaved={saved}
          onCancel={editing ? () => setEditing(null) : undefined}
        />
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Itens cadastrados</h2>
        {error && <p className="error">{error}</p>}
        <table className="table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Un</th>
              <th>Categoria</th>
              <th>Consumo/dia</th>
              <th>Margem %</th>
              <th>Meta mensal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>{i.name}</td>
                <td>{i.unit ?? i.unit_id}</td>
                <td>{i.category ?? '-'}</td>
                <td>{fmt(i.consumption_per_day)}</td>
                <td>{fmt(i.safety_buffer_pct)}</td>
                <td>{fmt(i.target_monthly_qty)}</td>
                <td className="row-actions">
                  <button type="button" onClick={() => setEditing(i)}>
                    Editar
                  </button>
                  <button type="button" className="danger" onClick={() => remove(i)}>
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="hint">
                  Nenhum item cadastrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
