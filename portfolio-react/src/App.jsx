import { Route, Routes } from 'react-router-dom';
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
      <Route path="*" element={<main><h2>Página não encontrada</h2><p>O endereço informado não existe.</p><a href="/">Voltar ao início</a></main>} />
    </Routes>
  );
}

export default App;
