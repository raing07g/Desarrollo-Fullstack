const API_URL = 'http://localhost:8080/api/v1/auth';

export async function registrarUsuario(datos) {
  const respuesta = await fetch(`${API_URL}/registro`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(datos)
  });

  if (!respuesta.ok) {
    throw new Error("No se pudo registrar la cuenta");
  }

  return respuesta.json();

}

export async function iniciarSesion(datos) {
  const respuesta = await fetch(`${API_URL}/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(datos)
  });

  if (respuesta.status === 401) {
    throw new Error('Correo o contraseña incorrectos');
  }

  if (!respuesta.ok) {
    throw new Error('No se pudo iniciar sesión');
  }

  return respuesta.json();
}

export async function recuperarSesion() {
  const respuesta = await fetch(`${API_URL}/sesion`, {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store'
  });

  if (respuesta.status === 401) {
    return null;
  }

  if (!respuesta.ok) {
    throw new Error('No se pudo recuperar la sesión');
  }

  return respuesta.json();
}

export async function cerrarSesion() {
  const respuesta = await fetch(`${API_URL}/sesion`, {
    method: 'DELETE',
    credentials: 'include'
  });

  if (!respuesta.ok) {
    throw new Error('No se pudo cerrar la sesión');
  }
}