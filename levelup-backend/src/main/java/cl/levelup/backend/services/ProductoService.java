package cl.levelup.backend.services;

import cl.levelup.backend.models.Producto;
import java.util.List;
import org.springframework.stereotype.Service;
import cl.levelup.backend.repositories.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;


@Service
public class ProductoService {

    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    public List<Producto> obtenerTodos() {
        return productoRepository.findAll();
    }

    public Producto guardarProducto(Producto producto) {
        return productoRepository.save(producto);
    }

    public Producto obtenerPorId(Long id) {
        return productoRepository.findById(id).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Producto no encontrado"
            ));
    }

    public Producto actualizarProducto(Long id, Producto datos) {
        Producto existente = obtenerPorId(id);
        existente.setNombre(datos.getNombre());
        existente.setDescripcion(datos.getDescripcion());
        existente.setPrecio(datos.getPrecio());
        existente.setStock(datos.getStock());
        existente.setImagen(datos.getImagen());
        return productoRepository.save(existente);
    }

    public void eliminarProducto(Long id) {
        Producto existente = obtenerPorId(id);
        productoRepository.delete(existente);
    }
    
} 