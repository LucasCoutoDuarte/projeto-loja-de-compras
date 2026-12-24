const test = require('node:test');
const assert = require('node:assert/strict');
const { Carrinho } = require('../js/carrinho.js');
const { PRODUTOS } = require('../js/produtos.js');
const { podeTerServidor, carregarCatalogo, enviarPedido } = require('../js/api.js');

const LOCAL = { protocol: 'http:', hostname: 'localhost' };
const responder = (status, corpo) => async () => new Response(JSON.stringify(corpo), { status });
const falhar = async () => { throw new TypeError('sem conexão'); };

test('no GitHub Pages e no arquivo aberto do disco nem tenta o servidor', async () => {
    assert.equal(podeTerServidor({ protocol: 'https:', hostname: 'alguem.github.io' }), false);
    assert.equal(podeTerServidor({ protocol: 'file:', hostname: '' }), false);
    const catalogo = await carregarCatalogo({ protocol: 'file:', hostname: '' }, PRODUTOS, () => assert.fail('chamou o servidor'));
    assert.deepEqual(catalogo, { produtos: PRODUTOS, comServidor: false });
});

test('com o servidor no ar usa os produtos dele', async () => {
    const produtos = [{ ...PRODUTOS[0], precoCentavos: 100 }];
    assert.deepEqual(await carregarCatalogo(LOCAL, PRODUTOS, responder(200, produtos)), { produtos, comServidor: true });
});

test('sem resposta válida do servidor volta para a demonstração', async () => {
    const paginaHtml = async () => new Response('<h1>oi</h1>');
    for (const buscar of [falhar, responder(404, {}), paginaHtml]) {
        assert.deepEqual(await carregarCatalogo(LOCAL, PRODUTOS, buscar), { produtos: PRODUTOS, comServidor: false });
    }
});

test('o pedido leva códigos e quantidades, sem preço', async () => {
    const carrinho = new Carrinho(PRODUTOS, { [PRODUTOS[1].codigo]: 2 });
    let enviado;
    const pedido = await enviarPedido(carrinho, { nome: 'Ana Souza' }, async (url, opcoes) => {
        enviado = JSON.parse(opcoes.body);
        return new Response('{"numero":"7"}', { status: 201 });
    });
    assert.deepEqual(enviado, { itens: [{ codigo: PRODUTOS[1].codigo, quantidade: 2 }], entrega: { nome: 'Ana Souza' } });
    assert.equal(pedido.numero, '7');
});

test('um pedido recusado ou sem conexão vira erro, nunca confirmação', async () => {
    const carrinho = new Carrinho(PRODUTOS, { [PRODUTOS[0].codigo]: 1 });
    await assert.rejects(enviarPedido(carrinho, {}, responder(400, { mensagem: 'Informe o CEP.' })), /Informe o CEP\./);
    await assert.rejects(enviarPedido(carrinho, {}, responder(500, {})), /não conseguiu guardar/);
    await assert.rejects(enviarPedido(carrinho, {}, falhar), /falar com o servidor/);
});
