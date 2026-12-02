package cl.levelup.backend.dto;

import cl.levelup.backend.models.Rol;

public record UsuarioResponse(
    Long id,
    String nombre,
    String correo,
    Rol rol
) {
}