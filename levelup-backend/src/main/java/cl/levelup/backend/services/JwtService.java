package cl.levelup.backend.services;

import cl.levelup.backend.models.Usuario;
import java.time.Instant;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;

@Service
public class JwtService {

    public static final long DURACION_SEGUNDOS = 900;

    private final JwtEncoder jwtEncoder;
    private final JwtDecoder jwtDecoder;

    public JwtService(JwtEncoder jwtEncoder, JwtDecoder jwtDecoder) {
        this.jwtEncoder = jwtEncoder;
        this.jwtDecoder = jwtDecoder;
    }

    public String generarToken(Usuario usuario) {
        Instant ahora = Instant.now();

        JwtClaimsSet datos = JwtClaimsSet.builder()
            .issuer("levelup-api")
            .subject(usuario.getId().toString())
            .issuedAt(ahora)
            .expiresAt(ahora.plusSeconds(DURACION_SEGUNDOS))
            .claim("rol", usuario.getRol().name())
            .build();

        JwsHeader encabezado = JwsHeader
            .with(MacAlgorithm.HS256)
            .build();

        return jwtEncoder.encode(
            JwtEncoderParameters.from(encabezado, datos)
        ).getTokenValue();
    }

    public Jwt validarToken(String token) {
        return jwtDecoder.decode(token);
    }
}