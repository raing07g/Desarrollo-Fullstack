import { useState, useEffect } from 'react';
import { obtenerProductos, eliminarProducto, crearProducto } from '../services/productoService';

export default function Admin() {
  const [productosData, setProductosData] = useState([]);
  const [nuevo, setNuevo] = useState({
    nombre: '',
    precio: '',
    categoria: 'Nintendo',
    stock: '',
    oferta: false,
    imagen: 'https://via.placeholder.com/400x300'
  });
  const [error, setError] = useState('')

  useEffect(() => {
    obtenerProductos()
      .then(datos => {
        setProductosData(datos);
      }).catch(error => {
        setError(error.message);
      });
  }, []);

  const handleAgregar = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const producto = {
        nombre: nuevo.nombre,
        precio: Number(nuevo.precio),
        stock: Number(nuevo.stock),
        imagen: nuevo.imagen
      };
      await crearProducto(producto);

      const listaActualizada = await obtenerProductos();
      setProductosData(listaActualizada);

      setNuevo(actual => ({
        ...actual,
        nombre: '',
        precio: '',
        stock: ''
      }));

    } catch (error) {
      setError(error.message);
    }
  };

  const handleEliminar = async (id) => {
    setError('');

    try {
      await eliminarProducto(id);

      const listaActualizada = await obtenerProductos();

      setProductosData(listaActualizada);
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className="container my-4">
      <h2>Panel del Administrador</h2>
      {error && <p role="alert">{error}</p>}

      {/* Métricas del Dashboard */}
      <div className="row g-3 my-3">
        <div className="col-md-4">
          <div className="card bg-primary text-white p-3">
            <h5>Total Productos</h5>
            <h3>{productosData.length}</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card bg-success text-white p-3">
            <h5>Ventas del Mes</h5>
            <h3>1,234</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card bg-warning text-dark p-3">
            <h5>Usuarios Registrados</h5>
            <h3>890</h3>
          </div>
        </div>
      </div>

      {/* Formulario Agregar Producto */}
      <div className="card p-4 mb-4 shadow-sm">
        <h4>Agregar Nuevo Producto (CRUD)</h4>
        <form onSubmit={handleAgregar} className="row g-3">
          <div className="col-md-4">
            <input type="text" className="form-control" placeholder="Nombre" value={nuevo.nombre} required onChange={e => setNuevo({ ...nuevo, nombre: e.target.value })} />
          </div>
          <div className="col-md-2">
            <input type="number" className="form-control" placeholder="Precio" value={nuevo.precio} required onChange={e => setNuevo({ ...nuevo, precio: e.target.value })} />
          </div>
          <div className="col-md-3">
            <select className="form-select" value={nuevo.categoria} onChange={e => setNuevo({ ...nuevo, categoria: e.target.value })}>
              <option value="Nintendo">Nintendo</option>
              <option value="PlayStation">PlayStation</option>
              <option value="PC">PC</option>
            </select>
          </div>
          <div className="col-md-2">
            <label htmlFor="stock">Stock</label>
            <input
              id="stock"
              type="number"
              className="form-control"
              min="0"
              step="1"
              required
              value={nuevo.stock}
              onChange={e => setNuevo({
                ...nuevo,
                stock: e.target.value
              })}
            />
          </div>
          <div className="col-md-3">
            <button type="submit" className="btn btn-primary w-100">Guardar Producto</button>
          </div>
        </form>
      </div>

      {/* Tabla Mantenedor de Productos */}
      <div className="card p-3 shadow-sm">
        <h4>Mantenedor de Catálogo</h4>
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productosData.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.categoria}</td>
                <td>${p.precio.toLocaleString('es-CL')}</td>
                <td>
                  <button className="btn btn-danger btn-sm" onClick={() => handleEliminar(p.id)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}