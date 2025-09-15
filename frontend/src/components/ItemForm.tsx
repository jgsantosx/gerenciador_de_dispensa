import { useEffect, useState } from 'react';
import { api } from '../api';


export default function ItemForm({ onCreated }: { onCreated: () => void }){
const [name, setName] = useState('');
const [unit_id, setUnit] = useState<number>(1);
const [category_id, setCat] = useState<number | ''>('');
const [consumption_per_day, setCons] = useState<number>(0);
const [safety_buffer_pct, setBuf] = useState<number>(10);


async function submit(e: React.FormEvent){
e.preventDefault();
await api.items.create({ name, unit_id, category_id: category_id || null, consumption_per_day, safety_buffer_pct });
setName(''); setUnit(1); setCat(''); setCons(0); setBuf(10);
onCreated();
}


return (
<form className="grid grid-2" onSubmit={submit}>
<div>
<label>Nome</label>
<input value={name} onChange={e=>setName(e.target.value)} required />
</div>
<div>
<label>Unidade (ID)</label>
<input type="number" value={unit_id} onChange={e=>setUnit(Number(e.target.value))} />
</div>
<div>
<label>Categoria (ID opcional)</label>
<input type="number" value={category_id as number | undefined}
onChange={e=>setCat(e.target.value ? Number(e.target.value) : '')} />
</div>
<div>
<label>Consumo/dia</label>
<input type="number" step="0.001" value={consumption_per_day}
onChange={e=>setCons(Number(e.target.value))} />
</div>
<div>
<label>Buffer %</label>
<input type="number" value={safety_buffer_pct}
onChange={e=>setBuf(Number(e.target.value))} />
</div>
<div style={{alignSelf:'end'}}>
<button className="primary" type="submit">Salvar</button>
</div>
</form>
);
}