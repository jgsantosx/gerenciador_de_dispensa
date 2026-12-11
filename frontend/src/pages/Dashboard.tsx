import { useEffect, useState } from 'react';
import { api } from '../api';
import type { StockRow } from '../api';


export default function Dashboard(){
const [rows, setRows] = useState<StockRow[]>([]);
useEffect(() => { api.stocks.current().then(setRows).catch(console.error); }, []);


return (
<div className="card">
<h1 style={{marginTop:0}}>Estoque Atual</h1>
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
);
}