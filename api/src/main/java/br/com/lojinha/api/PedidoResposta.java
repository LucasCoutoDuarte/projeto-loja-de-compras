package br.com.lojinha.api;

import java.time.Instant;
import java.util.List;

// O que a API devolve: os mesmos campos que js/pedido.js usa para mostrar o pedido.
public record PedidoResposta(String numero, Instant criadoEm, List<Item> itens, long totalCentavos, Entrega entrega) {
    public record Item(String nome, int quantidade, long totalCentavos) {
    }

    static PedidoResposta de(Pedido pedido) {
        List<Item> itens = pedido.getItens().stream()
                .map(item -> new Item(item.getNome(), item.getQuantidade(), item.getTotalCentavos()))
                .toList();
        return new PedidoResposta(String.valueOf(pedido.getId()), pedido.getCriadoEm(), itens,
                pedido.getTotalCentavos(), pedido.getEntrega());
    }
}
