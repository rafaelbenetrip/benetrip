/**
 * BENETRIP HOME PAGE v1.4
 * Comportamento da home renderizada no servidor (api/home-page.js).
 *
 * v1.4 — Cidade com vários aeroportos (Miami, Nova York) e o aeroporto
 *   sozinho aparecem como opções separadas, como no Destinos Baratos; a
 *   cidade inteira vai no link com &todos=1.
 *
 * v1.3 — Ao escolher uma cidade na busca, o campo mostra o nome dela e a
 *   linha abaixo avisa que ela está abrindo (no celular a página nova
 *   demora e nada mudava na tela). Ao voltar pelo navegador, o campo limpa.
 *
 * v1.2 — Busca "Saindo de outra cidade?" igual à do Destinos Baratos
 *   (benetrip-origens.js sobre benetrip-places.js): cidades com preços
 *   diários, Congonhas e Santos Dumont (abrem a cidade só com eles
 *   marcados) e aeroportos do mundo, que abrem o Destinos Baratos em tempo
 *   real (?origem=UDI&nome=...). Só itens da lista viram busca; sai o
 *   "Ainda não monitoro essa cidade".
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
    // AUTOCOMPLETE DE ORIGEM (mesma lista do Destinos Baratos)
    // Cidades com preços diários e Congonhas/Santos Dumont aparecem na hora;
    // os aeroportos do autocomplete (Travelpayouts, gratuito) chegam depois
    // e abrem o Destinos Baratos em tempo real. Só itens da lista viram busca.
    // ============================================================
    function lerDados() {
        var el = document.getElementById('home-dados');
        if (!el) return null;
        try { return JSON.parse(el.textContent); } catch (e) { return null; }
    }

    var base = { cidades: dados.cidades || [], extras: dados.aeroportosExtras || [] };
    // Mesmo critério do Destinos Baratos: cidade agregadora conhecida busca
    // pelo código do Google, então não se confunde com o aeroporto de mesmo código
    var opcoesBusca = {
        cidades: base.cidades,
        extras: base.extras,
        codigoBuscaDe: function (place) {
            var P = window.BenetripPlaces;
            return P && P.toLegacy ? P.toLegacy(place).code : place.code;
        },
    };

    function caminhoCidade(slug) {
        return !slug || slug === 'sao-paulo' ? '/destinos-baratos' : '/destinos-baratos/' + slug;
    }

    function hrefDaEscolha(s) {
        if (s.tipo === 'diario') return caminhoCidade(s.slug);
        if (s.tipo === 'extra') {
            var cidade = base.cidades.filter(function (c) { return c.codigo === s.cidade; })[0];
            return caminhoCidade(cidade && cidade.slug) + '?aeroportos=' + String(s.codigo).toLowerCase();
        }
        var q = new URLSearchParams({ origem: s.codigo, nome: s.nome || s.codigo });
        if (s.pais) q.set('pais', s.pais);
        if (s.codigoPais) q.set('cp', s.codigoPais);
        // "Miami · todos os aeroportos": a busca vai pelo código do Google
        if (s.codigoBusca && s.codigoBusca !== s.codigo) q.set('todos', '1');
        return '/destinos-baratos?' + q.toString();
    }

    function iniciarAutocomplete() {
        var form = document.querySelector('.home-origem');
        var input = document.getElementById('home-origem-input');
        var lista = document.getElementById('home-origem-lista');
        var O = window.BenetripOrigens;
        if (!form || !input || !lista || !O) return;

        var opcoes = [];   // itens escolhíveis, na ordem da lista
        var ativo = -1;
        var seq = 0;
        var timer = null;

        function fechar() {
            seq++;
            clearTimeout(timer);
            lista.hidden = true;
            lista.innerHTML = '';
            input.setAttribute('aria-expanded', 'false');
            input.removeAttribute('aria-activedescendant');
            opcoes = [];
            ativo = -1;
        }

        function marcar(i) {
            var itens = lista.querySelectorAll('a[role="option"]');
            itens.forEach(function (a, j) { a.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
            ativo = i;
            if (i >= 0 && itens[i]) input.setAttribute('aria-activedescendant', itens[i].id);
            else input.removeAttribute('aria-activedescendant');
        }

        function linhaTexto(classe, texto) {
            var li = document.createElement('li');
            li.setAttribute('role', 'presentation');
            li.className = classe;
            li.textContent = texto;
            lista.appendChild(li);
        }

        function linhaOpcao(s, detalhe) {
            var i = opcoes.length;
            opcoes.push(s);
            var li = document.createElement('li');
            li.setAttribute('role', 'presentation');
            var a = document.createElement('a');
            a.id = 'home-origem-op-' + i;
            a.href = hrefDaEscolha(s);
            a.setAttribute('role', 'option');
            a.setAttribute('aria-selected', 'false');
            if (s.tipo === 'ao-vivo') a.className = 'home-origem-ao-vivo';
            a.appendChild(document.createTextNode((s.tipo === 'ao-vivo' ? (s.rotulo || s.nome) : s.nome) + ' '));
            var small = document.createElement('small');
            small.textContent = detalhe;
            a.appendChild(small);
            li.appendChild(a);
            lista.appendChild(li);
        }

        function desenhar(sug, estado) {
            lista.innerHTML = '';
            opcoes = [];
            ativo = -1;
            input.removeAttribute('aria-activedescendant');

            if (sug.diarios.length > 0) {
                linhaTexto('home-origem-grupo', 'Cidades com preços diários');
                sug.diarios.forEach(function (s) {
                    linhaOpcao(s, (s.estado ? s.estado + ' · ' : '') + s.codigo);
                });
            }
            if (sug.aoVivo.length > 0) {
                linhaTexto('home-origem-grupo', 'Outros aeroportos · busca em tempo real');
                sug.aoVivo.forEach(function (s) {
                    linhaOpcao(s, s.codigo + (s.pais ? ' · ' + s.pais : ''));
                });
            }

            if (estado === 'carregando') {
                linhaTexto('home-origem-status', 'Procurando aeroportos...');
            } else if (estado === 'falhou') {
                linhaTexto('home-origem-status', 'A busca de aeroportos não respondeu agora.' +
                    (opcoes.length ? ' Escolha uma das cidades acima ou tente de novo.' : ' Tente de novo em instantes.'));
            } else if (opcoes.length === 0) {
                linhaTexto('home-origem-status', 'Nenhuma cidade ou aeroporto com esse nome.');
            }

            lista.hidden = false;
            input.setAttribute('aria-expanded', 'true');
        }

        // A página da cidade escolhida leva alguns segundos para chegar no
        // celular: o campo e a linha de aviso mostram que ela está abrindo.
        var aviso = document.getElementById('home-origem-aviso');

        function avisarEscolha(s) {
            fechar();
            input.value = s.tipo === 'ao-vivo' ? (s.nome || s.codigo) : s.nome;
            input.setAttribute('aria-busy', 'true');
            form.classList.add('home-origem-abrindo');
            if (!aviso) return;
            aviso.textContent = '';
            var giro = document.createElement('span');
            giro.className = 'home-origem-giro';
            giro.setAttribute('aria-hidden', 'true');
            aviso.appendChild(giro);
            aviso.appendChild(document.createTextNode(s.tipo === 'ao-vivo'
                ? 'Abrindo ' + (s.nome || s.codigo) + ': a Tripinha vai buscar os voos em tempo real, leva alguns segundos.'
                : 'Abrindo os destinos baratos saindo de ' + s.nome + '...'));
            aviso.hidden = false;
        }

        function limparAviso() {
            input.value = '';
            input.removeAttribute('aria-busy');
            form.classList.remove('home-origem-abrindo');
            if (aviso) { aviso.hidden = true; aviso.textContent = ''; }
        }

        // Voltar do navegador traz a home da memória com o aviso ainda na tela
        window.addEventListener('pageshow', function (e) {
            if (e.persisted) limparAviso();
        });

        // Toque ou clique num item: o link segue normalmente, o aviso aparece antes
        lista.addEventListener('click', function (e) {
            var a = e.target.closest && e.target.closest('a[role="option"]');
            if (!a) return;
            var i = parseInt(String(a.id).replace('home-origem-op-', ''), 10);
            if (opcoes[i]) avisarEscolha(opcoes[i]);
        });

        function abrir(termo) {
            var texto = String(termo || '').trim();
            if (texto.length < 2) { fechar(); return; }

            var locais = O.sugestoesLocais(texto, base);
            desenhar({ diarios: locais, aoVivo: [] }, 'carregando');

            clearTimeout(timer);
            var minha = ++seq;
            timer = setTimeout(function () {
                var P = window.BenetripPlaces;
                var pronto = function (lugares, falhou) {
                    if (minha !== seq) return; // resposta atrasada de um termo antigo
                    desenhar(O.montarSugestoes(locais, lugares, opcoesBusca), falhou ? 'falhou' : null);
                };
                if (!P) { pronto([], true); return; }
                P.search(texto).then(function (r) {
                    pronto((r && r.results) || [], !!(r && r.apiError));
                }).catch(function () { pronto([], true); });
            }, 300);
        }

        input.addEventListener('input', function () { abrir(input.value); });
        input.addEventListener('focus', function () { if (input.value) abrir(input.value); });

        input.addEventListener('keydown', function (e) {
            if (lista.hidden) return;
            var total = opcoes.length;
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

        // Enter escolhe o item marcado ou o primeiro da lista; texto solto não vira busca
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var escolhida = opcoes[ativo >= 0 ? ativo : 0];
            if (!escolhida) return;
            var href = hrefDaEscolha(escolhida);
            avisarEscolha(escolhida);
            window.location.href = href;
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
