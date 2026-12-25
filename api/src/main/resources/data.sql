-- Mesmos produtos de js/produtos.js; testes/catalogo.test.js confere se os dois continuam iguais.
MERGE INTO produto (codigo, nome, cor, preco_centavos, imagem) KEY (codigo) VALUES
('23454356', 'Apple iPhone 13 256GB', 'Meia-Noite', 429900, 'img/produto_1.jpg'),
('23454874', 'Apple MacBook Pro 16" M1 Pro, 16 GB RAM, 512 GB SSD', 'Prateado', 2274900, 'img/produto_2.jpg'),
('23454563', 'Smart TV 50" UHD 4K 50CU7700 2023', 'Preto', 359900, 'img/produto_3.svg');
