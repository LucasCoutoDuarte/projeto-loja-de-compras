package br.com.lojinha.api;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Pedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Instant criadoEm;
    private long totalCentavos;

    @Embedded
    private Entrega entrega;

    @OneToMany(cascade = CascadeType.ALL)
    @JoinColumn(name = "pedido_id", nullable = false)
    @OrderBy("id")
    private List<ItemPedido> itens = new ArrayList<>();

    protected Pedido() {
        // Exigido pelo JPA.
    }

    public Pedido(Entrega entrega, List<ItemPedido> itens) {
        this.criadoEm = Instant.now();
        this.entrega = entrega;
        this.itens.addAll(itens);
        this.totalCentavos = itens.stream().mapToLong(ItemPedido::getTotalCentavos).sum();
    }

    public Long getId() { return id; }
    public Instant getCriadoEm() { return criadoEm; }
    public long getTotalCentavos() { return totalCentavos; }
    public Entrega getEntrega() { return entrega; }
    public List<ItemPedido> getItens() { return itens; }
}
