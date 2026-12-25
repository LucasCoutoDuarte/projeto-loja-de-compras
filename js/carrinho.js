// Regras do carrinho, sem nada de tela: só quantidades e valores.
class Carrinho {
    constructor(produtos, quantidadesSalvas) {
        this.produtos = produtos;
        this.quantidades = {};

        // Aproveita só dados válidos: o que veio do navegador pode estar velho ou corrompido.
        const salvas = quantidadesSalvas || {};
        produtos.forEach(({ codigo }) => {
            const qtd = salvas[codigo];
            this.quantidades[codigo] = Number.isSafeInteger(qtd) && qtd > 0 ? qtd : 0;
        });
    }

    quantidade(codigo) {
        return this.quantidades[codigo];
    }

    alterar(codigo, diferenca) {
        this.quantidades[codigo] = Math.max(0, this.quantidades[codigo] + diferenca);
    }

    esvaziar() {
        this.produtos.forEach(({ codigo }) => { this.quantidades[codigo] = 0; });
    }

    total(produto) {
        return produto.precoCentavos * this.quantidade(produto.codigo);
    }

    subtotal() {
        return this.produtos.reduce((soma, produto) => soma + this.total(produto), 0);
    }

    totalDeItens() {
        return this.produtos.reduce((soma, { codigo }) => soma + this.quantidade(codigo), 0);
    }
}

function formatarPreco(centavos) {
    return (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

if (typeof module !== 'undefined') module.exports = { Carrinho, formatarPreco };
