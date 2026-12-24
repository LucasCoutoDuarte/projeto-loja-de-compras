# Lojinha da Unidade

[![Testes](https://github.com/LucasCoutoDuarte/projeto-loja-de-compras/actions/workflows/testes.yml/badge.svg)](https://github.com/LucasCoutoDuarte/projeto-loja-de-compras/actions/workflows/testes.yml)

**[Abrir a loja](https://lucascoutoduarte.github.io/projeto-loja-de-compras/)**

Loja com carrinho de compras feita em HTML, CSS e JavaScript, com Bootstrap 5.3. Não precisa de instalação nem de internet para rodar.

<img src="docs/loja-computador.png" alt="Loja no computador, com os produtos à esquerda e o carrinho à direita" width="640"> <img src="docs/loja-celular.png" alt="Loja no celular, com o total fixo no rodapé" width="208">

## Funcionalidades

- Adicionar produtos, mudar a quantidade e esvaziar o carrinho.
- Total por produto e subtotal atualizados a cada clique.
- Carrinho salvo no navegador: os itens continuam lá ao recarregar a página.
- Finalização da compra em etapas: dados de entrega, revisão e confirmação do pedido.
- Exemplo da mensagem que o vendedor receberia no WhatsApp, só para demonstração.
- Layout para computador e celular, com total fixo no rodapé do celular e uso por teclado e leitor de tela.

A loja é uma demonstração: não cobra nada e não envia o pedido. Os dados de entrega não são salvos, então somem ao recarregar a página.

## Decisões do projeto

- **Preços em centavos.** Somar números inteiros evita os erros de arredondamento das casas decimais.
- **Regras separadas da tela.** `carrinho.js` e `pedido.js` não mexem na página, então podem ser testados sem navegador.
- **Etapa no endereço.** Entrega, revisão e pedido usam `#entrega`, `#revisao` e `#pedido`, e o botão Voltar do navegador funciona.
- **Dados salvos são conferidos.** Se o carrinho guardado no navegador estiver inválido, ele é ignorado.

A primeira versão, feita para a faculdade, calculava os totais lendo o texto da própria página. Esta versão guarda os valores em dados e só depois atualiza a tela.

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
| `.github/workflows/testes.yml` | Roda os testes a cada envio ao GitHub |

## Incluir um produto

Coloque a foto em `img/` e acrescente um bloco em `js/produtos.js`. O preço é escrito em centavos: R$ 4.299,00 vira `429900`.

## Testes

Com o [Node.js](https://nodejs.org) 18 ou mais novo:

```bash
node --test testes/carrinho.test.js testes/pedido.test.js
```

## Contribuições

Faça um fork, crie uma branch com a sua alteração e abra um pull request.
