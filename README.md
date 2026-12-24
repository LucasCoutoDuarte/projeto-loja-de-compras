# Lojinha da Unidade

Loja com carrinho de compras feita em HTML, CSS e JavaScript, com Bootstrap 5.3. Não precisa de instalação nem de internet para rodar.

## Funcionalidades

- Adicionar produtos, mudar a quantidade e esvaziar o carrinho.
- Total por produto e subtotal atualizados a cada clique.
- Carrinho salvo no navegador: os itens continuam lá ao recarregar a página.
- Finalização da compra em etapas: dados de entrega, revisão e confirmação do pedido.
- Exemplo da mensagem que o vendedor receberia no WhatsApp, só para demonstração.
- Layout para computador e celular, com uso por teclado e leitor de tela.

A loja é uma demonstração: não cobra nada e não envia o pedido. Os dados de entrega não são salvos, então somem ao recarregar a página.

## Como usar

```bash
git clone https://github.com/LucasCoutoDuarte/projeto-loja-de-compras.git
```

Depois, abra o arquivo `index.html` no navegador.

## Estrutura

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Estrutura da página e modelo de um produto |
| `css/style.css` | Visual da loja |
| `css/bootstrap.min.css` | Bootstrap 5.3.3 |
| `js/produtos.js` | Lista de produtos e preços |
| `js/carrinho.js` | Regras e cálculos do carrinho |
| `js/pedido.js` | Validação da entrega e montagem do pedido |
| `js/app.js` | Liga o carrinho à página |
| `js/finalizar.js` | Etapas da finalização da compra |
| `testes/` | Testes do carrinho e do pedido |

## Incluir um produto

Coloque a foto em `img/` e acrescente um bloco em `js/produtos.js`. O preço é escrito em centavos: R$ 4.299,00 vira `429900`.

## Testes

Com o [Node.js](https://nodejs.org) 18 ou mais novo:

```bash
node --test testes/carrinho.test.js testes/pedido.test.js
```

## Contribuições

Faça um fork, crie uma branch com a sua alteração e abra um pull request.
