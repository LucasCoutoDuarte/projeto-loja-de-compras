const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { PRODUTOS } = require('../js/produtos.js');

test('o banco da API começa com os mesmos produtos da demonstração', () => {
    const sql = readFileSync(join(__dirname, '../api/src/main/resources/data.sql'), 'utf8');
    const doBanco = [...sql.matchAll(/^\('(.+?)', '(.+?)', '(.+?)', (\d+), '(.+?)'\)/gm)]
        .map(([, codigo, nome, cor, preco, imagem]) => ({ codigo, nome, cor, precoCentavos: Number(preco), imagem }));
    assert.deepEqual(doBanco, PRODUTOS);
});
