package br.com.lojinha.api;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PedidoService {
    private final ProdutoRepository produtos;
    private final PedidoRepository pedidos;

    public PedidoService(ProdutoRepository produtos, PedidoRepository pedidos) {
        this.produtos = produtos;
        this.pedidos = pedidos;
    }

    // O pedido e os itens são gravados juntos: se algo falhar, nada fica pela metade.
    @Transactional
    public PedidoResposta criar(NovoPedido novo) {
        Set<String> codigos = new HashSet<>();
        List<ItemPedido> itens = new ArrayList<>();
        for (NovoPedido.Item item : novo.itens()) {
            if (!codigos.add(item.codigo())) {
                throw new PedidoInvalidoException("O mesmo produto aparece duas vezes no pedido.");
            }
            Produto produto = produtos.findById(item.codigo())
                    .orElseThrow(() -> new PedidoInvalidoException("Um dos produtos não existe mais na loja."));
            itens.add(new ItemPedido(produto, item.quantidade()));
        }
        return PedidoResposta.de(pedidos.save(new Pedido(novo.entrega(), itens)));
    }

    @Transactional(readOnly = true)
    public List<PedidoResposta> listarRecentes() {
        return pedidos.findTop100ByOrderByIdDesc().stream().map(PedidoResposta::de).toList();
    }
}
