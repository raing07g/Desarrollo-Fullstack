package cl.levelup.backend.dto;

public record LoginResponse(
    String token,
    long expiresIn,
    UsuarioResponse usuario
) {
}