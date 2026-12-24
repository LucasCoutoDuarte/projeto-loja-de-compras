// Conversa com o servidor em Java (pasta api/). Sem servidor, a loja funciona como demonstração.

// O GitHub Pages só entrega arquivos, e uma página aberta direto do disco não tem servidor.
function podeTerServidor({ protocol, hostname }) {
    return protocol.startsWith('http') && !hostname.endsWith('.github.io');
}

// Devolve os produtos do servidor ou, se ele não responder, a lista de js/produtos.js.
async function carregarCatalogo(endereco, produtosLocais, buscar = fetch) {
    if (podeTerServidor(endereco)) {
        try {
            const resposta = await buscar('api/produtos', { signal: AbortSignal.timeout(5000) });
            if (resposta.ok) return { produtos: await resposta.json(), comServidor: true };
        } catch {
            // Servidor desligado ou outra página no lugar dele: segue como demonstração.
        }
    }
    return { produtos: produtosLocais, comServidor: false };
}

// Envia só códigos e quantidades: o servidor busca os preços no banco e calcula o total.
async function enviarPedido(carrinho, entrega, buscar = fetch) {
    const itens = carrinho.produtos
        .map(({ codigo }) => ({ codigo, quantidade: carrinho.quantidade(codigo) }))
        .filter(({ quantidade }) => quantidade > 0);

    let resposta;
    try {
        resposta = await buscar('api/pedidos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itens, entrega })
        });
    } catch {
        throw new Error('Não foi possível falar com o servidor. Confira se ele está ligado e tente de novo.');
    }
    const corpo = await resposta.json().catch(() => ({}));
    if (!resposta.ok) throw new Error(corpo.mensagem || 'O servidor não conseguiu guardar o pedido. Tente de novo.');
    return corpo;
}

if (typeof module !== 'undefined') module.exports = { podeTerServidor, carregarCatalogo, enviarPedido };
