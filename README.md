# Lojinha da Unidade

[![Testes](https://github.com/LucasCoutoDuarte/projeto-loja-de-compras/actions/workflows/testes.yml/badge.svg)](https://github.com/LucasCoutoDuarte/projeto-loja-de-compras/actions/workflows/testes.yml)

**[Abrir a loja](https://lucascoutoduarte.github.io/projeto-loja-de-compras/)**

Loja com carrinho de compras: a tela é feita em HTML, CSS e JavaScript, com Bootstrap 5.3, e o servidor em Java, com Spring Boot e banco de dados H2.

O link acima abre só a tela, em modo de demonstração, porque o GitHub Pages não roda servidor. Para ver o projeto completo, com pedidos guardados no banco, siga [Rodar com o servidor](#rodar-com-o-servidor).

<img src="docs/loja-computador.png" alt="Loja no computador, com os produtos à esquerda e o carrinho à direita" width="640"> <img src="docs/loja-celular.png" alt="Loja no celular, com o total fixo no rodapé" width="208">

## Funcionalidades

- Adicionar produtos, mudar a quantidade e esvaziar o carrinho.
- Total por produto e subtotal atualizados a cada clique.
- Carrinho salvo no navegador: os itens continuam lá ao recarregar a página.
- Finalização da compra em etapas: dados de entrega, revisão e confirmação do pedido.
- Exemplo da mensagem que o vendedor receberia no WhatsApp, só para demonstração.
- API que entrega os produtos, confere os dados, calcula o total e guarda os pedidos.
- Tela do vendedor, protegida por senha, com os pedidos recebidos.
- Layout para computador e celular, com total fixo no rodapé do celular e uso por teclado e leitor de tela.

A loja é uma demonstração e não cobra nada. Sem o servidor, os dados de entrega não saem da página e somem ao recarregar. Com ele, ficam guardados no banco, no computador que roda o servidor.

<img src="docs/vendedor.jpg" alt="Tela do vendedor com um pedido: itens, total e dados de entrega" width="640">

## Decisões do projeto

- **Preços em centavos.** Somar números inteiros evita os erros de arredondamento das casas decimais.
- **Regras separadas da tela.** `carrinho.js` e `pedido.js` não mexem na página, então podem ser testados sem navegador.
- **Etapa no endereço.** Entrega, revisão e pedido usam `#entrega`, `#revisao` e `#pedido`, e o botão Voltar do navegador funciona.
- **Dados salvos são conferidos.** Se o carrinho guardado no navegador estiver inválido, ele é ignorado.

- **O servidor não confia no navegador.** A loja envia só códigos e quantidades. O preço vem do banco, e os dados de entrega são conferidos de novo.
- **Pedido com preço da época.** Cada item guarda uma cópia do nome e do preço, então um pedido antigo não muda quando o produto muda.
- **Falha não vira confirmação.** Se o servidor recusar o pedido ou cair, a loja mostra o erro e mantém o carrinho.
- **Dados dos clientes protegidos.** Tudo o que não é da loja pública pede senha, e o servidor só aceita acesso do próprio computador.

A primeira versão, feita para a faculdade, calculava os totais lendo o texto da própria página. Esta versão guarda os valores em dados e só depois atualiza a tela.

## Como usar

```bash
git clone https://github.com/LucasCoutoDuarte/projeto-loja-de-compras.git
```

Para ver só a tela, abra o arquivo `index.html` no navegador.

### Rodar com o servidor

É preciso ter o [JDK](https://adoptium.net) 21 ou mais novo, com a variável `JAVA_HOME` apontando para ele. O Maven é baixado sozinho na primeira vez.

No Windows (PowerShell):

```powershell
cd api
$env:SPRING_SECURITY_USER_PASSWORD = "escolha-uma-senha"
.\mvnw.cmd spring-boot:run
```

No Linux ou no macOS:

```bash
cd api
SPRING_SECURITY_USER_PASSWORD="escolha-uma-senha" sh mvnw spring-boot:run
```

- Loja: <http://localhost:8080>
- Pedidos: <http://localhost:8080/vendedor.html>, com o usuário `vendedor` e a senha escolhida

Os pedidos ficam em `api/dados/`, fora do Git. Para começar do zero, pare o servidor e apague essa pasta.

## API

| Endereço | Quem acessa | O que faz |
| --- | --- | --- |
| `GET /api/produtos` | Todos | Lista os produtos |
| `POST /api/pedidos` | Todos | Confere, calcula o total e guarda um pedido |
| `GET /api/pedidos` | Vendedor | Lista os 100 pedidos mais recentes |

Exemplo de envio:

```json
{
  "itens": [{ "codigo": "23454356", "quantidade": 2 }],
  "entrega": {
    "nome": "Ana Souza", "email": "ana@exemplo.com", "telefone": "(11) 91234-5678",
    "cep": "01001-000", "rua": "Praça da Sé", "numero": "10", "complemento": "",
    "bairro": "Sé", "cidade": "São Paulo", "uf": "SP"
  }
}
```

Um pedido aceito volta com o código 201, o número e o total. Um pedido recusado volta com o código 400 e o motivo: `{ "mensagem": "Informe o CEP com 8 números." }`.

## Estrutura

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Estrutura da página e modelo de um produto |
| `css/style.css` | Visual da loja |
| `css/bootstrap.min.css` | Bootstrap 5.3.3 |
| `js/produtos.js` | Lista de produtos e preços |
| `js/carrinho.js` | Regras e cálculos do carrinho |
| `js/pedido.js` | Validação da entrega e montagem do pedido |
| `js/api.js` | Conversa com o servidor ou usa a lista local |
| `js/app.js` | Liga o carrinho à página |
| `js/finalizar.js` | Etapas da finalização da compra |
| `api/src/main/java/` | Servidor: produtos, pedidos e regras de acesso |
| `api/src/main/resources/` | Tabelas, produtos iniciais e tela do vendedor |
| `api/src/test/` | Testes da API |
| `testes/` | Testes do carrinho, do pedido e da conversa com a API |
| `.github/workflows/testes.yml` | Roda os testes a cada envio ao GitHub |

## Incluir um produto

Coloque a foto em `img/` e acrescente o produto em `js/produtos.js` e em `api/src/main/resources/data.sql`. Um teste confere se os dois estão iguais. O preço é escrito em centavos: R$ 4.299,00 vira `429900`.

## Testes

Com o [Node.js](https://nodejs.org) 18 ou mais novo:

```bash
node --test testes/*.test.js
```

Os testes da API sobem o servidor com um banco em memória. Dentro da pasta `api`, rode `.\mvnw.cmd test` no Windows ou `sh mvnw test` nos outros sistemas.

## Contribuições

Faça um fork, crie uma branch com a sua alteração e abra um pull request.
