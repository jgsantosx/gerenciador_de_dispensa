import { useEffect, useState } from 'react';
import type React from 'react';          // <- para usar React.FormEvent
import { api } from '../api';
import type { Item } from '../api';      // <- type-only import

export default function MovementForm({ onMoved }: { onMoved: () => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [itemId, setItemId] = useState<number>();
  const [type, setType] = useState<'in' | 'out'>('in');
  const [qty, setQty] = useState<number>(0);
  const [note, setNote] = useState('');

  useEffect(() => {
    void api.items.list().then((r: Item[]) => {   // void = não retorna Promise pro effect
      setItems(r);
      if (r[0]) setItemId(r[0].id);
    }).catch(console.error);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!itemId) return;
    await api.stocks.move({ item_id: itemId, type, qty, note });
    setQty(0); setNote('');
    onMoved();
  }

  return (
    <form className="grid grid-2" onSubmit={submit}>
      <div>
        <label>Item</label>
        <select value={itemId} onChange={e => setItemId(Number(e.target.value))}>
          {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
      </div>

      <div>
        <label>Tipo</label>
        <select value={type} onChange={e => setType(e.target.value as 'in' | 'out')}>
          <option value="in">Entrada</option>
          <option value="out">Saída</option>
        </select>
      </div>

      <div>
        <label>Quantidade</label>
        <input type="number" step="0.001" value={qty} onChange={e => setQty(Number(e.target.value))} />
      </div>

      <div>
        <label>Observação</label>
        <input value={note} onChange={e => setNote(e.target.value)} />
      </div>

      <div style={{ alignSelf: 'end' }}>
        <button className="primary" type="submit">Lançar</button>
      </div>
    </form>
  );
}
