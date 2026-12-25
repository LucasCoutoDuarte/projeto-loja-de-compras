package br.com.lojinha.api;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ProdutoController {
    private final ProdutoRepository produtos;

    public ProdutoController(ProdutoRepository produtos) {
        this.produtos = produtos;
    }

    @GetMapping("/api/produtos")
    public List<Produto> listar() {
        return produtos.findAll(Sort.by(Sort.Order.by("nome").ignoreCase()));
    }
}
