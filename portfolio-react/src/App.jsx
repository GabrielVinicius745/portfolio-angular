import { Link, Route, Routes } from 'react-router-dom';
import Home from './Home.jsx';
import Login from './Login.jsx';
import Gestao from './Gestao.jsx';
import RotaPrivada from './RotaPrivada.jsx';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route element={<RotaPrivada />}>
        <Route path="/gestao" element={<Gestao />} />
      </Route>
      <Route path="*" element={<main><h2>Página não encontrada</h2><p>Este endereço não existe no Portfólio.</p><Link to="/">Voltar para o início</Link></main>} />
    </Routes>
  );
}

export default App;
