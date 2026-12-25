package br.com.lojinha.api;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Mesmas regras de js/pedido.js. O servidor confere de novo porque qualquer um pode chamar a API sem passar pela tela.
@Embeddable
public record Entrega(
        @NotNull(message = "Informe o nome e o sobrenome.")
        @Pattern(regexp = ".*\\S\\s+\\S.*", message = "Informe o nome e o sobrenome.")
        @Size(max = 120, message = "O nome pode ter até 120 letras.")
        String nome,

        @NotNull(message = "Informe um e-mail válido.")
        @Pattern(regexp = "[^\\s@]+@[^\\s@]+\\.[^\\s@]+", message = "Informe um e-mail válido.")
        @Size(max = 254, message = "O e-mail pode ter até 254 letras.")
        String email,

        @NotNull(message = "Informe o telefone com DDD.")
        @Pattern(regexp = "\\D*(\\d\\D*){10,11}", message = "Informe o telefone com DDD.")
        @Size(max = 20, message = "O telefone pode ter até 20 caracteres.")
        String telefone,

        @NotNull(message = "Informe o CEP com 8 números.")
        @Pattern(regexp = "\\d{5}-?\\d{3}", message = "Informe o CEP com 8 números.")
        String cep,

        @NotBlank(message = "Informe a rua ou avenida.")
        @Size(max = 200, message = "A rua pode ter até 200 letras.")
        String rua,

        @NotBlank(message = "Informe o número.")
        @Size(max = 20, message = "O número pode ter até 20 caracteres.")
        String numero,

        @Size(max = 100, message = "O complemento pode ter até 100 letras.")
        String complemento,

        @NotBlank(message = "Informe o bairro.")
        @Size(max = 100, message = "O bairro pode ter até 100 letras.")
        String bairro,

        @NotBlank(message = "Informe a cidade.")
        @Size(max = 100, message = "A cidade pode ter até 100 letras.")
        String cidade,

        @NotNull(message = "Escolha o estado.")
        @Pattern(regexp = "[A-Z]{2}", message = "Escolha o estado.")
        String uf
) {
}
