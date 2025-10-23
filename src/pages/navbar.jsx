
import { Link } from 'react-router-dom';
import '../styles/Navbar.css'; 

function Navbar() {
  return (
    <div className="navbar-container"> 
      <h1>ÁGORA LITERARIA</h1>
      <nav>
        <ul>
          <li><Link to="inicio">Inicio</Link></li>
          <li><Link to="/busqueda">Búsqueda</Link></li>
          <li><Link to="/catalogo">Catálogo</Link></li>
          <li><Link to="/recomendaciones">Recomendaciones</Link></li>
          <li><Link to="/reseñas">Reseñas</Link></li>
          <li><Link to="/contacto">Contacto</Link></li>
        </ul>
      </nav>
    </div>
  );
}

export default Navbar;