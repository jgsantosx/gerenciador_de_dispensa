import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { api } from '../api';
import type { Category, Item, ItemInput, Unit } from '../api';

// Campos numéricos ficam como texto enquanto o usuário digita; viram número no envio.
type FormState = Record<
  'name' | 'unit_id' | 'category_id' | 'consumption_per_day' | 'safety_buffer_pct' | 'target_monthly_qty',
  string
>;

const EMPTY: FormState = {
  name: '',
  unit_id: '',
  category_id: '',
  consumption_per_day: '0',
  safety_buffer_pct: '10',
  target_monthly_qty: '',
};

function toForm(item: Item): FormState {
  return {
    name: item.name,
    unit_id: String(item.unit_id),
    category_id: item.category_id ? String(item.category_id) : '',
    consumption_per_day: String(item.consumption_per_day ?? 0),
    safety_buffer_pct: String(item.safety_buffer_pct ?? 10),
    target_monthly_qty: item.target_monthly_qty != null ? String(item.target_monthly_qty) : '',
  };
}

type Props = {
  item?: Item | null; // com item = edição; sem item = cadastro
  onSaved: () => void;
  onCancel?: () => void;
};

export default function ItemForm({ item, onSaved, onCancel }: Props) {
  const [units, setUnits] = useState<Unit[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<FormState>(item ? toForm(item) : EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.units.list(), api.categories.list()])
      .then(([u, c]) => {
        setUnits(u);
        setCategories(c);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  const set = (field: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const data: ItemInput = {
      name: form.name,
      unit_id: Number(form.unit_id),
      category_id: form.category_id ? Number(form.category_id) : null,
      consumption_per_day: Number(form.consumption_per_day || 0),
      safety_buffer_pct: Number(form.safety_buffer_pct || 0),
      target_monthly_qty: form.target_monthly_qty ? Number(form.target_monthly_qty) : null,
    };
    setSaving(true);
    setError('');
    try {
      if (item) await api.items.update(item.id, data);
      else await api.items.create(data);
      if (!item) setForm(EMPTY);
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="grid grid-2" onSubmit={submit}>
      <div>
        <label>Nome</label>
        <input value={form.name} onChange={set('name')} required />
      </div>
      <div>
        <label>Unidade</label>
        <select value={form.unit_id} onChange={set('unit_id')} required>
          <option value="">Selecione…</option>
          {units?.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.short})
            </option>
          ))}
        </select>
        {units?.length === 0 && (
          <p className="hint">Nenhuma unidade cadastrada. Rode <code>npm run seed</code> no backend.</p>
        )}
      </div>
      <div>
        <label>Categoria (opcional)</label>
        <select value={form.category_id} onChange={set('category_id')}>
          <option value="">Sem categoria</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label>Consumo por dia</label>
        <input type="number" min="0" step="0.001" value={form.consumption_per_day} onChange={set('consumption_per_day')} />
      </div>
      <div>
        <label>Margem de segurança (%)</label>
        <input type="number" min="0" step="0.01" value={form.safety_buffer_pct} onChange={set('safety_buffer_pct')} />
      </div>
      <div>
        <label>Meta mensal (opcional)</label>
        <input
          type="number"
          min="0"
          step="0.001"
          value={form.target_monthly_qty}
          onChange={set('target_monthly_qty')}
          placeholder="em branco = consumo/dia × dias do mês"
        />
      </div>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button className="primary" type="submit" disabled={saving}>
          {saving ? 'Salvando…' : item ? 'Salvar alterações' : 'Cadastrar'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
