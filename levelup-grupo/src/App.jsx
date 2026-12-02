// src/App.jsx
import { useState, useEffect } from 'react';
import { recuperarSesion, cerrarSesion } from './services/authService';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Inicio from './pages/Inicio';
import Productos from './pages/Productos';
import Categorias from './pages/Categorias';
import Ofertas from './pages/Ofertas';
import Checkout from './pages/Checkout';
import PagoExitoso from './pages/PagoExitoso';
import PagoError from './pages/PagoError';
import Admin from './pages/Admin';
import Registro from './pages/Registro';
import Contacto from './pages/Contacto';
import Login from './pages/Login';

export default function App() {
  const [page, setPage] = useState('inicio');
  const [cart, setCart] = useState([]);
  const [sesion, setSesion] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const [errorSesion, setErrorSesion] = useState('');

  useEffect(() => {
    let activo = true;

    recuperarSesion()
      .then(datos => {
        if (activo) setSesion(datos);
      })
      .catch(error => {
        if (activo) setErrorSesion(error.message);
      })
      .finally(() => {
        if (activo) setCargandoSesion(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (!sesion) return;

    const temporizador = setTimeout(() => {
      setSesion(null);
      setPage('login');
      setErrorSesion('Tu sesión venció. Vuelve a iniciar sesión.');
    }, sesion.expiresIn * 1000);

    return () => clearTimeout(temporizador);
  }, [sesion]);

  const handleLogin = (datos) => {
    setErrorSesion('');
    setSesion(datos);
    setPage('inicio');
  };

  const handleLogout = async () => {
    setErrorSesion('');

    try {
      await cerrarSesion();
      setSesion(null);
      setPage('inicio');
    } catch (error) {
      setErrorSesion(error.message);
    }
  };

  const addToCart = (producto) => {
    setCart([...cart, producto]);
  };

  const renderPage = () => {
    switch (page) {
      case 'inicio':
        return <Inicio setPage={setPage} />;
      case 'productos':
        return <Productos cart={cart} setCart={setCart} addToCart={addToCart} setPage={setPage} />;
      case 'categorias':
        return <Categorias addToCart={addToCart} />;
      case 'ofertas':
        return <Ofertas addToCart={addToCart} />;
      case 'checkout':
        return <Checkout cart={cart} setPage={setPage} />;
      case 'pago-exitoso':
        return <PagoExitoso setPage={setPage} setCart={setCart} />;
      case 'pago-error':
        return <PagoError setPage={setPage} />;
      case 'admin':
        if (sesion?.usuario?.rol !== 'ADMIN') {
          return <p role="alert">No tienes permiso para acceder a este panel.</p>;
        }
        return <Admin />;
      case 'registro':
        return <Registro />;
      case 'contacto':
        return <Contacto />;
      case 'login':
        return <Login onLogin={handleLogin} setPage={setPage} />;
      default:
        return <Inicio setPage={setPage} />;
    }
  };

  if (cargandoSesion) {
    return <p role="status">Comprobando sesión...</p>;
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar setPage={setPage} cartCount={cart.length} usuario={sesion?.usuario} onLogout={handleLogout} />
      <main className="flex-grow-1">
        {errorSesion && <p role="alert">{errorSesion}</p>}
        {renderPage()}
      </main>
      <Footer />
    </div>
  );
}