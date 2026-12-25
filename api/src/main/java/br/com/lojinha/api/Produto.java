package br.com.lojinha.api;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class Produto {
    @Id
    private String codigo;
    private String nome;
    private String cor;
    private long precoCentavos;
    private String imagem;

    protected Produto() {
        // Exigido pelo JPA.
    }

    public String getCodigo() { return codigo; }
    public String getNome() { return nome; }
    public String getCor() { return cor; }
    public long getPrecoCentavos() { return precoCentavos; }
    public String getImagem() { return imagem; }
}
