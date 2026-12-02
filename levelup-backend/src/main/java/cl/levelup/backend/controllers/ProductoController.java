package cl.levelup.backend.controllers;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import cl.levelup.backend.models.Producto;
import cl.levelup.backend.services.ProductoService;
import java.util.List;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.http.HttpStatus;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    // Metodo 
    @GetMapping("/api/v1/productos")
    public List<Producto> obtenerProductos() {
        return productoService.obtenerTodos();
    }
    
    @SecurityRequirement(name = "bearerAuth")
    @PostMapping("/api/v1/productos")
    @ResponseStatus(HttpStatus.CREATED)
    public Producto crearProducto(@Valid @RequestBody Producto producto) {
        return productoService.guardarProducto(producto);
    }

    @GetMapping("/api/v1/productos/{id}")
    public Producto obtenerProductoPorId(@PathVariable Long id) {
        return productoService.obtenerPorId(id);
    }
    
    @SecurityRequirement(name = "bearerAuth")
    @PutMapping("/api/v1/productos/{id}")
    public Producto actualizarProducto(@PathVariable Long id, @Valid @RequestBody Producto producto) {
        return productoService.actualizarProducto(id, producto);
    }

    @SecurityRequirement(name = "bearerAuth")
    @DeleteMapping("/api/v1/productos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminarProducto(@PathVariable Long id) {
        productoService.eliminarProducto(id);
    }

}

