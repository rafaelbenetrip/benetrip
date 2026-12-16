// tests/cron-auth.test.mjs v1.1
// v1.1: o cron api/cron/instagram-post.js entra nos mesmos testes de recusa.
// v1.0: autenticação das rotas do Instagram falha fechada. Só caminhos de
//       recusa: nenhum teste chama as rotas com o segredo certo, e o fetch
//       global é trocado por um que falha, para provar que nada sai daqui.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { verificarCronSecret } from '../api/_lib/cron-auth.js';
import generatePost from '../api/instagram/generate-post.js';
import publish from '../api/instagram/publish.js';
import instagramPostCron from '../api/cron/instagram-post.js';

const SEGREDO = 'segredo-de-teste-123';
let fetchOriginal;
let chamadasFetch;
let segredoOriginal;

beforeEach(() => {
    fetchOriginal = globalThis.fetch;
    segredoOriginal = process.env.CRON_SECRET;
    chamadasFetch = 0;
    globalThis.fetch = async () => {
        chamadasFetch += 1;
        throw new Error('fetch não deveria ser chamado num caminho de recusa');
    };
});

afterEach(() => {
    globalThis.fetch = fetchOriginal;
    if (segredoOriginal === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = segredoOriginal;
});

function resFalsa() {
    return {
        statusCode: null,
        corpo: null,
        setHeader() {},
        status(c) { this.statusCode = c; return this; },
        json(b) { this.corpo = b; return this; },
        end() { return this; },
    };
}

test('helper: sem CRON_SECRET recusa com 503, mesmo com cabeçalho', () => {
    for (const segredo of [undefined, '']) {
        const r = verificarCronSecret({ headers: { authorization: 'Bearer ' }, query: { key: '' } }, segredo);
        assert.equal(r.ok, false);
        assert.equal(r.status, 503);
    }
});

test('helper: com CRON_SECRET recusa ausente, errado, prefixo e sufixo', () => {
    const casos = [
        {},
        { headers: {} },
        { headers: { authorization: SEGREDO } },                 // sem "Bearer "
        { headers: { authorization: `Bearer ${SEGREDO}x` } },
        { headers: { authorization: `Bearer ${SEGREDO.slice(0, -1)}` } },
        { headers: { authorization: 'Bearer ' } },
        { headers: { authorization: `bearer ${SEGREDO}` } },     // caixa diferente
        { query: { key: 'errado' } },
        { query: { key: '' } },
        { query: { key: [SEGREDO] } },                            // ?key= repetido vira array
    ];
    for (const req of casos) {
        const r = verificarCronSecret(req, SEGREDO);
        assert.equal(r.ok, false, JSON.stringify(req));
        assert.equal(r.status, 401);
    }
});

for (const [nome, handler] of [
    ['generate-post', generatePost],
    ['publish', publish],
    ['cron instagram-post', instagramPostCron],
]) {
    test(`${nome}: sem CRON_SECRET responde 503 e não faz nada`, async () => {
        delete process.env.CRON_SECRET;
        const res = resFalsa();
        await handler({ method: 'POST', headers: {}, query: {}, body: {} }, res);
        assert.equal(res.statusCode, 503);
        assert.equal(chamadasFetch, 0);
    });

    test(`${nome}: CRON_SECRET vazia também responde 503`, async () => {
        process.env.CRON_SECRET = '';
        const res = resFalsa();
        await handler({ method: 'POST', headers: { authorization: 'Bearer ' }, query: {}, body: {} }, res);
        assert.equal(res.statusCode, 503);
        assert.equal(chamadasFetch, 0);
    });

    test(`${nome}: com CRON_SECRET recusa segredo errado com 401 e não faz nada`, async () => {
        process.env.CRON_SECRET = SEGREDO;
        for (const req of [
            { method: 'POST', headers: {}, query: {}, body: {} },
            { method: 'POST', headers: { authorization: 'Bearer errado' }, query: {}, body: {} },
            { method: 'POST', headers: {}, query: { key: 'errado' }, body: {} },
        ]) {
            const res = resFalsa();
            await handler(req, res);
            assert.equal(res.statusCode, 401);
        }
        assert.equal(chamadasFetch, 0);
    });
}
