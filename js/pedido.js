// Regras do pedido, sem nada de tela: confere os dados de entrega e monta o pedido.
const digitos = texto => texto.replace(/\D/g, '');

const REGRAS_ENTREGA = {
    nome: valor => /\S\s+\S/.test(valor) || 'Informe o nome e o sobrenome.',
    email: valor => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) || 'Informe um e-mail válido, como nome@exemplo.com.',
    telefone: valor => /^\d{10,11}$/.test(digitos(valor)) || 'Informe o telefone com DDD, como (11) 91234-5678.',
    cep: valor => /^\d{8}$/.test(digitos(valor)) || 'Informe o CEP com 8 números.',
    rua: valor => valor !== '' || 'Informe a rua ou avenida.',
    numero: valor => valor !== '' || 'Informe o número. Se não houver, escreva S/N.',
    bairro: valor => valor !== '' || 'Informe o bairro.',
    cidade: valor => valor !== '' || 'Informe a cidade.',
    uf: valor => valor !== '' || 'Escolha o estado.'
};

// Devolve só os campos com problema: { cep: 'Informe o CEP com 8 números.' }
function validarEntrega(entrega) {
    const erros = {};
    Object.entries(REGRAS_ENTREGA).forEach(([campo, regra]) => {
        const resultado = regra((entrega[campo] || '').trim());
        if (resultado !== true) erros[campo] = resultado;
    });
    return erros;
}

function formatarCep(valor) {
    const numeros = digitos(valor);
    return numeros.length === 8 ? numeros.replace(/(\d{5})(\d{3})/, '$1-$2') : valor;
}

function formatarTelefone(valor) {
    const numeros = digitos(valor);
    return /^\d{10,11}$/.test(numeros) ? numeros.replace(/(\d{2})(\d{4,5})(\d{4})/, '($1) $2-$3') : valor;
}

function linhasDaEntrega(entrega) {
    const complemento = entrega.complemento ? `, ${entrega.complemento}` : '';
    return [
        entrega.nome,
        `${entrega.rua}, ${entrega.numero}${complemento}`,
        `${entrega.bairro}, ${entrega.cidade} - ${entrega.uf}`,
        `CEP ${entrega.cep}`
    ];
}

// Copia itens e valores, para o pedido não mudar quando o carrinho for esvaziado.
function criarPedido(carrinho, entrega, agora = new Date()) {
    const itens = carrinho.produtos
        .filter(({ codigo }) => carrinho.quantidade(codigo) > 0)
        .map(produto => ({
            nome: produto.nome,
            quantidade: carrinho.quantidade(produto.codigo),
            totalCentavos: carrinho.total(produto)
        }));
    return {
        numero: agora.getTime().toString(36).toUpperCase(),
        itens,
        totalCentavos: carrinho.subtotal(),
        entrega: { ...entrega }
    };
}

// Texto de exemplo do pedido para o WhatsApp. A loja só mostra: não abre conversa nem envia.
function mensagemDoPedido(pedido, formatarPreco) {
    const { entrega } = pedido;
    return [
        `Olá! Quero fazer o pedido ${pedido.numero}.`,
        '',
        ...pedido.itens.map(item => `${item.quantidade} × ${item.nome}: ${formatarPreco(item.totalCentavos)}`),
        `Total: ${formatarPreco(pedido.totalCentavos)}`,
        '',
        'Entrega:',
        ...linhasDaEntrega(entrega),
        '',
        `Telefone: ${entrega.telefone}`,
        `E-mail: ${entrega.email}`
    ].join('\n').replace(/\u00a0/g, ' ');
}

if (typeof module !== 'undefined') {
    module.exports = { validarEntrega, formatarCep, formatarTelefone, linhasDaEntrega, criarPedido, mensagemDoPedido };
}
