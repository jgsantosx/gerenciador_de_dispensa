import { useState } from 'react';
import { api } from '../api';


export default function Shopping(){
const today = new Date();
const [year, setYear] = useState(today.getFullYear());
const [month, setMonth] = useState(today.getMonth() + 1);
const [rows, setRows] = useState<any[]>([]);
const [loading, setLoading] = useState(false);


async function generate(){
setLoading(true);
try {
await api.shopping.generate(year, month);
const data = await api.shopping.get(year, month);
setRows(data);
} finally { setLoading(false); }
}


return (
<div className="card">
<h1 style={{marginTop:0}}>Lista de Compras</h1>
<div className="grid grid-2" style={{marginBottom:12}}>
<div>
<label>Ano</label>
<input type="number" value={year} onChange={e=>setYear(Number(e.target.value))} />
</div>
<div>
<label>Mês</label>
<input type="number" min={1} max={12} value={month} onChange={e=>setMonth(Number(e.target.value))} />
</div>
<div style={{alignSelf:'end'}}>
<button className="primary" onClick={generate} disabled={loading}>
{loading ? 'Gerando...' : 'Gerar'}
</button>
</div>
</div>


<table className="table">
<thead>
<tr><th>Item</th><th>Necessidade</th><th>Un</th></tr>
</thead>
<tbody>
{rows.map((r, idx) => (
<tr key={idx}><td>{r.name}</td><td>{r.needed_qty}</td><td>{r.unit}</td></tr>
))}
</tbody>
</table>
</div>
);
}