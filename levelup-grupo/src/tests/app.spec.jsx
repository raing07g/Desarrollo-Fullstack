import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import Navbar from '../components/Navbar';
import Productos from '../pages/Productos';
import Registro from '../pages/Registro';
import Login from '../pages/Login';
import Contacto from '../pages/Contacto';

// La API se simula: estas pruebas no modifican los datos de MySQL.
const producto = {
  id: 101, nombre: 'Producto de prueba API', descripcion: 'Producto recibido de la API.',
  precio: 49990, stock: 4, imagen: '/img/ps5.jpg'
};
const usuario = { id: 7, nombre: 'Usuario de prueba', correo: 'prueba@ejemplo.cl', rol: 'CLIENTE' };
const sesion = { token: 'jwt-simulado-para-pruebas', expiresIn: 900, usuario };

function responder(datos, status = 200) {
  return Promise.resolve(new Response(status === 204 ? null : JSON.stringify(datos), {
    status, headers: { 'Content-Type': 'application/json' }
  }));
}

function completarRegistro() {
  for (const [etiqueta, valor] of [
    ['Nombre', usuario.nombre], ['Correo', usuario.correo],
    ['Edad', '22'], ['Contraseña', 'ClaveDePrueba2026!']
  ]) {
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
  }
  fireEvent.click(screen.getByLabelText('Acepto los términos y condiciones'));
}

describe('Level-Up: 10 pruebas de interfaz con API simulada', () => {
  let fetchSpy;

  beforeEach(() => {
    fetchSpy = spyOn(window, 'fetch').and.callFake((url, opciones = {}) => {
      if (url.endsWith('/productos')) return responder([producto]);
      if (url.endsWith('/sesion') && opciones.method === 'DELETE') return responder(null, 204);
      if (url.endsWith('/sesion')) return responder({}, 401);
      return responder({}, 200);
    });
  });

  afterEach(() => cleanup());

  it('1. Restringe el botón Admin según el rol del usuario', () => {
    const navegar = jasmine.createSpy('navegar');
    const { rerender } = render(<Navbar setPage={navegar} cartCount={0} />);
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Admin' })).toBeNull();
    rerender(<Navbar setPage={navegar} cartCount={0} usuario={usuario} />);
    expect(screen.queryByRole('button', { name: 'Admin' })).toBeNull();
    rerender(<Navbar setPage={navegar} cartCount={0} usuario={{ ...usuario, rol: 'ADMIN' }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Admin' }));
    expect(navegar).toHaveBeenCalledWith('admin');
  });

  it('2. Carga y muestra los productos recibidos desde la API', async () => {
    render(<Productos cart={[]} setCart={() => {}} />);
    expect(await screen.findByText(producto.nombre)).toBeTruthy();
    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:8080/api/v1/productos');
    expect(screen.getByText(producto.descripcion)).toBeTruthy();
  });

  it('3. Permite agregar y quitar un producto del carrito', async () => {
    const cambiarCarrito = jasmine.createSpy('cambiarCarrito');
    const { rerender } = render(<Productos cart={[]} setCart={cambiarCarrito} />);
    fireEvent.click(await screen.findByTestId('agregar-101'));
    expect(cambiarCarrito).toHaveBeenCalledWith([producto]);
    rerender(<Productos cart={[producto]} setCart={cambiarCarrito} />);
    fireEvent.click(screen.getByTestId('eliminar-0'));
    expect(cambiarCarrito).toHaveBeenCalledWith([]);
  });

  it('4. Rechaza un registro vacío antes de consultar al servidor', () => {
    render(<Registro />);
    fireEvent.submit(screen.getByRole('button', { name: 'Registrarme' }).closest('form'));
    expect(screen.getByText('Ingresa un nombre válido.')).toBeTruthy();
    expect(screen.getByText('Debes tener 18 años o más.')).toBeTruthy();
    expect(screen.getByText('La contraseña debe tener al menos 8 caracteres.')).toBeTruthy();
    expect(screen.getByText('Debes aceptar los términos y condiciones.')).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('5. Envía el registro válido y limpia el formulario tras recibir 201', async () => {
    fetchSpy.and.callFake(() => responder(usuario, 201));
    render(<Registro />);
    completarRegistro();
    fireEvent.submit(screen.getByRole('button', { name: 'Registrarme' }).closest('form'));
    expect(await screen.findByText('¡Cuenta registrada correctamente!')).toBeTruthy();
    const [url, opciones] = fetchSpy.calls.mostRecent().args;
    expect(url).toBe('http://localhost:8080/api/v1/auth/registro');
    expect(opciones.method).toBe('POST');
    expect(JSON.parse(opciones.body)).toEqual({
      nombre: usuario.nombre, correo: usuario.correo, edad: 22,
      password: 'ClaveDePrueba2026!', terminos: true
    });
    for (const etiqueta of ['Nombre', 'Correo', 'Edad', 'Contraseña']) {
      expect(screen.getByLabelText(etiqueta).value).toBe('');
    }
    expect(screen.getByLabelText('Acepto los términos y condiciones').checked).toBeFalse();
  });

  it('6. Entrega la sesión al padre después de un login correcto', async () => {
    fetchSpy.and.callFake(() => responder(sesion));
    const recibirSesion = jasmine.createSpy('recibirSesion');
    render(<Login onLogin={recibirSesion} setPage={() => {}} />);
    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: usuario.correo } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'ClaveDePrueba2026!' } });
    await act(async () => {
      fireEvent.submit(screen.getByRole('button', { name: 'Ingresar' }).closest('form'));
    });
    expect(recibirSesion).toHaveBeenCalledWith(sesion);
    expect(screen.getByLabelText('Contraseña').value).toBe('');
    expect(fetchSpy.calls.mostRecent().args[1].credentials).toBe('include');
  });

  it('7. Muestra el error de credenciales cuando el login responde 401', async () => {
    fetchSpy.and.callFake(() => responder({}, 401));
    const recibirSesion = jasmine.createSpy('recibirSesion');
    render(<Login onLogin={recibirSesion} setPage={() => {}} />);
    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: usuario.correo } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'incorrecta' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Ingresar' }).closest('form'));
    expect((await screen.findByRole('alert')).textContent).toContain('Correo o contraseña incorrectos');
    expect(recibirSesion).not.toHaveBeenCalled();
  });

  it('8. Recupera la sesión al cargar y la mantiene cerrada después del logout', async () => {
    let sesionActiva = true;
    fetchSpy.and.callFake((url, opciones = {}) => {
      if (url.endsWith('/productos')) return responder([producto]);
      if (opciones.method === 'DELETE') {
        sesionActiva = false;
        return responder(null, 204);
      }
      return sesionActiva ? responder(sesion) : responder({}, 401);
    });
    render(<App />);
    expect(await screen.findByText('Hola, Usuario de prueba')).toBeTruthy();
    cleanup();
    render(<App />);
    expect(await screen.findByText('Hola, Usuario de prueba')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    await screen.findByRole('button', { name: /iniciar sesión/i });
    expect(fetchSpy.calls.allArgs().some(([url, opciones]) =>
      url.endsWith('/sesion') && opciones.method === 'DELETE' && opciones.credentials === 'include'
    )).toBeTrue();
    cleanup();
    render(<App />);
    expect(await screen.findByRole('button', { name: /iniciar sesión/i })).toBeTruthy();
    expect(screen.queryByText('Hola, Usuario de prueba')).toBeNull();
  });

  it('9. Cierra la interfaz al agotarse el tiempo restante de la sesión', async () => {
    let resolverSesion;
    fetchSpy.and.callFake(url => url.endsWith('/productos')
      ? responder([producto])
      : new Promise(resolve => { resolverSesion = resolve; }));
    render(<App />);
    jasmine.clock().install();
    try {
      await act(async () => {
        resolverSesion(await responder({ ...sesion, expiresIn: 1 }));
      });
      expect(screen.getByText('Hola, Usuario de prueba')).toBeTruthy();
      act(() => jasmine.clock().tick(1001));
      expect(screen.queryByText('Hola, Usuario de prueba')).toBeNull();
      expect(screen.getByRole('alert').textContent).toContain('Tu sesión venció');
    } finally {
      cleanup();
      jasmine.clock().uninstall();
    }
  });

  it('10. Limpia Contacto después de su confirmación local', () => {
    render(<Contacto />);
    for (const [etiqueta, valor] of [
      ['Nombre', 'Carlos de prueba'], ['Correo', 'carlos@ejemplo.cl'],
      ['Asunto', 'Consulta de stock'], ['Mensaje', 'Quisiera consultar el stock disponible.']
    ]) {
      fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
    }
    fireEvent.submit(screen.getByRole('button', { name: 'Enviar mensaje' }).closest('form'));
    expect(screen.getByText('Mensaje enviado correctamente.')).toBeTruthy();
    for (const etiqueta of ['Nombre', 'Correo', 'Asunto', 'Mensaje']) {
      expect(screen.getByLabelText(etiqueta).value).toBe('');
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
