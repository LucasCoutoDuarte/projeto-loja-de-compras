// Finalização da compra: entrega, revisão e confirmação.
// A etapa fica no endereço (#entrega, #revisao, #pedido), então o botão Voltar do navegador funciona.
// Os dados de entrega ficam só no formulário. Com o servidor ligado, vão para ele na confirmação; sem ele, não saem da página.
const formulario = elemento('form-entrega');
const TITULO_LOJA = document.title;
const ETAPAS = {
    loja: { secao: 'etapa-loja' },
    entrega: { secao: 'etapa-entrega', titulo: 'Entrega' },
    revisao: { secao: 'etapa-revisao', titulo: 'Revisão do pedido' },
    pedido: { secao: 'etapa-pedido', titulo: 'Pedido confirmado' }
};
let pedido = null;
let etapaAtual = 'loja';

function lerEntrega() {
    const dados = Object.fromEntries(new FormData(formulario));
    Object.keys(dados).forEach(campo => { dados[campo] = dados[campo].trim(); });
    return { ...dados, cep: formatarCep(dados.cep), telefone: formatarTelefone(dados.telefone) };
}

function mostrarErro(campo, mensagem = '') {
    const entrada = formulario.elements[campo];
    entrada.classList.toggle('is-invalid', mensagem !== '');
    entrada.setAttribute('aria-invalid', String(mensagem !== ''));
    elemento(`erro-${campo}`).textContent = mensagem;
}

function preencherLinhas(id, linhas) {
    elemento(id).replaceChildren(...linhas.map(texto => {
        const linha = document.createElement('span');
        linha.textContent = texto;
        return linha;
    }));
}

// Quem chega numa etapa sem ter passado pela anterior volta para a que falta.
function etapaPermitida(desejada) {
    if (desejada === 'pedido') return pedido ? 'pedido' : 'loja';
    if (desejada !== 'entrega' && desejada !== 'revisao') return 'loja';
    if (carrinho.totalDeItens() === 0) return 'loja';
    if (desejada === 'revisao' && Object.keys(validarEntrega(lerEntrega())).length > 0) return 'entrega';
    return desejada;
}

function mostrarEtapa() {
    const desejada = location.hash.slice(1);
    const etapa = etapaPermitida(desejada);
    if (etapa !== desejada && desejada in ETAPAS) {
        history.replaceState(null, '', etapa === 'loja' ? '#' : `#${etapa}`);
    }

    Object.entries(ETAPAS).forEach(([nome, { secao }]) => { elemento(secao).hidden = nome !== etapa; });
    elemento('resumo').hidden = etapa === 'pedido';
    atualizarBarra();
    elemento('acoes-loja').hidden = etapa !== 'loja';
    elemento('acoes-revisao').hidden = etapa !== 'revisao';
    elemento('titulo-resumo').textContent = etapa === 'loja' ? 'Seu carrinho' : 'Resumo do pedido';
    document.querySelector('.pagina').classList.toggle('pagina-unica', etapa === 'pedido');
    document.title = etapa === 'loja' ? TITULO_LOJA : `${ETAPAS[etapa].titulo} | ${TITULO_LOJA}`;

    if (etapa === 'revisao') {
        const entrega = lerEntrega();
        preencherLinhas('revisao-endereco', linhasDaEntrega(entrega));
        preencherLinhas('revisao-contato', [entrega.email, entrega.telefone]);
    }

    if (etapa !== etapaAtual) {
        mostrarErroDeEnvio();
        etapaAtual = etapa;
        if (desejada === 'resumo') {
            elemento('resumo').scrollIntoView();
            elemento('resumo').focus();
        } else {
            window.scrollTo(0, 0);
            elemento(ETAPAS[etapa].secao).querySelector('h1').focus({ preventScroll: true });
        }
    }
}

function mostrarPedido() {
    elemento('pedido-numero').textContent = pedido.numero;
    elemento('pedido-itens').replaceChildren(...pedido.itens.map(item =>
        criarLinha(`${item.quantidade} × ${item.nome}`, item.totalCentavos)));
    elemento('pedido-total').textContent = formatarPreco(pedido.totalCentavos);
    preencherLinhas('pedido-endereco', linhasDaEntrega(pedido.entrega));
    elemento('pedido-mensagem').textContent = mensagemDoPedido(pedido, formatarPreco);
}

formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    const erros = validarEntrega(lerEntrega());
    Object.keys(REGRAS_ENTREGA).forEach(campo => mostrarErro(campo, erros[campo]));
    const [primeiro] = Object.keys(erros);
    if (primeiro) formulario.elements[primeiro].focus();
    else location.hash = 'revisao';
});

formulario.addEventListener('input', ({ target }) => {
    if (target.classList.contains('is-invalid')) mostrarErro(target.name);
});
formulario.elements.cep.addEventListener('blur', ({ target }) => { target.value = formatarCep(target.value); });
formulario.elements.telefone.addEventListener('blur', ({ target }) => { target.value = formatarTelefone(target.value); });

function mostrarErroDeEnvio(mensagem = '') {
    elemento('erro-envio').textContent = mensagem;
    elemento('erro-envio').hidden = mensagem === '';
}

elemento('confirmar').addEventListener('click', async ({ currentTarget: botao }) => {
    if (etapaPermitida('revisao') !== 'revisao') return;
    mostrarErroDeEnvio();
    botao.disabled = true; // Evita dois pedidos com dois cliques.
    try {
        pedido = comServidor
            ? await enviarPedido(carrinho, lerEntrega())
            : criarPedido(carrinho, lerEntrega());
    } catch (erro) {
        mostrarErroDeEnvio(erro.message);
        return;
    } finally {
        botao.disabled = false;
    }
    mostrarPedido();
    carrinho.esvaziar();
    atualizar();
    formulario.reset();
    // Troca a revisão pela confirmação no histórico: Voltar não reabre um pedido já feito.
    history.replaceState(null, '', '#pedido');
    mostrarEtapa();
});

lojaPronta.then(() => {
    if (comServidor) {
        elemento('nota-revisao').textContent = 'Loja de demonstração: nenhum valor será cobrado. O pedido e os dados de entrega ficam guardados no servidor.';
        elemento('nota-pedido').textContent = 'Esta loja é uma demonstração: nada foi cobrado. O pedido ficou guardado no servidor e aparece na tela do vendedor.';
    }
    window.addEventListener('hashchange', mostrarEtapa);
    mostrarEtapa();
});
