// src/components/Navbar.jsx


export default function Navbar({ setPage, cartCount, usuario, onLogout }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-3">
      <a className="navbar-brand text-warning fw-bold" onClick={() => setPage('inicio')} style={{ cursor: 'pointer' }}>
        LEVEL-UP GAMER
      </a>
      <div className="navbar-nav me-auto">
        <button className="nav-link btn btn-link text-white" onClick={() => setPage('inicio')}>Inicio</button>
        <button className="nav-link btn btn-link text-white" onClick={() => setPage('productos')}>Productos</button>
        <button className="nav-link btn btn-link text-white" onClick={() => setPage('categorias')}>Categorías</button>
        <button className="nav-link btn btn-link text-white" onClick={() => setPage('ofertas')}>Ofertas</button>
        <button className="nav-link btn btn-link text-white" onClick={() => setPage('contacto')}>Contacto</button>
        {usuario && usuario.rol === 'ADMIN' && (
          <button className="nav-link btn btn-link text-white" onClick={() => setPage('admin')}>Admin</button>
        )}
      </div>
      <div className="d-flex align-items-center gap-3">
        {usuario ? (
          <>
            <span className="navbar-text text-white">
              Hola, {usuario.nombre}
            </span>
            <button type="button" className="btn btn-outline-light" onClick={onLogout}>
              Cerrar sesión
            </button>
          </>
        ) : (
          <button className="btn btn-outline-light" onClick={() => setPage('login')}>
            Iniciar Sesión
          </button>
        )}
        <button className="btn btn-success" onClick={() => setPage('checkout')}>
          🛒 Carrito ({cartCount})
        </button>
      </div>
    </nav>
  );
}