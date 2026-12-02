package cl.levelup.backend.controllers;

import cl.levelup.backend.dto.RegistroRequest;
import cl.levelup.backend.dto.UsuarioResponse;
import cl.levelup.backend.models.Usuario;
import cl.levelup.backend.services.UsuarioService;

import cl.levelup.backend.dto.LoginRequest;
import cl.levelup.backend.dto.LoginResponse;
import cl.levelup.backend.services.JwtService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;

import java.time.Instant;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.DeleteMapping;

@RestController
public class AuthController {

    private final UsuarioService usuarioService;
    private final JwtService jwtService;

    public AuthController(UsuarioService usuarioService, JwtService jwtService) {
        this.usuarioService = usuarioService;
        this.jwtService = jwtService;
    }

    @PostMapping("/api/v1/auth/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioResponse registrar(
            @Valid @RequestBody RegistroRequest request) {

        Usuario usuario = usuarioService.registrar(request);

        return new UsuarioResponse(
            usuario.getId(),
            usuario.getNombre(),
            usuario.getCorreo(),
            usuario.getRol()
        );
    }
    @PostMapping("/api/v1/auth/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {

        Usuario usuario = usuarioService.autenticar(request);
        String token = jwtService.generarToken(usuario);

        ResponseCookie cookie = ResponseCookie
            .from("levelup_session", token)
            .httpOnly(true)
            .secure(false)
            .sameSite("Strict")
            .path("/api/v1/auth")
            .maxAge(JwtService.DURACION_SEGUNDOS)
            .build();

        response.addHeader(
            HttpHeaders.SET_COOKIE,
            cookie.toString()
        );

        UsuarioResponse datosUsuario = new UsuarioResponse(
            usuario.getId(),
            usuario.getNombre(),
            usuario.getCorreo(),
            usuario.getRol()
        );

        return new LoginResponse(
            token,
            JwtService.DURACION_SEGUNDOS,
            datosUsuario
        );
    }

    @GetMapping("/api/v1/auth/sesion")
    public LoginResponse recuperarSesion(
            @CookieValue(name = "levelup_session", required = false) String token,
            HttpServletResponse response) {

        response.setHeader(HttpHeaders.CACHE_CONTROL, "no-store");

        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "No hay una sesión activa"
            );
        }
    

        try {
            Jwt jwt = jwtService.validarToken(token);

            Instant ahora = Instant.now();
            Instant vencimiento = jwt.getExpiresAt();

            if (vencimiento == null || !vencimiento.isAfter(ahora)) {
                throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "La sesión venció"
                );
            }
        
            Long idUsuario = Long.valueOf(jwt.getSubject());
            Usuario usuario = usuarioService.obtenerPorId(idUsuario);

            UsuarioResponse datosUsuario = new UsuarioResponse(
                usuario.getId(),
                usuario.getNombre(),
                usuario.getCorreo(),
                usuario.getRol()
            );

            long segundosRestantes =
                vencimiento.getEpochSecond() - ahora.getEpochSecond();

            return new LoginResponse(token, segundosRestantes, datosUsuario);

        } catch (JwtException | NumberFormatException exception) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Sesión no válida o vencida"
            );
        }
    }
    @DeleteMapping("/api/v1/auth/sesion")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cerrarSesion(HttpServletResponse response) {

        ResponseCookie cookie = ResponseCookie
            .from("levelup_session", "")
            .httpOnly(true)
            .secure(false)
            .sameSite("Strict")
            .path("/api/v1/auth")
            .maxAge(0)
            .build();

        response.addHeader(
            HttpHeaders.SET_COOKIE,
            cookie.toString()
        );
    }
}