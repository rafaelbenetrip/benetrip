/**
 * BENETRIP HOME PAGE v1.1
 * Comportamento da home renderizada no servidor (api/home-page.js).
 *
 * v1.1 — Medição (fase 4), via BenetripAnalytics (Vercel Web Analytics):
 *   - gf_home { rota, posicao }: card da faixa (posição 1..N) ou balão da
 *     Tripinha (posicao 'balao'), ambos saem para o Google Flights;
 *   - feriado_home { origem, janela }: card de feriado.
 *
 * v1.0 — Primeira versão:
 *   - Campo "Saindo de outra cidade?" com autocomplete sobre as 30 cidades
 *     monitoradas (lista vem do servidor em #home-dados) e link para
 *     /destinos-baratos/{slug}.
 *   - Atalho "Continuar" para usuário logado com histórico de busca
 *     (BenetripAuth.getSearchHistory). Sem histórico, nada aparece.
 *   Não faz chamada a API externa paga. Só lê o histórico do próprio usuário.
 */
(function () {
    'use strict';

    var dados = lerDados();
    if (!dados) return;

    // ============================================================
    // AUTOCOMPLETE DE ORIGEM
    // ============================================================
    var MAX_SUGESTOES = 6;

    function lerDados() {
        var el = document.getElementById('home-dados');
        if (!el) return null;
        try { return JSON.parse(el.textContent); } catch (e) { return null; }
    }

    function normalizar(txt) {
        return String(txt || '')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    }

    function hrefCidade(c) {
        return c && c.slug ? '/destinos-baratos/' + c.slug : '/destinos-baratos';
    }

    var cidades = (dados.cidades || []).map(function (c) {
        return {
            codigo: c.codigo, nome: c.nome, estado: c.estado || '', slug: c.slug,
            chave: normalizar(c.nome), chaveEstado: normalizar(c.estado), chaveCodigo: normalizar(c.codigo),
        };
    });

    function buscar(termo) {
        var t = normalizar(termo);
        if (!t) return [];
        // Ordem: nome que começa com o termo (ou código), depois sigla do
        // estado, depois nome que contém o termo no meio
        var comeca = [], estado = [], contem = [];
        cidades.forEach(function (c) {
            if (c.chave.indexOf(t) === 0 || c.chaveCodigo === t) comeca.push(c);
            else if (c.chaveEstado === t) estado.push(c);
            else if (c.chave.indexOf(t) > 0) contem.push(c);
        });
        return comeca.concat(estado, contem).slice(0, MAX_SUGESTOES);
    }

    function iniciarAutocomplete() {
        var form = document.querySelector('.home-origem');
        var input = document.getElementById('home-origem-input');
        var lista = document.getElementById('home-origem-lista');
        if (!form || !input || !lista) return;

        var resultados = [];
        var ativo = -1;

        function fechar() {
            lista.hidden = true;
            lista.innerHTML = '';
            input.setAttribute('aria-expanded', 'false');
            input.removeAttribute('aria-activedescendant');
            ativo = -1;
        }

        function marcar(i) {
            var itens = lista.querySelectorAll('a[role="option"]');
            itens.forEach(function (a, j) { a.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
            ativo = i;
            if (i >= 0 && itens[i]) input.setAttribute('aria-activedescendant', itens[i].id);
            else input.removeAttribute('aria-activedescendant');
        }

        function abrir(termo) {
            resultados = buscar(termo);
            lista.innerHTML = '';
            if (!normalizar(termo)) { fechar(); return; }

            if (resultados.length === 0) {
                var li = document.createElement('li');
                var a = document.createElement('a');
                a.href = '/destinos-baratos';
                a.textContent = 'Ainda não monitoro essa cidade. Ver as cidades monitoradas';
                li.appendChild(a);
                lista.appendChild(li);
            } else {
                resultados.forEach(function (c, i) {
                    var li = document.createElement('li');
                    li.setAttribute('role', 'presentation');
                    var a = document.createElement('a');
                    a.id = 'home-origem-op-' + i;
                    a.href = hrefCidade(c);
                    a.setAttribute('role', 'option');
                    a.setAttribute('aria-selected', 'false');
                    a.appendChild(document.createTextNode(c.nome + ' '));
                    var small = document.createElement('small');
                    small.textContent = (c.estado ? c.estado + ' · ' : '') + c.codigo;
                    a.appendChild(small);
                    li.appendChild(a);
                    lista.appendChild(li);
                });
            }
            lista.hidden = false;
            input.setAttribute('aria-expanded', 'true');
            ativo = -1;
        }

        input.addEventListener('input', function () { abrir(input.value); });
        input.addEventListener('focus', function () { if (input.value) abrir(input.value); });

        input.addEventListener('keydown', function (e) {
            if (lista.hidden) return;
            var total = resultados.length;
            if (e.key === 'ArrowDown' && total) {
                e.preventDefault();
                marcar((ativo + 1) % total);
            } else if (e.key === 'ArrowUp' && total) {
                e.preventDefault();
                marcar(ativo <= 0 ? total - 1 : ativo - 1);
            } else if (e.key === 'Escape') {
                fechar();
            }
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var escolhida = resultados[ativo >= 0 ? ativo : 0] || buscar(input.value)[0];
            window.location.href = escolhida ? hrefCidade(escolhida) : '/destinos-baratos';
        });

        document.addEventListener('click', function (e) {
            if (!form.contains(e.target)) fechar();
        });
    }

    // ============================================================
    // ATALHO "CONTINUAR" (usuário logado com histórico)
    // ============================================================
    var FERRAMENTAS = {
        descobrir_destinos: { href: '/descobrir-destinos', nome: 'Descobrir Destinos' },
        todos_destinos: { href: '/todos-destinos', nome: 'Todos os Destinos' },
        comparar_voos: { href: '/comparar-voos', nome: 'Comparar Voos' },
        voos_baratos: { href: '/voos-baratos', nome: 'Voos Baratos' },
        busca_voos: { href: '/voos', nome: 'Busca de Voos' },
        roteiro: { href: '/roteiro-viagem', nome: 'Roteiro' },
    };

    function rotuloLugar(v) {
        if (!v) return '';
        if (typeof v === 'string') return v.trim();
        return String(v.name || v.nome || v.city || v.cidade || v.code || v.codigo || '').trim();
    }

    function dataCurta(iso) {
        var d = new Date(iso);
        if (isNaN(d.getTime())) return '';
        try {
            return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' }).format(d);
        } catch (e) {
            return '';
        }
    }

    function montarContinuar(busca) {
        var ferramenta = FERRAMENTAS[busca && busca.tipo_busca];
        if (!ferramenta) return null;
        var p = busca.parametros || {};
        var origem = rotuloLugar(p.origem);
        var destino = rotuloLugar(p.destino);
        var quando = dataCurta(busca.created_at);

        var trecho;
        if (origem && destino) trecho = origem + ' → ' + destino;
        else if (destino) trecho = ferramenta.nome + ': ' + destino;
        else if (origem) trecho = ferramenta.nome + ' saindo de ' + origem;
        else return null;

        return { href: ferramenta.href, trecho: trecho, quando: quando };
    }

    var continuarFeito = false;

    function mostrarContinuar() {
        var alvo = document.getElementById('home-continuar');
        if (!alvo || continuarFeito || typeof BenetripAuth === 'undefined') return;
        if (!BenetripAuth.isLoggedIn || !BenetripAuth.isLoggedIn()) return;
        continuarFeito = true;

        BenetripAuth.getSearchHistory(1, 0).then(function (lista) {
            var item = montarContinuar(lista && lista[0]);
            if (!item) return;
            var a = document.createElement('a');
            a.href = item.href;
            a.appendChild(document.createTextNode('Continuar: '));
            var forte = document.createElement('strong');
            forte.textContent = item.trecho;
            a.appendChild(forte);
            if (item.quando) a.appendChild(document.createTextNode(', buscado em ' + item.quando));
            alvo.innerHTML = '';
            alvo.appendChild(a);
            alvo.hidden = false;
        }).catch(function () {
            continuarFeito = false;
        });
    }

    function esconderContinuar() {
        var alvo = document.getElementById('home-continuar');
        if (!alvo) return;
        alvo.hidden = true;
        alvo.innerHTML = '';
        continuarFeito = false;
    }

    function iniciarContinuar() {
        if (typeof BenetripAuth === 'undefined') return;
        if (BenetripAuth.onAuthChange) {
            BenetripAuth.onAuthChange(function (evento, usuario) {
                if (usuario) mostrarContinuar();
                else esconderContinuar();
            });
        }
        mostrarContinuar();
    }

    // ============================================================
    // MEDIÇÃO DE CLIQUES (sem dado pessoal: só códigos de aeroporto,
    // posição e id da janela de feriado)
    // ============================================================
    function iniciarMedicao() {
        var origem = dados.origem && dados.origem.codigo;
        document.addEventListener('click', function (e) {
            var A = window.BenetripAnalytics;
            if (!A || !e.target || !e.target.closest) return;
            var saida = e.target.closest('a.hc-card, a.home-balao');
            if (saida) {
                var pos = saida.getAttribute('data-posicao');
                A.saidaGoogleFlights('home', {
                    origem: origem,
                    destino: saida.getAttribute('data-aeroporto'),
                    posicao: /^\d+$/.test(pos || '') ? Number(pos) : pos,
                });
                return;
            }
            var feriado = e.target.closest('a.hf-card');
            if (feriado) A.feriadoHome({ origem: origem, janela: feriado.getAttribute('data-janela') });
        });
    }

    function iniciar() {
        iniciarAutocomplete();
        iniciarContinuar();
        iniciarMedicao();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
    else iniciar();
})();
