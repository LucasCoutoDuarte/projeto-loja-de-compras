// Tela do vendedor: mostra os pedidos guardados no banco, do mais novo para o mais antigo.
// Os textos entram com textContent, então um pedido com HTML no nome não vira código na página.
const elemento = id => document.getElementById(id);
const LIMITE = 100;

function criarTexto(tag, texto) {
    const no = document.createElement(tag);
    no.textContent = texto;
    return no;
}

function criarPainel(pedido) {
    const painel = elemento('modelo-pedido').content.firstElementChild.cloneNode(true);
    const campo = nome => painel.querySelector(`[data-campo="${nome}"]`);
    campo('numero').textContent = pedido.numero;
    campo('data').dateTime = pedido.criadoEm;
    campo('data').textContent = new Date(pedido.criadoEm).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' });
    campo('itens').append(...pedido.itens.map(item => {
        const linha = document.createElement('li');
        linha.append(criarTexto('span', `${item.quantidade} × ${item.nome}`), criarTexto('span', formatarPreco(item.totalCentavos)));
        return linha;
    }));
    campo('total').textContent = formatarPreco(pedido.totalCentavos);
    campo('entrega').append(...[...linhasDaEntrega(pedido.entrega), pedido.entrega.telefone, pedido.entrega.email]
        .map(texto => criarTexto('span', texto)));
    return painel;
}

function descrever(quantidade) {
    if (quantidade === 0) return 'Nenhum pedido ainda. Faça uma compra na loja para ver o pedido aqui.';
    if (quantidade === LIMITE) return `Mostrando os ${LIMITE} pedidos mais recentes.`;
    return quantidade === 1 ? '1 pedido.' : `${quantidade} pedidos.`;
}

async function carregar() {
    elemento('recarregar').disabled = true;
    try {
        const resposta = await fetch('api/pedidos');
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        const pedidos = await resposta.json();
        elemento('pedidos').replaceChildren(...pedidos.map(criarPainel));
        elemento('situacao').textContent = descrever(pedidos.length);
    } catch {
        elemento('situacao').textContent = 'Não foi possível carregar os pedidos. Confira se o servidor está ligado e tente de novo.';
    } finally {
        elemento('recarregar').disabled = false;
    }
}

elemento('recarregar').addEventListener('click', carregar);
carregar();
