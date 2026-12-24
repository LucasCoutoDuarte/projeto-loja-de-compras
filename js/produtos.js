// Catálogo da loja. Para incluir um produto, copie um bloco e troque os dados.
// O preço fica em centavos (R$ 4.299,00 = 429900) para a soma nunca perder precisão.
const PRODUTOS = [
    {
        codigo: '23454356',
        nome: 'Apple iPhone 13 256GB',
        cor: 'Meia-Noite',
        precoCentavos: 429900,
        imagem: 'img/produto_1.jpg'
    },
    {
        codigo: '23454874',
        nome: 'Apple MacBook Pro 16" M1 Pro, 16 GB RAM, 512 GB SSD',
        cor: 'Prateado',
        precoCentavos: 2274900,
        imagem: 'img/produto_2.jpg'
    },
    {
        codigo: '23454563',
        nome: 'Smart TV 50" UHD 4K 50CU7700 2023',
        cor: 'Preto',
        precoCentavos: 359900,
        imagem: 'img/produto_3.jpg'
    }
];

if (typeof module !== 'undefined') module.exports = { PRODUTOS };
