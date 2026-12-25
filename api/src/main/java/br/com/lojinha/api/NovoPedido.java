package br.com.lojinha.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

// O que o navegador envia. Não há campo de preço: quem define o valor é o servidor.
public record NovoPedido(
        @NotEmpty(message = "O carrinho está vazio.")
        @Size(max = 100, message = "O pedido pode ter até 100 produtos diferentes.")
        List<@NotNull(message = "Item inválido.") @Valid Item> itens,

        @NotNull(message = "Informe os dados de entrega.")
        @Valid Entrega entrega
) {
    public record Item(
            @NotBlank(message = "Informe o código do produto.")
            String codigo,

            @Min(value = 1, message = "A quantidade mínima é 1.")
            @Max(value = 999, message = "A quantidade máxima por produto é 999.")
            int quantidade
    ) {
    }
}
