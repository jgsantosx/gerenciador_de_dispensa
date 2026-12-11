import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../api';
import type { Item } from '../api';

export default function MovementForm({ onMoved }: { onMoved: () => void }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [itemId, setItemId] = useState<number>();
  const [type, setType] = useState<'in' | 'out'>('in');
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.items
      .list()
      .then((r) => {
        setItems(r);
        if (r[0]) setItemId(r[0].id);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!itemId) return;
    setSaving(true);
    setError('');
    try {
      // a API recusa saída maior que o saldo; a mensagem dela aparece abaixo do formulário
      await api.stocks.move({ item_id: itemId, type, qty: Number(qty), note });
      setQty('');
      setNote('');
      onMoved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (items?.length === 0) {
    return <p className="hint">Cadastre um item na aba Itens antes de lançar movimentações.</p>;
  }

  return (
    <form className="grid grid-2" onSubmit={submit}>
      <div>
        <label>Item</label>
        <select value={itemId ?? ''} onChange={(e) => setItemId(Number(e.target.value))}>
          {items?.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Tipo</label>
        <select value={type} onChange={(e) => setType(e.target.value as 'in' | 'out')}>
          <option value="in">Entrada</option>
          <option value="out">Saída</option>
        </select>
      </div>

      <div>
        <label>Quantidade</label>
        <input type="number" min="0.001" step="0.001" value={qty} onChange={(e) => setQty(e.target.value)} required />
      </div>

      <div>
        <label>Observação</label>
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button className="primary" type="submit" disabled={saving}>
          {saving ? 'Lançando…' : 'Lançar'}
        </button>
      </div>
    </form>
  );
}
