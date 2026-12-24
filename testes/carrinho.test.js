const test = require('node:test');
const assert = require('node:assert/strict');
const { Carrinho, formatarPreco } = require('../js/carrinho.js');
const { PRODUTOS } = require('../js/produtos.js');

const [IPHONE, MACBOOK] = PRODUTOS;
const texto = centavos => formatarPreco(centavos).replace(/\s/g, ' ');

test('o subtotal já vale com um único produto no carrinho', () => {
    const carrinho = new Carrinho(PRODUTOS);
    carrinho.alterar(IPHONE.codigo, 1);
    assert.equal(texto(carrinho.subtotal()), 'R$ 4.299,00');
});

test('valores acima de um milhão são somados certo', () => {
    const carrinho = new Carrinho(PRODUTOS);
    carrinho.alterar(MACBOOK.codigo, 44);
    assert.equal(texto(carrinho.subtotal()), 'R$ 1.000.956,00');
});

test('a quantidade não fica negativa', () => {
    const carrinho = new Carrinho(PRODUTOS);
    carrinho.alterar(IPHONE.codigo, -1);
    assert.equal(carrinho.quantidade(IPHONE.codigo), 0);
});

test('dados salvos inválidos são ignorados', () => {
    const carrinho = new Carrinho(PRODUTOS, { [IPHONE.codigo]: 2, [MACBOOK.codigo]: 'x', 999: 5 });
    assert.equal(carrinho.totalDeItens(), 2);
});

test('esvaziar zera tudo', () => {
    const carrinho = new Carrinho(PRODUTOS, { [IPHONE.codigo]: 3 });
    carrinho.esvaziar();
    assert.equal(carrinho.subtotal(), 0);
});
