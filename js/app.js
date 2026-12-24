// Liga o carrinho à página: desenha os produtos, trata os cliques e salva as quantidades.
const CHAVE = 'lojinha-carrinho';
// Preenchidos por iniciar(), quando se sabe se há servidor.
let carrinho;
let comServidor = false;
const cartoes = new Map();

const elemento = id => document.getElementById(id);

// O navegador pode bloquear o localStorage; nesse caso a loja funciona sem salvar.
function lerSalvo() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE));
    } catch {
        return null;
    }
}

function salvar() {
    try {
        localStorage.setItem(CHAVE, JSON.stringify(carrinho.quantidades));
    } catch {
        // Sem armazenamento disponível: segue só com o carrinho em memória.
    }
}

function criarCartao(produto) {
    const cartao = elemento('modelo-produto').content.firstElementChild.cloneNode(true);
    const campo = nome => cartao.querySelector(`[data-campo="${nome}"]`);
    const botao = acao => cartao.querySelector(`[data-acao="${acao}"]`);

    const foto = cartao.querySelector('img');
    foto.src = produto.imagem;
    foto.alt = produto.nome;
    cartao.querySelector('.produto-nome').textContent = produto.nome;
    cartao.querySelector('.produto-preco').textContent = formatarPreco(produto.precoCentavos);
    campo('cor').textContent = produto.cor;
    campo('codigo').textContent = produto.codigo;

    cartao.querySelector('.quantidade').setAttribute('aria-label', `Quantidade de ${produto.nome}`);
    botao('adicionar').setAttribute('aria-label', `Adicionar ${produto.nome}`);
    botao('diminuir').setAttribute('aria-label', `Diminuir ${produto.nome}`);
    botao('aumentar').setAttribute('aria-label', `Aumentar ${produto.nome}`);

    const mudar = diferenca => {
        carrinho.alterar(produto.codigo, diferenca);
        const qtd = carrinho.quantidade(produto.codigo);
        atualizar(`${produto.nome}: ${qtd}. Subtotal ${formatarPreco(carrinho.subtotal())}.`);
        return qtd;
    };

    // Quando um botão some, o foco vai para o que entrou no lugar dele.
    botao('adicionar').addEventListener('click', () => {
        mudar(1);
        botao('aumentar').focus();
    });
    botao('aumentar').addEventListener('click', () => mudar(1));
    botao('diminuir').addEventListener('click', () => {
        if (mudar(-1) === 0) botao('adicionar').focus();
    });

    cartoes.set(produto.codigo, {
        adicionar: botao('adicionar'),
        controle: cartao.querySelector('.quantidade'),
        quantidade: campo('quantidade'),
        linhaTotal: cartao.querySelector('.produto-total'),
        total: campo('total')
    });
    return cartao;
}

function criarLinha(texto, centavos) {
    const linha = document.createElement('li');
    const nome = document.createElement('span');
    const valor = document.createElement('span');
    nome.textContent = texto;
    valor.textContent = formatarPreco(centavos);
    linha.append(nome, valor);
    return linha;
}

function atualizar(aviso = '') {
    carrinho.produtos.forEach(produto => {
        const cartao = cartoes.get(produto.codigo);
        const qtd = carrinho.quantidade(produto.codigo);
        cartao.adicionar.hidden = qtd > 0;
        cartao.controle.hidden = qtd === 0;
        cartao.linhaTotal.hidden = qtd === 0;
        cartao.quantidade.textContent = qtd;
        cartao.total.textContent = formatarPreco(carrinho.total(produto));
    });

    const noCarrinho = carrinho.produtos.filter(({ codigo }) => carrinho.quantidade(codigo) > 0);
    elemento('resumo-itens').replaceChildren(...noCarrinho.map(produto =>
        criarLinha(`${carrinho.quantidade(produto.codigo)} × ${produto.nome}`, carrinho.total(produto))));
    elemento('resumo-vazio').hidden = noCarrinho.length > 0;
    elemento('finalizar').hidden = noCarrinho.length === 0;
    elemento('esvaziar').hidden = noCarrinho.length === 0;
    elemento('subtotal').textContent = formatarPreco(carrinho.subtotal());
    elemento('barra-subtotal').textContent = formatarPreco(carrinho.subtotal());
    elemento('contador').textContent = carrinho.totalDeItens();
    elemento('aviso').textContent = aviso;
    atualizarBarra();
    salvar();
}

// No celular o carrinho fica depois dos produtos: a barra mostra o total até ele aparecer.
let carrinhoVisivel = false;

function atualizarBarra() {
    elemento('barra-total').hidden =
        carrinhoVisivel || carrinho.totalDeItens() === 0 || elemento('etapa-loja').hidden;
}

async function iniciar() {
    const catalogo = await carregarCatalogo(location, PRODUTOS);
    comServidor = catalogo.comServidor;
    carrinho = new Carrinho(catalogo.produtos, lerSalvo());

    elemento('produtos').append(...carrinho.produtos.map(criarCartao));
    elemento('esvaziar').addEventListener('click', () => {
        carrinho.esvaziar();
        atualizar('Carrinho vazio.');
        elemento('resumo').focus();
    });
    new IntersectionObserver(([entrada]) => {
        carrinhoVisivel = entrada.isIntersecting;
        atualizarBarra();
    }).observe(elemento('acoes-loja'));
    atualizar();
}

// js/finalizar.js espera a loja ficar pronta para mostrar a etapa certa.
const lojaPronta = iniciar();
