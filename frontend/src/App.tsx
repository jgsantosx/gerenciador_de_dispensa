import { NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Items from './pages/Items';
import Stock from './pages/Stock';
import Shopping from './pages/Shopping';


export default function App() {
return (
<>
<nav>
<strong>Dispensa</strong>
<NavLink to="/" end>Dashboard</NavLink>
<NavLink to="/items">Itens</NavLink>
<NavLink to="/stock">Estoque</NavLink>
<NavLink to="/shopping">Lista de Compras</NavLink>
</nav>
<div className="container">
<Routes>
<Route path="/" element={<Dashboard />} />
<Route path="/items" element={<Items />} />
<Route path="/stock" element={<Stock />} />
<Route path="/shopping" element={<Shopping />} />
</Routes>
</div>
</>
);
}