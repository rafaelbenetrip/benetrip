/**
 * BENETRIP ESCAPADAS PAGE v1.9
 * v1.9: no celular, focar a busca de cidade não passa mais do campo (a
 *       conta da rolagem ignorava o teclado do iPhone); o campo fica no alto
 *       com scrollIntoView.
 * v1.8: seletor "Aeroportos de saída" (São Paulo, Rio, Campinas): marcar e
 *       desmarcar junta de novo as janelas no navegador, sem fetch. Card diz
 *       de onde sai e o Google Flights abre desse aeroporto. Congonhas e
 *       Santos Dumont na busca abrem a página da cidade só com eles marcados;
 *       sem preços diários deles ainda, seguem em tempo real como antes.
 * v1.7: busca de cidade só por itens da lista: cidades com preços diários,
 *       Congonhas e Santos Dumont e aeroportos do Brasil pelo autocomplete
 *       (benetrip-places.js), que rodam em tempo real com aviso da Tripinha.
 *       Texto livre não vira busca. Limite diário da busca ao vivo e busca
 *       ao vivo sem voos têm mensagem própria.
 * v1.6: evento busca_ao_vivo com o código de origem.
 * v1.5: no celular, focar a busca de cidade leva o campo para o alto da tela
 *       (a lista de sugestões ficava espremida atrás do teclado).
 * v1.4: cores dos estilos inline vêm de tokens.css (var(--cor-*)).
 * v1.3: medição de cliques (fase 4): saída para o Google Flights com rota e
 *       posição e os links "Montar roteiro" e "Ver semana mais barata".
 * v1.2: card dentro de <article class="dest-item"> com "Montar roteiro" e
 *       "Ver semana mais barata" abaixo do link do Google Flights.
 * v1.1: sem emoji em títulos, botões, labels e filtros (fica só na fala da Tripinha).
 * v1.1: "boa" e "aceitável" no mesmo grupo na ordenação (antes um destino
 *       aceitável mais barato ficava atrás de todos os "boa"); quadro "Maior
 *       queda" sem repetir o "Mais barato"; percentual com vírgula.
 *
 * Página /escapadas: fins de semana e feriados nacionais com preços por
 * janela de datas. Hidrata de window.__ESCAPADAS_INITIAL__ (todas as janelas
 * já vêm no HTML do servidor): trocar de janela NÃO faz fetch, só re-renderiza.
 * Troca de cidade é navegação real (chips são <a href="/escapadas/:slug">).
 */

const EscapadasPage = {
    state: {
        origemAtual: 'GRU',
        origemNome: 'São Paulo',
        origemManual: false,   // true = cidade fora das 30, busca ao vivo
        liveLimite: false,     // true = a busca ao vivo chegou ao limite do dia
        grupo: null,           // seletor de aeroportos (SSR): { aeroportos, marcados, marcadosPadrao }
        janelas: [],
        janelaAtiva: null,     // objeto da janela ativa
        liveDestinos: {},      // { janelaId: [...] } resultados da busca ao vivo
        destinosFiltrados: [],
        carregandoLive: false,
        filtros: { estilos: [], precoMax: null, voo: [] },
        ordenacao: 'preco',
    },

    cidadesAutomaticas: [],
    aeroportosExtras: [],
    // Itens da lista de sugestões aberta (o clique e o Enter escolhem daqui)
    _sugestoes: [],
    _seqSugestoes: 0,
    _timerSugestoes: null,

    init() {
        const inicial = window.__ESCAPADAS_INITIAL__;
        if (!inicial || !Array.isArray(inicial.janelas)) return;

        this.state.origemAtual = inicial.origemAtual;
        this.state.origemNome = inicial.origemNome;
        this.state.origemSlug = inicial.origemSlug || null;
        this.state.janelas = inicial.janelas;
        this.state.janelaAtiva = inicial.janelas.find(j => j.id === inicial.janelaAtiva) || inicial.janelas[0] || null;
        this.state.grupo = inicial.grupo || null;
        // Com seletor, os destinos de cada janela vêm por aeroporto e são
        // juntados aqui (o HTML do servidor já mostra o mesmo resultado)
        if (this.state.grupo) this.recombinarJanelas();
        this.state.destinosFiltrados = [...(this.state.janelaAtiva?.destinos || [])];
        this.cidadesAutomaticas = inicial.cidadesAutomaticas || [];
        this.aeroportosExtras = inicial.aeroportosExtras || [];
        this._msgVazioServidor = document.getElementById('empty-message')?.textContent || '';

        this.bindEvents();
        this.setupMedicao();

        // Congonhas ou Santos Dumont pedidos pela busca (?aeroportos=cgh) e
        // ainda sem preços diários: busca em tempo real, como antes do seletor
        const pedido = (new URLSearchParams(location.search).get('aeroportos') || '').toUpperCase();
        const extraPedido = this.aeroportosExtras.find(a => a.codigo === pedido);
        if (extraPedido && !this.state.grupo?.aeroportos.some(a => a.codigo === pedido && a.disponivel)) {
            this.selecionarCidadeLive(extraPedido.codigo, extraPedido.nome, { extra: true });
            return;
        }

        // Deep link de busca ao vivo (?origem=RAO): links compartilhados de
        // cidades fora das 30 reconstroem a busca ao abrir
        const origemParam = new URLSearchParams(location.search).get('origem');
        if (origemParam && /^[a-z]{3}$/i.test(origemParam)) {
            const code = origemParam.toUpperCase();
            const isAuto = this.cidadesAutomaticas.some(c => c.codigo === code);
            if (!isAuto) this.selecionarCidadeLive(code);
        }
    },

    // ================================================================
    // MEDIÇÃO DE CLIQUES (fase 4) — BenetripAnalytics, sem dado pessoal:
    //   gf_escapadas { rota, posicao }: card que sai para o Google Flights
    //     (posição na lista; "fora N" na seção de não recomendados)
    //   montar_roteiro / semana_mais_barata { rota, pagina }
    // Um ouvinte só no documento: vale para os cards do servidor e para os
    // redesenhados pelo JS.
    // ================================================================
    setupMedicao() {
        document.addEventListener('click', (e) => {
            const A = window.BenetripAnalytics;
            if (!A || !e.target?.closest) return;
            if (e.target.closest('.dest-share-btn')) return;
            const acao = e.target.closest('a.dest-acao');
            const card = e.target.closest('a.dest-card');
            if (!acao && !card) return;
            const item = e.target.closest('.dest-item');
            const principal = item?.querySelector('a.dest-card') || card;
            const dados = { origem: principal?.dataset.origem || this.state.origemAtual, destino: principal?.dataset.aeroporto };

            if (acao) {
                if ((acao.getAttribute('href') || '').startsWith('/roteiro-viagem')) A.montarRoteiro('escapadas', dados);
                else A.semanaMaisBarata('escapadas', dados);
                return;
            }
            // Sem datas o card cai no calendário interno: não é saída
            if (!(card.getAttribute('href') || '').startsWith('https://www.google.com/')) return;
            const naoRecomendado = card.closest('.nao-recomendados-section');
            const lista = naoRecomendado || card.closest('.destinations-grid');
            const itens = lista ? Array.from(lista.querySelectorAll('a.dest-card')) : [];
            const n = itens.indexOf(card) + 1;
            const posicao = n > 0 ? (naoRecomendado ? `fora ${n}` : n) : null;
            A.saidaGoogleFlights('escapadas', { ...dados, posicao });
        });
    },

    // Destinos da janela ativa, respeitando o modo (snapshot ou ao vivo)
    destinosAtivos() {
        const janela = this.state.janelaAtiva;
        if (!janela) return [];
        return this.state.origemManual
            ? (this.state.liveDestinos[janela.id] || [])
            : (janela.destinos || []);
    },

    bindEvents() {
        // === BUSCA DE CIDADE (hero) ===
        const cityInput = document.getElementById('city-search-input');
        const cityClear = document.getElementById('city-search-clear');
        const suggestions = document.getElementById('city-suggestions');

        if (cityInput) {
            // No celular, o teclado ocupa metade da tela: leva o campo para o
            // alto para a lista de sugestões ter espaço abaixo dele.
            cityInput.addEventListener('focus', () => {
                if (!window.matchMedia('(max-width: 767px)').matches) return;
                setTimeout(() => {
                    const box = document.getElementById('city-search-box') || cityInput;
                    // Posição do campo dentro da área que a pessoa vê. No
                    // iPhone, com o teclado aberto, essa área não coincide com
                    // a janela da página, e somar scrollY passava do campo.
                    const vv = window.visualViewport;
                    const topoVisivel = box.getBoundingClientRect().top - (vv ? vv.offsetTop : 0);
                    if (topoVisivel >= 0 && topoVisivel <= 120) return; // já está no alto
                    box.scrollIntoView({ block: 'start', behavior: 'smooth' });
                }, 350);
            });

            cityInput.addEventListener('input', () => {
                const val = cityInput.value.trim();
                if (cityClear) cityClear.style.display = val ? 'flex' : 'none';
                if (val.length >= 2) {
                    this.mostrarSugestoesCidade(val);
                } else {
                    this._seqSugestoes++; // descarta resposta atrasada do autocomplete
                    if (suggestions) suggestions.style.display = 'none';
                }
            });
            // Enter escolhe o primeiro item da lista; texto solto não vira busca
            cityInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const aberta = suggestions && suggestions.style.display === 'block';
                    if (aberta && this._sugestoes.length > 0) this.escolherSugestao(this._sugestoes[0]);
                }
            });
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.hero-city-search') && suggestions) suggestions.style.display = 'none';
            });
        }
        if (cityClear) {
            cityClear.addEventListener('click', () => {
                if (cityInput) cityInput.value = '';
                cityClear.style.display = 'none';
                if (suggestions) suggestions.style.display = 'none';
            });
        }
        if (suggestions) {
            suggestions.addEventListener('click', (e) => {
                const item = e.target.closest('.city-suggestion-item');
                if (!item || item.dataset.idx === undefined) return;
                const escolha = this._sugestoes[parseInt(item.dataset.idx, 10)];
                if (escolha) this.escolherSugestao(escolha);
            });
        }

        // === AEROPORTOS DE SAÍDA ===
        document.getElementById('aeroportos-selector')?.addEventListener('click', (e) => {
            const chip = e.target.closest('.aeroporto-chip');
            if (chip) this.toggleAeroporto(chip.dataset.aeroporto);
        });

        // === SELETOR DE JANELA ===
        document.getElementById('janela-selector')?.addEventListener('click', (e) => {
            const chip = e.target.closest('.janela-chip');
            if (!chip) return;
            this.selecionarJanela(chip.dataset.janela);
        });

        // Links "ver voos" da barra de feriado e do calendário
        document.addEventListener('click', (e) => {
            const link = e.target.closest('.feriado-bar-link, .feriado-item-link');
            if (!link || !link.dataset.janela) return;
            this.selecionarJanela(link.dataset.janela);
            document.getElementById('janela-selector')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        // === FILTROS ===
        document.getElementById('filter-chips')?.addEventListener('click', (e) => {
            const chip = e.target.closest('.filter-chip');
            if (!chip) return;
            this.toggleFiltro(chip.dataset.filter, chip.dataset.tipo, chip);
        });

        // === ORDENAÇÃO ===
        document.getElementById('sort-select')?.addEventListener('change', (e) => {
            this.state.ordenacao = e.target.value;
            this.aplicarFiltros();
        });

        // === COMPARTILHAR (FAB da janela + botão do card) ===
        document.getElementById('share-fab')?.addEventListener('click', () => this.compartilharJanela());
        document.getElementById('destinations-grid')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.dest-share-btn');
            if (!btn) return;
            // o card é um <a>: sem isso o clique no share abriria o Google Flights
            e.preventDefault();
            e.stopPropagation();
            this.compartilharDestino(btn.dataset.shareNome);
        });
    },

    // ============================================================
    // BUSCA DE CIDADE (cidades com preços diários + aeroportos do Brasil ao vivo)
    // ============================================================
    // Cidades com preços diários aparecem na hora; os aeroportos do Brasil
    // do autocomplete (Travelpayouts, gratuito) chegam em seguida.
    mostrarSugestoesCidade(query) {
        const container = document.getElementById('city-suggestions');
        const O = window.BenetripOrigens;
        if (!container || !O) return;

        const base = { cidades: this.cidadesAutomaticas, extras: this.aeroportosExtras, soBrasil: true };
        const locais = O.sugestoesLocais(query, base);
        this.renderizarSugestoes({ diarios: locais, aoVivo: [], foraDoBrasil: 0 }, { carregando: true });

        clearTimeout(this._timerSugestoes);
        const seq = ++this._seqSugestoes;
        this._timerSugestoes = setTimeout(async () => {
            const P = window.BenetripPlaces;
            let lugares = [];
            let falhou = !P;
            if (P) {
                try {
                    const r = await P.search(query);
                    lugares = r.results || [];
                    falhou = !!r.apiError;
                } catch (e) {
                    falhou = true;
                }
            }
            if (seq !== this._seqSugestoes) return;
            this.renderizarSugestoes(O.montarSugestoes(locais, lugares, base), { falhou });
        }, 300);
    },

    renderizarSugestoes({ diarios, aoVivo, foraDoBrasil }, { carregando = false, falhou = false } = {}) {
        const container = document.getElementById('city-suggestions');
        if (!container) return;
        // A busca ao vivo das escapadas aceita só código de aeroporto (3 letras)
        const aoVivoValidos = aoVivo.filter(s => /^[A-Z]{3}$/.test(s.codigo));
        this._sugestoes = [...diarios, ...aoVivoValidos];

        let html = '';
        let idx = 0;
        if (diarios.length > 0) {
            html += '<div class="suggestions-group-label">Cidades com preços diários</div>';
            diarios.forEach(s => {
                html += `<button type="button" class="city-suggestion-item" data-idx="${idx++}">
                    <span class="suggestion-name">${this.esc(s.nome)}</span>
                    <span class="suggestion-meta">${this.esc(s.codigo)}${s.estado ? ' · ' + this.esc(s.estado) : ''} · <span class="suggestion-badge-auto">Atualizado diariamente</span></span>
                </button>`;
            });
        }
        if (aoVivoValidos.length > 0) {
            html += '<div class="suggestions-group-label">Outros aeroportos · busca em tempo real</div>';
            aoVivoValidos.forEach(s => {
                html += `<button type="button" class="city-suggestion-item suggestion-manual" data-idx="${idx++}">
                    <span class="suggestion-name">${this.esc(s.rotulo)}</span>
                    <span class="suggestion-meta">${this.esc(s.codigo)}${s.estado ? ' · ' + this.esc(s.estado) : ''} · Busca em tempo real nas datas de cada janela</span>
                </button>`;
            });
        }

        if (carregando) {
            html += '<div class="suggestions-status">Procurando aeroportos...</div>';
        } else if (falhou) {
            html += `<div class="suggestions-status">A busca de aeroportos não respondeu agora.${diarios.length ? ' Escolha uma das cidades acima ou tente de novo.' : ' Tente de novo em instantes.'}</div>`;
        } else if (this._sugestoes.length === 0) {
            html += foraDoBrasil > 0
                ? '<div class="suggestions-status">As escapadas saem só de aeroportos no Brasil.</div>'
                : '<div class="suggestions-status">Nenhuma cidade ou aeroporto do Brasil com esse nome.</div>';
        }

        container.innerHTML = html;
        container.style.display = 'block';
    },

    // Escolha de um item da lista (clique ou Enter). Congonhas e Santos
    // Dumont abrem a página da cidade só com eles marcados.
    escolherSugestao(escolha) {
        const suggestions = document.getElementById('city-suggestions');
        if (suggestions) suggestions.style.display = 'none';
        const cityInput = document.getElementById('city-search-input');
        if (cityInput) cityInput.value = '';
        const cityClear = document.getElementById('city-search-clear');
        if (cityClear) cityClear.style.display = 'none';
        this._seqSugestoes++;

        if (escolha.tipo === 'diario') {
            window.location.href = escolha.slug === 'sao-paulo' ? '/escapadas' : `/escapadas/${escolha.slug}`;
        } else if (escolha.tipo === 'extra' && this.caminhoDoExtra(escolha.codigo)) {
            window.location.href = this.caminhoDoExtra(escolha.codigo);
        } else {
            this.selecionarCidadeLive(escolha.codigo, escolha.nome, { extra: escolha.tipo === 'extra' });
        }
    },

    // /escapadas?aeroportos=cgh ou /escapadas/rio-de-janeiro?aeroportos=sdu
    caminhoDoExtra(codigo) {
        const extra = this.aeroportosExtras.find(a => a.codigo === codigo);
        const cidade = extra && this.cidadesAutomaticas.find(c => c.codigo === extra.cidade);
        if (!cidade) return null;
        const base = cidade.slug === 'sao-paulo' ? '/escapadas' : `/escapadas/${cidade.slug}`;
        return `${base}?aeroportos=${codigo.toLowerCase()}`;
    },

    // ============================================================
    // AEROPORTOS DE SAÍDA: marcar/desmarcar junta as janelas no cliente
    // ============================================================
    toggleAeroporto(codigo) {
        const g = this.state.grupo;
        if (!g || this.state.origemManual) return;
        if (!g.aeroportos.some(a => a.codigo === codigo && a.disponivel)) return;
        const marcados = new Set(g.marcados);
        if (marcados.has(codigo)) {
            if (marcados.size === 1) return; // pelo menos um fica marcado
            marcados.delete(codigo);
        } else {
            marcados.add(codigo);
        }
        g.marcados = g.aeroportos.map(a => a.codigo).filter(c => marcados.has(c));
        window.BenetripAnalytics?.aeroportosSaida('escapadas', { aeroportos: g.marcados });

        // URL sem parâmetro quando volta ao padrão da cidade
        const url = new URL(location.href);
        if (g.marcados.join(',') === (g.marcadosPadrao || []).join(',')) url.searchParams.delete('aeroportos');
        else url.searchParams.set('aeroportos', g.marcados.join(',').toLowerCase());
        history.replaceState(history.state, '', url.pathname + url.search);

        document.querySelectorAll('#aeroportos-selector .aeroporto-chip').forEach(chip => {
            const marcado = g.marcados.includes(chip.dataset.aeroporto);
            chip.classList.toggle('active', marcado);
            chip.setAttribute('aria-pressed', String(marcado));
        });

        this.recombinarJanelas();
        this.atualizarChipsJanela();
        const heroSub = document.getElementById('hero-subtitle');
        if (heroSub) heroSub.textContent = `Fins de semana e feriados nacionais saindo de ${this.state.origemNome} (${this.rotuloAeroportos(g.marcados)}), com preço real por data. Para quem não está de férias.`;
        this.resetarFiltros();
        this.renderizar();
    },

    // Mesma regra de combinarEscapadas (api/_lib/escapadas-shared.js): por
    // destino, o voo que cabe na janela ganha de um mais barato que não cabe;
    // depois ordena por viabilidade e preço.
    recombinarJanelas() {
        const g = this.state.grupo;
        const O = window.BenetripOrigens;
        if (!g || !O) return;
        const nomes = Object.fromEntries(g.aeroportos.map(a => [a.codigo, a.nome]));
        const peso = (d) => this.pesoViabilidade(d);
        for (const j of this.state.janelas) {
            const porAeroporto = j.porAeroporto || {};
            const comDados = g.marcados.filter(c => Array.isArray(porAeroporto[c]) && porAeroporto[c].length > 0);
            if (comDados.length === 0) {
                j.destinos = [];
                j.dataSnapshot = null;
                continue;
            }
            j.destinos = O.combinarDestinos(porAeroporto, comDados, nomes, 50, peso)
                .sort((a, b) => (peso(a) - peso(b)) || ((a.preco || 0) - (b.preco || 0)))
                .map((d, i) => Object.assign({}, d, { posicao: i + 1 }));
            j.dataSnapshot = comDados.map(c => (j.datas || {})[c]).filter(Boolean).sort()[0] || null;
        }
    },

    // Peso do servidor (ordenarPorViabilidade): boa e aceitável juntas
    pesoViabilidade(d) {
        return ({ boa: 0, aceitavel: 0, desconhecida: 1, inviavel: 2 })[d?.viabilidade?.nivel] ?? 1;
    },

    // "a partir de R$ X" de cada janela, com os aeroportos marcados
    atualizarChipsJanela() {
        for (const j of this.state.janelas) {
            const el = document.querySelector(`.janela-chip[data-janela="${j.id}"] .janela-chip-preco`);
            if (!el) continue;
            const preco = j.destinos?.[0]?.preco;
            el.textContent = preco ? `a partir de R$ ${this.fmt(preco)}` : 'em breve';
            el.classList.toggle('janela-chip-preco-vazio', !preco);
        }
    },

    // "Guarulhos, Congonhas e Viracopos"
    rotuloAeroportos(codigos) {
        const nomes = Object.fromEntries((this.state.grupo?.aeroportos || []).map(a => [a.codigo, a.nome]));
        const lista = codigos.map(c => nomes[c] || c);
        return lista.length <= 1 ? (lista[0] || '') : `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}`;
    },

    // ============================================================
    // BUSCA AO VIVO (cidade fora das 30: /api/escapadas-live por janela)
    // ============================================================
    selecionarCidadeLive(iata, nome = iata, { extra = false } = {}) {
        window.BenetripAnalytics?.buscaAoVivo('escapadas', { origem: iata });
        this.state.origemManual = true;
        this.state.liveLimite = false;
        this.state.origemAtual = iata;
        this.state.origemNome = nome;
        this.state.liveDestinos = {};
        // Busca ao vivo sai de um aeroporto só: o seletor da cidade some
        this.state.grupo = null;
        document.getElementById('aeroportos-selector')?.remove();

        document.querySelectorAll('.origin-chip').forEach(c => c.classList.remove('active'));
        document.querySelectorAll('.janela-chip-preco').forEach(el => { el.textContent = 'buscar'; el.classList.add('janela-chip-preco-vazio'); });

        const heroTitle = document.getElementById('hero-title');
        if (heroTitle) heroTitle.textContent = `Escapadas de Fim de Semana Saindo de ${nome}`;
        const heroSub = document.getElementById('hero-subtitle');
        // "São Paulo (Congonhas)" vira "São Paulo (Congonhas, CGH)", sem parêntese duplo
        const rotulo = nome === iata ? iata : (/\)$/.test(nome) ? nome.replace(/\)$/, `, ${iata})`) : `${nome} (${iata})`);
        if (heroSub) heroSub.textContent = extra
            ? `A Tripinha busca agora, em tempo real, os voos saindo de ${rotulo}, nas datas exatas de cada janela. Os valores são deste momento.`
            : `${rotulo} ainda não tem preços diários por aqui, então a Tripinha busca agora, em tempo real, nas datas exatas de cada janela. Os valores são deste momento.`;

        this.buscarLive(this.state.janelaAtiva);
    },

    async buscarLive(janela) {
        if (!janela || this.state.carregandoLive) return;
        this.state.carregandoLive = true;
        this.resetarFiltros();

        // Cache de sessão (10 min) por origem+janela
        const cacheKey = `escapadas_live_${this.state.origemAtual}_${janela.id}`;
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
            try {
                const data = JSON.parse(cached);
                if (Date.now() - data.timestamp < 10 * 60 * 1000) {
                    this.state.liveDestinos[janela.id] = data.destinos;
                    this.state.carregandoLive = false;
                    this.renderizar();
                    return;
                }
            } catch (e) { /* cache inválido */ }
        }

        this.mostrarLoading(`Buscando agora, em tempo real, voos saindo de ${this.state.origemNome} para ${janela.rotuloDatas}: leva alguns segundos.`);

        try {
            const resp = await fetch(`/api/escapadas-live?origem=${encodeURIComponent(this.state.origemAtual)}&janela=${encodeURIComponent(janela.id)}`);
            if (resp.status === 429) this.state.liveLimite = true;
            const data = resp.ok ? await resp.json() : null;

            if (data?.success) {
                this.state.liveDestinos[janela.id] = data.destinos || [];
                sessionStorage.setItem(cacheKey, JSON.stringify({ destinos: data.destinos || [], timestamp: Date.now() }));
            } else {
                this.state.liveDestinos[janela.id] = [];
            }
        } catch (err) {
            console.warn('Busca ao vivo falhou:', err.message);
            this.state.liveDestinos[janela.id] = [];
        } finally {
            this.state.carregandoLive = false;
            this.renderizar();
        }
    },

    mostrarLoading(msg) {
        const loading = document.getElementById('loading-state');
        if (loading) loading.style.display = 'block';
        const msgEl = document.getElementById('loading-message');
        if (msgEl) msgEl.textContent = msg;
        document.getElementById('destinations-section').style.display = 'none';
        document.getElementById('filters-section').style.display = 'none';
        document.getElementById('empty-state').style.display = 'none';
        document.getElementById('stats-bar').innerHTML = '';
    },

    // ============================================================
    // TROCA DE JANELA (snapshot: sem fetch; ao vivo: busca a janela)
    // ============================================================
    selecionarJanela(janelaId) {
        const janela = this.state.janelas.find(j => j.id === janelaId);
        if (!janela || janela.id === this.state.janelaAtiva?.id) return;

        this.state.janelaAtiva = janela;
        this.resetarFiltros();

        // Chips
        document.querySelectorAll('.janela-chip').forEach(c => {
            const ativo = c.dataset.janela === janelaId;
            c.classList.toggle('active', ativo);
            if (ativo) c.setAttribute('aria-current', 'true');
            else c.removeAttribute('aria-current');
        });

        // URL compartilhável (?janela=...) sem recarregar
        const url = new URL(location.href);
        url.searchParams.set('janela', janelaId);
        history.replaceState(null, '', url.pathname + url.search);

        if (this.state.origemManual && !this.state.liveDestinos[janela.id]) {
            this.buscarLive(janela);
        } else {
            this.renderizar();
        }
    },

    // ============================================================
    // FILTROS
    // ============================================================
    toggleFiltro(filter, tipo, chipEl) {
        const f = this.state.filtros;

        if (filter === 'todos') {
            this.state.filtros = { estilos: [], precoMax: null, voo: [] };
            document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
            chipEl.classList.add('active');
        } else if (tipo === 'estilo') {
            const idx = f.estilos.indexOf(filter);
            if (idx >= 0) { f.estilos.splice(idx, 1); chipEl.classList.remove('active'); }
            else { f.estilos.push(filter); chipEl.classList.add('active'); }
        } else if (tipo === 'voo') {
            const idx = f.voo.indexOf(filter);
            if (idx >= 0) { f.voo.splice(idx, 1); chipEl.classList.remove('active'); }
            else { f.voo.push(filter); chipEl.classList.add('active'); }
        } else if (tipo === 'preco') {
            const valor = parseInt(filter);
            if (f.precoMax === valor) { f.precoMax = null; chipEl.classList.remove('active'); }
            else {
                f.precoMax = valor;
                document.querySelectorAll('.filter-chip[data-tipo="preco"]').forEach(c => c.classList.remove('active'));
                chipEl.classList.add('active');
            }
        }

        document.querySelector('.filter-chip[data-filter="todos"]')?.classList.toggle(
            'active',
            f.estilos.length === 0 && !f.precoMax && f.voo.length === 0
        );

        this.aplicarFiltros();
    },

    aplicarFiltros() {
        const { estilos, precoMax, voo } = this.state.filtros;
        let resultado = [...this.destinosAtivos()];

        if (estilos.length > 0) {
            resultado = resultado.filter(d => (d.estilos || []).some(e => estilos.includes(e)));
        }
        if (precoMax) {
            resultado = resultado.filter(d => d.preco <= precoMax);
        }
        if (voo.includes('direto')) {
            resultado = resultado.filter(d => !d.paradas);
        }
        if (voo.includes('curto')) {
            resultado = resultado.filter(d => d.duracao_voo_min > 0 && d.duracao_voo_min <= 120);
        }

        this.state.destinosFiltrados = this.ordenar(resultado);
        this.renderizarCards();
        this.atualizarContagem();
    },

    // ============================================================
    // VIABILIDADE DA ESCAPADA
    //
    // A regra determinística vive no servidor (api/_lib/travel-viability.js) e
    // vem pronta no snapshot. O cálculo local existe apenas para snapshots
    // antigos, salvos antes do campo existir, e usa exatamente os mesmos
    // limites — só noites, duração de voo e escalas, nunca lista de destinos.
    // ============================================================
    REGRAS_VIABILIDADE: {
        fracaoBoa: 0.12,
        fracaoMaxima: 0.22,
        duracaoMaximaPorTrechoMin: { 2: 300, 3: 420, 4: 600 },
        maxEscalasJanelaCurta: 1,
        noitesJanelaCurta: 3,
    },

    viabilidadeDe(d) {
        if (d.viabilidade && d.viabilidade.nivel) {
            const v = d.viabilidade;
            // Snapshots antigos não têm `recomendavel`: deriva do nível
            if (v.recomendavel === undefined) {
                return { ...v, recomendavel: v.nivel === 'boa' || v.nivel === 'aceitavel' };
            }
            return v;
        }
        const R = this.REGRAS_VIABILIDADE;
        const noites = this.state.janelaAtiva?.noites || 0;
        const dur = d.duracao_voo_min || 0;
        const paradas = d.paradas || 0;
        if (!dur || !noites) {
            return { nivel: 'desconhecida', fracao: null, motivo: null, motivos: ['Duração do voo não informada pelo fornecedor'], recomendavel: false };
        }
        const fracao = (dur * 2) / (noites * 24 * 60);
        const motivos = [];
        if (noites <= R.noitesJanelaCurta && paradas > R.maxEscalasJanelaCurta) {
            motivos.push(`${paradas} escalas para uma janela de ${noites} noite${noites > 1 ? 's' : ''}`);
        }
        const teto = R.duracaoMaximaPorTrechoMin[noites];
        if (teto !== undefined && dur > teto) {
            const h = Math.floor(dur / 60);
            const m = String(dur % 60).padStart(2, '0');
            motivos.push(`voo de ${h}h${m} por trecho para uma janela de ${noites} noite${noites > 1 ? 's' : ''}`);
        }
        if (fracao > R.fracaoMaxima) {
            motivos.push(`o deslocamento consome ${Math.round(fracao * 100)}% da viagem`);
        }
        if (motivos.length > 0) {
            return { nivel: 'inviavel', fracao, motivo: motivos[0], motivos, recomendavel: false };
        }
        if (fracao > R.fracaoBoa || paradas >= 1) {
            return { nivel: 'aceitavel', fracao, motivo: null, motivos: [], recomendavel: true };
        }
        return { nivel: 'boa', fracao, motivo: null, motivos: [], recomendavel: true };
    },

    motivoLegivel(viab) {
        if (!viab) return 'Sem dados suficientes sobre o voo';
        if (viab.nivel === 'desconhecida') return 'Duração do voo não informada, não dá para avaliar se cabe na janela';
        const lista = (viab.motivos && viab.motivos.length) ? viab.motivos : [viab.motivo].filter(Boolean);
        if (!lista.length) return '';
        return lista.map(m => m.charAt(0).toUpperCase() + m.slice(1)).join(' · ');
    },

    esc(t) {
        if (window.BenetripSafe) return window.BenetripSafe.escapeHtml(t);
        return String(t === null || t === undefined ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    safeHref(u) {
        if (window.BenetripSafe) return window.BenetripSafe.safeHref(u);
        return /^(https:|\/)/i.test(String(u || '')) ? this.esc(u) : '';
    },

    ordenar(destinos) {
        const copia = [...destinos];
        // Independente da ordenação escolhida, opções inviáveis para a
        // janela (voo longo demais para o número de noites) vão para o fim
        // — sem sumir da lista.
        // "boa" e "aceitável" são igualmente recomendáveis: mesmo peso, e a
        // ordenação escolhida decide entre eles.
        const peso = (d) => ({ boa: 0, aceitavel: 0, desconhecida: 1, inviavel: 2 })[this.viabilidadeDe(d).nivel] ?? 1;
        const comViabilidade = (cmp) => (a, b) => (peso(a) - peso(b)) || cmp(a, b);

        switch (this.state.ordenacao) {
            case 'preco': return copia.sort(comViabilidade((a, b) => a.preco - b.preco));
            case 'voo': return copia.sort(comViabilidade((a, b) => (a.duracao_voo_min || Infinity) - (b.duracao_voo_min || Infinity)));
            case 'queda': return copia.sort(comViabilidade((a, b) => (a.variacao?.percentual ?? Infinity) - (b.variacao?.percentual ?? Infinity)));
            case 'nome': return copia.sort(comViabilidade((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')));
            default: return copia.sort(comViabilidade(() => 0));
        }
    },

    resetarFiltros() {
        this.state.filtros = { estilos: [], precoMax: null, voo: [] };
        this.state.ordenacao = 'preco';
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        document.querySelector('.filter-chip[data-filter="todos"]')?.classList.add('active');
        const sort = document.getElementById('sort-select');
        if (sort) sort.value = 'preco';
    },

    // ============================================================
    // RENDERIZAÇÃO
    // ============================================================
    renderizar() {
        const janela = this.state.janelaAtiva;
        const destinos = this.destinosAtivos();
        const temDestinos = destinos.length > 0;
        this.state.destinosFiltrados = [...destinos];
        // Recalculado a cada troca de janela: quantos lugares dividem cada aeroporto
        this._mapaAeroportos = this.lugaresPorAeroporto();

        const loading = document.getElementById('loading-state');
        if (loading) loading.style.display = 'none';

        // Barra da janela ativa
        const nomeEl = document.getElementById('janela-ativa-nome');
        if (nomeEl && janela) nomeEl.textContent = `${janela.rotulo} · ${janela.rotuloDatas}`;
        const badgeEl = document.getElementById('janela-ativa-badge');
        if (badgeEl) {
            badgeEl.textContent = this.state.origemManual
                ? 'Busca ao vivo'
                : (janela?.dataSnapshot ? this.badgeAtualizacao(janela.dataSnapshot) : 'Aguardando preços');
        }
        const sourceEl = document.querySelector('.active-city-source');
        // No modo ao vivo o aviso fica à vista depois da busca (o topo some no celular)
        if (sourceEl) {
            const g = this.state.grupo;
            sourceEl.textContent = this.state.origemManual
                ? `ida e volta · ${this.state.origemNome} · busca em tempo real, valores deste momento`
                : `ida e volta · ${this.state.origemNome}${g ? ` (${g.marcados.join(', ')})` : ''}`;
        }

        // No modo ao vivo, o chip da janela mostra o menor preço encontrado
        if (this.state.origemManual && janela) {
            const chipPreco = document.querySelector(`.janela-chip[data-janela="${janela.id}"] .janela-chip-preco`);
            if (chipPreco) {
                if (temDestinos) {
                    chipPreco.textContent = `a partir de R$ ${this.fmt(destinos[0].preco)}`;
                    chipPreco.classList.remove('janela-chip-preco-vazio');
                } else {
                    chipPreco.textContent = 'sem voos';
                }
            }
        }

        // Stats
        document.getElementById('stats-bar').innerHTML = temDestinos ? this.renderStats(destinos) : '';

        // Título da seção
        const titulo = document.getElementById('section-title');
        if (titulo && janela) {
            titulo.textContent = janela.categoria === 'feriado'
                ? `${janela.feriado.nome}: escapadas de ${this.state.origemNome}`
                : `${janela.rotulo} saindo de ${this.state.origemNome}`;
        }

        document.getElementById('filters-section').style.display = temDestinos ? 'block' : 'none';
        document.getElementById('destinations-section').style.display = temDestinos ? 'block' : 'none';
        document.getElementById('empty-state').style.display = temDestinos ? 'none' : 'block';
        const msgVazio = document.getElementById('empty-message');
        if (msgVazio && !temDestinos) {
            msgVazio.textContent = !this.state.origemManual
                ? this._msgVazioServidor
                : this.state.liveLimite
                    ? 'A busca em tempo real chegou ao limite de hoje. As cidades com preços diários continuam valendo: escolha uma delas na busca.'
                    : `A busca em tempo real não achou voos saindo de ${this.state.origemNome} nestas datas. Tente outra janela.`;
        }
        const shareFab = document.getElementById('share-fab');
        if (shareFab) shareFab.style.display = temDestinos ? 'flex' : 'none';

        this.renderizarCards();
        this.atualizarContagem();
    },

    // Separa o que dá para fazer na janela do que não dá. Resultado inviável
    // não aparece na lista principal: vai para uma seção fechada, com o
    // motivo explícito.
    separarPorViabilidade(destinos) {
        const recomendados = [];
        const naoRecomendados = [];
        for (const d of destinos || []) {
            (this.viabilidadeDe(d).recomendavel ? recomendados : naoRecomendados).push(d);
        }
        return { recomendados, naoRecomendados };
    },

    renderizarCards() {
        const grid = document.getElementById('destinations-grid');
        if (!grid) return;
        const { recomendados, naoRecomendados } = this.separarPorViabilidade(this.state.destinosFiltrados);
        this.state.recomendados = recomendados;
        this.state.naoRecomendados = naoRecomendados;

        grid.innerHTML = recomendados.map((d, i) => this.renderCard(d, i + 1)).join('');
        this.renderizarNaoRecomendados(naoRecomendados);
    },

    renderizarNaoRecomendados(lista) {
        let secao = document.getElementById('nao-recomendados-section');
        if (!lista || lista.length === 0) {
            if (secao) secao.remove();
            return;
        }
        if (!secao) {
            secao = document.createElement('section');
            secao.id = 'nao-recomendados-section';
            secao.className = 'nao-recomendados-section';
            const main = document.getElementById('destinations-section');
            if (main && main.parentNode) main.parentNode.insertBefore(secao, main.nextSibling);
            else document.body.appendChild(secao);
        }
        const cards = lista.map((d, i) => this.renderCard(d, i + 1, { naoRecomendado: true })).join('');
        secao.innerHTML = `
            <details class="nao-recomendados-details">
                <summary class="nao-recomendados-summary">
                    Outras tarifas encontradas, mas não recomendadas para uma viagem tão curta
                    <span class="nao-recomendados-count">${lista.length}</span>
                </summary>
                <p class="nao-recomendados-aviso">
                    Estes preços existem para estas datas, mas o tempo de deslocamento não cabe bem na janela.
                    Eles não entram na contagem principal.
                </p>
                <div class="destinations-grid">${cards}</div>
            </details>`;
    },

    // O card é um <a target="_blank"> direto pro Google Flights com as datas
    // da janela (link real: imune a bloqueio de popup, funciona com clique do
    // meio). Sem código IATA cai no calendário interno de preços.
    hrefDoDestino(d) {
        const origem = d.origem || this.state.origemAtual;
        if (d.aeroporto && d.data_ida && d.data_volta) {
            return this.buildGoogleFlightsUrl(origem, d.aeroporto, d.data_ida, d.data_volta);
        }
        const params = new URLSearchParams({
            origem,
            destino: d.aeroporto || d.nome,
            nome: d.nome,
        });
        if (d.data_ida) params.set('data_ida', d.data_ida);
        if (d.data_volta) params.set('data_volta', d.data_volta);
        return `/voos-baratos?${params.toString()}`;
    },

    // ============================================================
    // GOOGLE FLIGHTS URL (mesmo encoding tfs/tfu do descobrir-destinos.js:
    // protobuf em base64url, abre direto nos resultados de ida e volta)
    // ============================================================
    _protoVarint(value) {
        const bytes = [];
        let v = value >>> 0;
        while (v > 0x7f) { bytes.push((v & 0x7f) | 0x80); v >>>= 7; }
        bytes.push(v & 0x7f);
        return bytes;
    },
    _protoVarintField(fieldNumber, value) {
        return [...this._protoVarint((fieldNumber << 3) | 0), ...this._protoVarint(value)];
    },
    _protoStringField(fieldNumber, str) {
        const encoded = new TextEncoder().encode(str);
        return [...this._protoVarint((fieldNumber << 3) | 2), ...this._protoVarint(encoded.length), ...encoded];
    },
    _protoMessageField(fieldNumber, messageBytes) {
        return [...this._protoVarint((fieldNumber << 3) | 2), ...this._protoVarint(messageBytes.length), ...messageBytes];
    },
    _toBase64Url(bytes) {
        return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    },
    _buildAirport(iataCode) {
        return [...this._protoVarintField(1, 1), ...this._protoStringField(2, iataCode)];
    },
    _buildFlightLeg(date, originIata, destIata) {
        return [
            ...this._protoStringField(2, date),
            ...this._protoMessageField(13, this._buildAirport(originIata)),
            ...this._protoMessageField(14, this._buildAirport(destIata)),
        ];
    },
    buildGoogleFlightsUrl(originIata, destIata, departDate, returnDate) {
        const tfs = this._toBase64Url([
            ...this._protoVarintField(1, 28),
            ...this._protoVarintField(2, 2),
            ...this._protoMessageField(3, this._buildFlightLeg(departDate, originIata, destIata)),
            ...this._protoMessageField(3, this._buildFlightLeg(returnDate, destIata, originIata)),
            ...this._protoVarintField(14, 1),
        ]);
        const tfu = this._toBase64Url(this._protoMessageField(2, [
            ...this._protoVarintField(1, 1),
            ...this._protoVarintField(2, 0),
            ...this._protoVarintField(3, 0),
        ]));
        const params = new URLSearchParams();
        params.set('tfs', tfs);
        params.set('tfu', tfu);
        params.set('curr', 'BRL');
        params.set('hl', 'pt-BR');
        params.set('gl', 'br');
        return `https://www.google.com/travel/flights/search?${params.toString()}`;
    },

    // Quantos lugares desta janela usam cada aeroporto: a mesma tarifa pode
    // servir vários destinos turísticos distintos.
    lugaresPorAeroporto() {
        const mapa = new Map();
        for (const d of this.destinosAtivos()) {
            const code = String(d.aeroporto || '').toUpperCase();
            if (!code) continue;
            mapa.set(code, (mapa.get(code) || 0) + 1);
        }
        return mapa;
    },

    // ================================================================
    // LINKS SECUNDÁRIOS DO CARD (espelha api/_lib/discovery-shared.js)
    // Só preenchem formulário existente: o Voos Baratos recebe buscar=0
    // e não dispara busca sozinho.
    // ================================================================
    noitesEntre(ida, volta) {
        const iso = /^\d{4}-\d{2}-\d{2}$/;
        if (!iso.test(ida || '') || !iso.test(volta || '')) return null;
        const n = Math.round((Date.parse(volta + 'T12:00:00Z') - Date.parse(ida + 'T12:00:00Z')) / 86400000);
        return n > 0 ? n : null;
    },

    hrefMontarRoteiro(d) {
        const params = new URLSearchParams({ destino: d.nome || '' });
        if (d.pais) params.set('pais', d.pais);
        if (this.noitesEntre(d.data_ida, d.data_volta)) {
            params.set('data_ida', d.data_ida);
            params.set('data_volta', d.data_volta);
        }
        return '/roteiro-viagem?' + params.toString();
    },

    hrefSemanaMaisBarata(d) {
        const params = new URLSearchParams({
            origem: String(d.origem || this.state.origemAtual || '').toUpperCase(),
            destino: String(d.aeroporto || '').toUpperCase(),
            nome: d.nome || '',
        });
        const dias = this.noitesEntre(d.data_ida, d.data_volta) || Number(d.duracao_ideal?.ideal) || null;
        if (dias) params.set('duracao', String(Math.min(30, Math.max(3, dias))));
        if (/^\d{4}-\d{2}-\d{2}$/.test(d.data_ida || '')) params.set('data_ida', d.data_ida);
        params.set('buscar', '0');
        return '/voos-baratos?' + params.toString();
    },

    renderAcoesCard(d) {
        const temRota = /^[A-Za-z]{3}$/.test(String(d.aeroporto || '')) && /^[A-Za-z]{3}$/.test(String(d.origem || this.state.origemAtual || ''));
        const nome = this.esc(d.nome);
        return `<div class="dest-acoes">
                <a class="dest-acao" href="${this.esc(this.hrefMontarRoteiro(d))}" aria-label="Montar roteiro em ${nome}">Montar roteiro</a>
                ${temRota ? `<a class="dest-acao" href="${this.esc(this.hrefSemanaMaisBarata(d))}" aria-label="Ver semana mais barata para ${nome}">Ver semana mais barata</a>` : ''}
            </div>`;
    },

    renderCard(d, posicaoExibida, opts) {
        const options = opts || {};
        const imgSrc = this.safeHref(d.imagem) || '/assets/images/tripinha/avatar-pensando.png';
        const nome = this.esc(d.nome);
        const pais = this.esc(d.pais);
        const aeroporto = String(d.aeroporto || '').toUpperCase();
        const estilosTags = (d.estilos || []).map(e => `<span class="dest-tag">${this.esc(this.capitalize(e))}</span>`).join('');
        const variacaoHtml = d.variacao ? this.renderVariacaoInline(d.variacao) : '';
        const periodo = this.fmtPeriodo(d.data_ida, d.data_volta);
        const noites = this.state.janelaAtiva?.noites;
        const vooTexto = d.duracao_voo_min ? `${Math.floor(d.duracao_voo_min / 60)}h${String(d.duracao_voo_min % 60).padStart(2, '0')} de voo` : '';
        const quedaDestaque = d.variacao?.direcao === 'desceu' && Math.abs(d.variacao.percentual) >= 5
            ? `<span class="dest-badge-drop">↓ ${this.fmtPct(d.variacao.percentual)}%</span>`
            : '';
        // Aviso honesto quando o deslocamento não cabe bem na janela
        const viab = this.viabilidadeDe(d);
        const motivo = this.motivoLegivel(viab);
        const avisoViabilidade = (!viab.recomendavel && motivo)
            ? `<div class="dest-aviso-viabilidade">⚠️ ${this.esc(motivo)}</div>`
            : '';

        // O voo pousa no aeroporto, não no atrativo
        const compartilham = this._mapaAeroportos ? (this._mapaAeroportos.get(aeroporto) || 0) : 0;
        const disclosure = (window.BenetripUI && aeroporto)
            ? window.BenetripUI.aeroportoDisclosureHtml({
                destino: d.nome,
                aeroporto,
                paradas: d.paradas || 0,
                lugaresNoMesmoAeroporto: compartilham,
            })
            : '';

        return `
            <article class="dest-item">
            <a class="dest-card${!viab.recomendavel ? ' dest-card-inviavel' : ''}" href="${this.safeHref(this.hrefDoDestino(d))}" target="_blank" rel="noopener nofollow"${d.origem ? ` data-origem="${this.esc(d.origem)}"` : ''} data-aeroporto="${this.esc(aeroporto)}" data-nome="${nome}" data-duracao="${noites || ''}" data-ida="${this.esc(d.data_ida || '')}" data-volta="${this.esc(d.data_volta || '')}">
                <div class="dest-card-inner">
                    <div class="dest-image-wrapper">
                        <img class="dest-image" src="${imgSrc}" alt="${nome}" loading="lazy"
                             onerror="this.src='/assets/images/tripinha/avatar-pensando.png'">
                        <span class="dest-rank">${posicaoExibida || d.posicao}</span>
                        ${quedaDestaque}
                        ${d.internacional ? '<span class="dest-badge-international">Internacional</span>' : ''}
                        <button class="dest-share-btn" data-share-nome="${nome}" title="Compartilhar ${nome}" aria-label="Compartilhar ${nome}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                        </button>
                    </div>
                    <div class="dest-info">
                        <div class="dest-header">
                            <h3 class="dest-name">${nome}</h3>
                            <p class="dest-country">${pais}${vooTexto ? ` · ${vooTexto}` : ''}</p>
                        </div>
                        ${d.saida ? `<p class="dest-saida">Sai de ${this.esc(d.saida)} (${this.esc(d.origem)})</p>` : ''}
                        ${disclosure}
                        <div class="dest-tags">${estilosTags}</div>
                        ${periodo ? `<div class="dest-dates" title="Ida e volta nas datas da janela selecionada">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                            <span>${this.esc(periodo)}</span>
                        </div>` : ''}
                        ${avisoViabilidade}
                        ${options.naoRecomendado ? '<div class="dest-nao-recomendado-tag">Não recomendada para esta janela</div>' : ''}
                        <div class="dest-footer">
                            <div class="dest-price-block">
                                <span class="dest-price-label">Ida e volta</span>
                                <span class="dest-price">R$ ${this.fmt(d.preco)}</span>
                                ${variacaoHtml}
                            </div>
                            <div class="dest-duration">${noites ? `<strong>${noites}</strong> noite${noites !== 1 ? 's' : ''}` : ''}</div>
                        </div>
                    </div>
                </div>
            </a>
            ${this.renderAcoesCard(d)}
            </article>`;
    },

    renderStats(destinos) {
        const maisBarato = destinos[0];
        const precos = destinos.filter(d => d.preco > 0).map(d => d.preco);
        const media = precos.length > 0 ? Math.round(precos.reduce((a, b) => a + b, 0) / precos.length) : 0;
        const diretos = destinos.filter(d => !d.paradas).length;
        const maiorQueda = destinos
            .filter(d => d.variacao?.direcao === 'desceu' && Math.abs(d.variacao.percentual) >= 3)
            .sort((a, b) => a.variacao.percentual - b.variacao.percentual)[0];
        const quedaRepete = maiorQueda && this.mesmoDestino(maiorQueda, maisBarato);

        const maiorQuedaHtml = quedaRepete
            ? this.renderDestaqueAlternativo(this.destaqueAlternativo(destinos, maisBarato))
            : maiorQueda ? `
            <div class="stat-card stat-card-drop">
                <div class="stat-label">Maior queda</div>
                <div class="stat-value stat-value-drop">↓ ${this.fmtPct(maiorQueda.variacao.percentual)}%</div>
                <div class="stat-detail">${maiorQueda.nome} · agora R$ ${this.fmt(maiorQueda.preco)}</div>
            </div>` : '';

        return `
            <div class="stat-card">
                <div class="stat-label">Mais barato</div>
                <div class="stat-value">R$ ${this.fmt(maisBarato.preco)}</div>
                <div class="stat-detail">${maisBarato.nome}</div>
                ${this.renderVariacao(maisBarato.variacao)}
            </div>${maiorQuedaHtml}
            <div class="stat-card">
                <div class="stat-label">Preço médio</div>
                <div class="stat-value">R$ ${this.fmt(media)}</div>
                <div class="stat-detail">${destinos.length} destinos</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Voos diretos</div>
                <div class="stat-value">${diretos}</div>
                <div class="stat-detail">destinos</div>
            </div>`;
    },

    // O total principal conta SOMENTE as opções recomendáveis para a janela.
    atualizarContagem() {
        const { recomendados, naoRecomendados } = this.separarPorViabilidade(this.state.destinosFiltrados);
        const el = document.getElementById('section-count');
        if (el) {
            const base = `${recomendados.length} destino${recomendados.length !== 1 ? 's' : ''}`;
            el.textContent = naoRecomendados.length > 0
                ? `${base} · ${naoRecomendados.length} fora da janela`
                : base;
        }
    },

    // ============================================================
    // COMPARTILHAMENTO
    // A URL sempre carrega a janela (?janela=) e, em busca ao vivo, a
    // origem (?origem=RAO): quem abre o link cai exatamente na mesma tela.
    // ============================================================
    urlCompartilhavel() {
        const base = this.state.origemManual || !this.state.origemSlug
            ? 'https://benetrip.com.br/escapadas'
            : (this.state.origemSlug === 'sao-paulo'
                ? 'https://benetrip.com.br/escapadas'
                : `https://benetrip.com.br/escapadas/${this.state.origemSlug}`);
        const params = new URLSearchParams();
        if (this.state.janelaAtiva) params.set('janela', this.state.janelaAtiva.id);
        if (this.state.origemManual) params.set('origem', this.state.origemAtual);
        const g = this.state.grupo;
        if (g && g.marcados.join(',') !== (g.marcadosPadrao || []).join(',')) {
            params.set('aeroportos', g.marcados.join(',').toLowerCase());
        }
        const qs = params.toString();
        return qs ? `${base}?${qs}` : base;
    },

    tituloJanela() {
        const j = this.state.janelaAtiva;
        if (!j) return 'Escapadas';
        return j.categoria === 'feriado'
            ? `Escapadas pro ${j.feriado.nome}`
            : `Escapadas de fim de semana (${j.rotuloDatas})`;
    },

    hojeCurto() {
        const agora = new Date();
        const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
        return `${agora.getDate()} ${meses[agora.getMonth()]}`;
    },

    gerarMensagemJanela() {
        const j = this.state.janelaAtiva;
        const destinos = this.state.destinosFiltrados.slice(0, 8);
        if (!j || destinos.length === 0) return null;

        const linhas = destinos.map(d => {
            const flag = d.internacional ? '🌎' : '🇧🇷';
            return `${flag} ${d.nome}: R$ ${this.fmt(d.preco)}${d.paradas === 0 ? ' · direto' : ''}`;
        });

        const cabecalho = j.categoria === 'feriado'
            ? `✈️ *${this.tituloJanela()} saindo de ${this.state.origemNome}!*\n🗓️ ${j.rotuloDatas} · ${j.feriado.emenda}`
            : `✈️ *${this.tituloJanela()} saindo de ${this.state.origemNome}!*\n🗓️ ida e volta · ${j.noites} noite${j.noites > 1 ? 's' : ''}`;

        return `${cabecalho}\n\n${linhas.join('\n')}\n\n💡 Preços de ida e volta encontrados hoje (${this.hojeCurto()}), podem mudar.` +
            `\n\n🐶 Vem ver na Benetrip:\n${this.urlCompartilhavel()}`;
    },

    gerarMensagemDestino(d) {
        const j = this.state.janelaAtiva;
        const periodo = this.fmtPeriodo(d.data_ida, d.data_volta);
        const contexto = j?.categoria === 'feriado' ? ` no ${j.feriado.nome}` : ' no fim de semana';
        return `✈️ Achei ${d.nome} por *R$ ${this.fmt(d.preco)}* ida e volta saindo de ${this.state.origemNome}${contexto}!` +
            `\n🗓️ ${periodo}${j ? ` · ${j.noites} noite${j.noites > 1 ? 's' : ''}` : ''}${d.paradas === 0 ? ' · voo direto' : ''}` +
            `\n\n🐶 Vê os detalhes na Benetrip:\n${this.urlCompartilhavel()}`;
    },

    compartilharJanela() {
        const mensagem = this.gerarMensagemJanela();
        if (mensagem) this.compartilhar(mensagem);
    },

    compartilharDestino(nome) {
        const d = this.destinosAtivos().find(x => x.nome === nome);
        if (d) this.compartilhar(this.gerarMensagemDestino(d));
    },

    compartilhar(mensagem) {
        // Mobile: folha de compartilhamento nativa (um toque, qualquer app)
        if (navigator.share) {
            navigator.share({ text: mensagem }).catch(() => { /* usuário cancelou */ });
            return;
        }
        this.abrirShareModal(mensagem);
    },

    abrirShareModal(mensagem) {
        const overlay = document.createElement('div');
        overlay.className = 'share-overlay';
        overlay.innerHTML = `
            <div class="share-modal">
                <h3>Compartilhar</h3>
                <div class="share-preview">${this.escapeHtml(mensagem)}</div>
                <div class="share-buttons">
                    <button class="share-btn whatsapp" data-platform="whatsapp">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                        WhatsApp
                    </button>
                    <button class="share-btn telegram" data-platform="telegram">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
                        Telegram
                    </button>
                    <button class="share-btn twitter" data-platform="twitter">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                        X / Twitter
                    </button>
                    <button class="share-btn copy" data-platform="copy">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                        Copiar
                    </button>
                </div>
            </div>`;

        document.body.appendChild(overlay);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
        overlay.querySelectorAll('.share-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.executarShare(btn.dataset.platform, mensagem);
                overlay.remove();
            });
        });
    },

    executarShare(platform, mensagem) {
        const url = this.urlCompartilhavel();
        if (platform === 'whatsapp') {
            window.open(`https://wa.me/?text=${encodeURIComponent(mensagem)}`, '_blank');
        } else if (platform === 'telegram') {
            window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(mensagem)}`, '_blank');
        } else if (platform === 'twitter') {
            const destinos = this.state.destinosFiltrados;
            const top = destinos[0];
            const tweet = top
                ? `✈️ ${top.nome} por R$ ${this.fmt(top.preco)} ida e volta saindo de ${this.state.origemNome} (${this.state.janelaAtiva?.rotuloDatas || ''}) 🐶\n\n👉 ${url}`
                : `${this.tituloJanela()} saindo de ${this.state.origemNome} 🐶\n\n👉 ${url}`;
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`, '_blank');
        } else if (platform === 'copy') {
            navigator.clipboard.writeText(mensagem).then(() => this.mostrarToast('Copiado!'));
        }
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML.replace(/\n/g, '<br>');
    },

    mostrarToast(msg) {
        const toast = document.createElement('div');
        toast.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:var(--cor-texto);color:var(--cor-texto-inverso);padding:10px 20px;border-radius:8px;z-index:999;font-size:13px;';
        toast.textContent = msg;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2500);
    },

    // ============================================================
    // UTILITÁRIOS (mesmos formatos da discovery-page)
    // ============================================================
    labelVariacao(v) {
        return v?.referencia === 'ontem' ? 'vs ontem' : 'vs média da semana';
    },

    renderVariacao(v) {
        if (!v) return '';
        if (v.direcao === 'desceu') return `<div class="stat-variation down">↓ ${this.fmtPct(v.percentual)}% ${this.labelVariacao(v)}</div>`;
        if (v.direcao === 'subiu') return `<div class="stat-variation up">↑ ${this.fmtPct(v.percentual)}% ${this.labelVariacao(v)}</div>`;
        return `<div class="stat-variation stable">→ Estável</div>`;
    },

    renderVariacaoInline(v) {
        if (!v) return '';
        if (v.direcao === 'desceu') return `<span class="dest-price-variation down">↓ R$ ${this.fmt(Math.abs(v.diferenca))} ${this.labelVariacao(v)}</span>`;
        if (v.direcao === 'subiu') return `<span class="dest-price-variation up">↑ R$ ${this.fmt(Math.abs(v.diferenca))} ${this.labelVariacao(v)}</span>`;
        return '';
    },

    badgeAtualizacao(dataSnapshot) {
        const dataObj = new Date(dataSnapshot + 'T12:00:00');
        const hoje = new Date();
        hoje.setHours(12, 0, 0, 0);
        const diffDias = Math.round((hoje - dataObj) / (1000 * 60 * 60 * 24));
        if (diffDias === 0) return 'Atualizado hoje';
        if (diffDias === 1) return 'Atualizado ontem';
        return `Há ${diffDias} dias`;
    },

    // Percentual em pt-BR, sem sinal: 37.7 -> "37,7"
    fmtPct(valor) {
        return Math.abs(Number(valor) || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    },

    mesmoDestino(a, b) {
        if (!a || !b) return false;
        return (a.nome || '').toLowerCase() === (b.nome || '').toLowerCase()
            && (a.pais || '').toLowerCase() === (b.pais || '').toLowerCase();
    },

    // Mesma regra de api/_lib/discovery-shared.js (destaqueAlternativo): quando
    // a maior queda é a mesma cidade do menor preço, o segundo quadro mostra a
    // praia mais barata ou, sem praia, o internacional mais barato.
    destaqueAlternativo(destinos, excluir) {
        const resto = (destinos || [])
            .filter(d => d.preco > 0 && !this.mesmoDestino(d, excluir))
            .sort((a, b) => a.preco - b.preco);
        const praia = resto.find(d => (d.estilos || []).includes('praia'));
        if (praia) return { rotulo: 'Praia mais barata', destino: praia };
        const intl = resto.find(d => d.internacional);
        if (intl) return { rotulo: 'Internacional mais barato', destino: intl };
        return null;
    },

    renderDestaqueAlternativo(alt) {
        if (!alt) return '';
        const d = alt.destino;
        const periodo = this.fmtPeriodo(d.data_ida, d.data_volta);
        return `
            <div class="stat-card">
                <div class="stat-label">${this.esc(alt.rotulo)}</div>
                <div class="stat-value">R$ ${this.fmt(d.preco)}</div>
                <div class="stat-detail">${this.esc(d.nome)}${periodo ? ` &middot; ${this.esc(periodo)}` : ''}</div>
            </div>`;
    },

    fmt(valor) {
        if (!valor) return '0';
        return Number(valor).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    },

    fmtDataCurta(iso) {
        if (!iso || typeof iso !== 'string') return '';
        const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
        const [y, m, d] = iso.split('-').map(Number);
        if (!y || !m || !d || m < 1 || m > 12) return '';
        return `${d} ${meses[m - 1]}`;
    },

    fmtPeriodo(dataIda, dataVolta) {
        const ida = this.fmtDataCurta(dataIda);
        if (!ida) return '';
        const volta = this.fmtDataCurta(dataVolta);
        return volta ? `${ida} → ${volta}` : ida;
    },

    capitalize(str) {
        if (!str) return '';
        const map = { romantico: 'Casal', familia: 'Família', aventura: 'Aventura', praia: 'Praia', natureza: 'Natureza', cidade: 'Cidade' };
        return map[str] || str.charAt(0).toUpperCase() + str.slice(1);
    },
};

document.addEventListener('DOMContentLoaded', () => EscapadasPage.init());
