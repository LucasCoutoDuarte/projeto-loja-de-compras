const test = require('node:test');
const assert = require('node:assert/strict');
const { Carrinho, formatarPreco } = require('../js/carrinho.js');
const { PRODUTOS } = require('../js/produtos.js');
const { validarEntrega, formatarCep, formatarTelefone, linhasDaEntrega, criarPedido, mensagemDoPedido } = require('../js/pedido.js');

const ENTREGA = {
    nome: 'Ana Souza', email: 'ana@exemplo.com', telefone: '(11) 91234-5678', cep: '01001-000',
    rua: 'Praça da Sé', numero: '10', complemento: '', bairro: 'Sé', cidade: 'São Paulo', uf: 'SP'
};

test('uma entrega completa não tem erros, mesmo sem complemento', () => {
    assert.deepEqual(validarEntrega(ENTREGA), {});
});

test('campos vazios ou só com espaços são apontados', () => {
    const obrigatorios = Object.keys(ENTREGA).filter(campo => campo !== 'complemento').sort();
    assert.deepEqual(Object.keys(validarEntrega({})).sort(), obrigatorios);
    assert.deepEqual(Object.keys(validarEntrega({ ...ENTREGA, cidade: '  ' })), ['cidade']);
});

test('e-mail, telefone e CEP incompletos são recusados', () => {
    const erros = validarEntrega({ ...ENTREGA, email: 'ana@exemplo', telefone: '91234-5678', cep: '0100' });
    assert.deepEqual(Object.keys(erros), ['email', 'telefone', 'cep']);
});

test('CEP e telefone ganham a pontuação', () => {
    assert.equal(formatarCep('01001000'), '01001-000');
    assert.equal(formatarTelefone('11912345678'), '(11) 91234-5678');
    assert.equal(formatarTelefone('1132345678'), '(11) 3234-5678');
    assert.equal(formatarCep('123'), '123');
});

test('o complemento aparece no endereço só quando existe', () => {
    assert.equal(linhasDaEntrega(ENTREGA)[1], 'Praça da Sé, 10');
    assert.equal(linhasDaEntrega({ ...ENTREGA, complemento: 'Apto 5' })[1], 'Praça da Sé, 10, Apto 5');
});

test('o pedido guarda itens e total depois que o carrinho é esvaziado', () => {
    const carrinho = new Carrinho(PRODUTOS, { [PRODUTOS[0].codigo]: 2 });
    const pedido = criarPedido(carrinho, ENTREGA);
    carrinho.esvaziar();
    assert.deepEqual(pedido.itens, [{ nome: PRODUTOS[0].nome, quantidade: 2, totalCentavos: 859800 }]);
    assert.equal(pedido.totalCentavos, 859800);
    assert.ok(pedido.numero);
});

test('a mensagem de exemplo leva itens, total e entrega', () => {
    const carrinho = new Carrinho(PRODUTOS, { [PRODUTOS[0].codigo]: 2 });
    const mensagem = mensagemDoPedido(criarPedido(carrinho, ENTREGA), formatarPreco);
    ['2 × Apple iPhone 13 256GB: R$ 8.598,00', 'Total: R$ 8.598,00', 'Praça da Sé, 10', 'CEP 01001-000', '(11) 91234-5678']
        .forEach(trecho => assert.ok(mensagem.includes(trecho), trecho));
});
