/**
 * BENETRIP VOOS-TESTE v1.1 — liga a tela de /voos à API nova da Travelpayouts
 *
 * v1.1: diagnóstico mostra quando e como a busca terminou, e conta as ofertas
 *       do maior lote (a API reenvia a lista inteira, somar inflava o total).
 * v1.0: carregado só em voos-teste.html, depois de voos.js. Desvia as três
 * chamadas da busca para /api/voos-teste, guarda o marcador do último lote e
 * mostra o diagnóstico (moeda por agência, descartes, links abertos).
 * Temporário: apagar junto com a página.
 */
(function () {
    const ROTAS = {
        '/api/flight-search': 'buscar',
        '/api/flight-results': 'resultados',
        '/api/flight-click': 'clique',
    };
    const original = window.fetch.bind(window);
    let desde = 0;
    let diag;

    function zerar() {
        desde = 0;
        diag = { inicio: Date.now(), fim: null, lotes: 0, bilhetes: 0, agencias: {}, descartes: {}, erros: [], links: [], amostra: null };
    }

    function mostrar() {
        const caixa = document.getElementById('teste-api');
        const saida = document.getElementById('teste-diagnostico');
        if (!caixa || !saida) return;
        caixa.hidden = false;
        const agencias = Object.entries(diag.agencias).sort((a, b) => b[1] - a[1])
            .map(([k, n]) => `${k.replace('|', ' · ')}: ${n}`);
        saida.textContent = [
            `Lotes: ${diag.lotes} | bilhetes no maior lote: ${diag.bilhetes}`,
            `Fim da busca: ${diag.fim || 'ainda não'}`,
            `Descartes: ${JSON.stringify(diag.descartes)}`,
            '', 'Ofertas por agência e moeda (no maior lote):', ...(agencias.length ? agencias : ['nenhuma']),
            '', 'Links abertos:', ...(diag.links.length ? diag.links : ['nenhum']),
            '', 'Erros:', ...(diag.erros.length ? diag.erros : ['nenhum']),
            '', 'Amostra da resposta:', diag.amostra ? JSON.stringify(diag.amostra, null, 2) : 'nenhuma',
        ].join('\n');
    }

    window.fetch = async function (entrada, opcoes) {
        const url = new URL(typeof entrada === 'string' ? entrada : entrada.url, location.origin);
        const acao = url.origin === location.origin ? ROTAS[url.pathname] : null;
        if (!acao) return original(entrada, opcoes);

        if (acao === 'buscar') zerar();
        const meu = diag; // resposta atrasada de busca anterior não contamina a atual
        const q = new URLSearchParams({ acao });
        if (acao === 'resultados') {
            q.set('uuid', url.searchParams.get('uuid') || '');
            q.set('desde', String(desde));
        }
        const r = await original(`/api/voos-teste?${q}`, opcoes);
        const d = await r.clone().json().catch(() => ({}));
        if (meu !== diag) return r;

        if (!r.ok) {
            const linha = `${acao}: ${d.error || `HTTP ${r.status}`}${d.detail ? ` [${d.detail}]` : ''}`;
            if (!diag.erros.includes(linha)) diag.erros.push(linha);
        } else if (acao === 'resultados') {
            if (d.cursor) desde = d.cursor;
            diag.lotes++;
            if (d.diagnostico.bilhetes >= diag.bilhetes) {
                diag.bilhetes = d.diagnostico.bilhetes;
                diag.agencias = d.diagnostico.agencias;
                diag.descartes = d.diagnostico.descartes;
            }
            if (d.completed) {
                const seg = Math.round((Date.now() - diag.inicio) / 1000);
                diag.fim = `${seg}s, ${d.acabou ? 'informado pela API' : 'por falta de novidade'}`;
            }
            diag.amostra = diag.amostra || d.diagnostico.amostra;
        } else if (acao === 'clique') {
            diag.links.push(d.url);
        }
        mostrar();
        return r;
    };

    zerar();
    document.addEventListener('DOMContentLoaded', () => {
        const botao = document.getElementById('teste-copiar');
        if (!botao) return;
        botao.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(document.getElementById('teste-diagnostico').textContent);
                botao.textContent = 'Copiado';
            } catch (e) { botao.textContent = 'Não foi possível copiar'; }
            setTimeout(() => { botao.textContent = 'Copiar diagnóstico'; }, 2000);
        });
    });
})();
