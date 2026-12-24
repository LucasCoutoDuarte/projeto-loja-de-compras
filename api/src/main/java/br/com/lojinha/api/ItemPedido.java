package br.com.lojinha.api;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class ItemPedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String codigo;
    private String nome;
    private int quantidade;
    private long precoCentavos;

    protected ItemPedido() {
        // Exigido pelo JPA.
    }

    public ItemPedido(Produto produto, int quantidade) {
        this.codigo = produto.getCodigo();
        this.nome = produto.getNome();
        this.precoCentavos = produto.getPrecoCentavos();
        this.quantidade = quantidade;
    }

    public String getNome() { return nome; }
    public int getQuantidade() { return quantidade; }
    public long getTotalCentavos() { return precoCentavos * quantidade; }
}
