package cl.levelup.backend.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegistroRequest(

    @NotBlank(message = "El nombre es obligatorio")
    @Size(min = 3, message = "El nombre debe tener al menos 3 caracteres")
    String nombre,

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "El correo no es válido")
    String correo,

    @NotBlank(message = "La contraseña es obligatoria")
    @Size(min = 8, message = "La contraseña debe tener al menos 8 caracteres")
    String password,

    @NotNull(message = "La edad es obligatoria")
    @Min(value = 18, message = "Debes tener 18 años o más")
    Integer edad,

    @NotNull(message = "Debes aceptar los términos")
    @AssertTrue(message = "Debes aceptar los términos")
    Boolean terminos

) {
    public RegistroRequest {
        if (nombre != null) {
            nombre = nombre.trim();
        }
    }
}