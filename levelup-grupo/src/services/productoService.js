const API_URL = "http://localhost:8080/api/v1/productos";

export async function obtenerProductos() {
    const respuesta = await fetch(API_URL);

    if (!respuesta.ok) {
        throw new Error("No se pudieron cargar los productos");
    }

    return respuesta.json();
}

export async function eliminarProducto(id) {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    if (!respuesta.ok) {
        throw new Error("No se pudo eliminar el producto");
    }
}

export async function crearProducto(producto) {
  const respuesta = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(producto)
  });

    if (!respuesta.ok) {
        throw new Error("No se pudo crear el producto");
    }

    return respuesta.json();

}