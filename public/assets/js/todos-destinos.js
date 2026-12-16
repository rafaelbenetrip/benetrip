/**
 * BENETRIP - TODOS OS DESTINOS
 * Versão: Filtros Avançados v3.7 - Aeroportos + Hotel info + Scroll fix
 *
 * v3.7: cores dos estilos inline vêm de tokens.css (var(--cor-*)).
 * v3.6: sem emoji em títulos, botões, labels e filtros (fica só na fala da Tripinha).
 *
 * MELHORIAS v3.5:
 * ✅ Filtro de aeroportos de destino (chegada)
 * ✅ Exibição de aeroporto de ida e volta no card
 * ✅ Scroll funcional nos filtros (mobile + desktop)
 * ✅ Mensagem quando não há info de hotel
 * ✅ Formato melhorado do custo com hotel: valor total | noites (hotel R$ X/noite + voo)
 *
 * v3.4: Geo do JSON + Escopo correto
 * v3.3: escopo 'nacional'/'internacional' corrigido
 * v3.2: Cidades Agrupadas (KGMID)
 */

const BenetripTodosDestinos = {
    state: {
        origemSelecionada: null,
        formData: {},
        todosDestinos: [],
        destinosFiltrados: [],
        datasIda: [],
        datasVolta: [],
        fpIda: null,
        fpVolta: null,
        filtros: {
            ordenacao: 'custo_beneficio',
            orcamento: 'todos',
            paradas: 'qualquer',
            duracao: 'qualquer',
            tipoDestino: 'todos',
            comboData: 'melhor',
            companhias: [],
            aeroportosDestino: [],  // v3.5: filtro de aeroportos de chegada
            precoMin: 0,
            precoMax: Infinity,
        },
        companhiasDisponiveis: [],
        aeroportosDestinoDisponiveis: [],  // v3.5: lista de aeroportos de destino
        paisOrigem: '',
        precoMinGlobal: 0,
        precoMaxGlobal: 0,
        filtrosAberto: false,
    },

    config: {
        debug: true,
        maxDatasIda: 3,
        maxDatasVolta: 3,
    },

    log(...args) { if (this.config.debug) console.log('[Benetrip]', ...args); },
    error(...args) { console.error('[Benetrip ERROR]', ...args); },

    init() {
        this.log('🐕 Benetrip v3.5 (Aeroportos + Hotel + Scroll) inicializando...');
        this.setupFormEvents();
        this.setupAutocomplete();
        this.setupCalendars();
        this.setupOptionButtons();
        this.setupCurrencyInput();
        this.log('✅ Inicialização completa');
    },

    // ================================================================
    // CIDADES — busca por aeroporto via módulo compartilhado
    // (benetrip-places.js). Agregadores (SAO, RIO...) viram kgmid via toLegacy().
    // ================================================================
    normalizarTexto(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); },

    async buscarCidades(termo) {
        if (termo.length < 2) return [];
        const { results } = await BenetripPlaces.search(termo);
        return results.map(p => BenetripPlaces.toLegacy(p));
    },

    // ================================================================
    // AUTOCOMPLETE
    // ================================================================
    setupAutocomplete() {
        const input = document.getElementById('origem');
        const results = document.getElementById('origem-results');
        const hidden = document.getElementById('origem-data');
        let timer;
        input.addEventListener('input', (e) => {
            clearTimeout(timer);
            const t = e.target.value.trim();
            if (t.length < 2) { results.innerHTML = ''; results.style.display = 'none'; this.state.origemSelecionada = null; hidden.value = ''; return; }
            timer = setTimeout(async () => {
                const cidades = await this.buscarCidades(t);
                if (this.normalizarTexto(input.value.trim()) !== this.normalizarTexto(t)) return; // resposta atrasada
                if (!cidades.length) { results.innerHTML = '<div style="padding:12px;color:var(--cor-texto-secundario);">Nenhuma cidade encontrada</div>'; results.style.display = 'block'; return; }
                
                results.innerHTML = cidades.map(c => {
                    const cityClass = c.isCityCode ? 'autocomplete-item autocomplete-city-group' : 'autocomplete-item';
                    const cityIcon = c.isCityCode ? '🏙️' : '';
                    return `
                    <div class="${cityClass}" data-city='${JSON.stringify(c).replace(/'/g, "&#39;")}'>
                        <div class="item-code">${cityIcon}${c.displayCode}</div>
                        <div class="item-details">
                            <div class="item-name">${c.name}${c.state ? ', ' + c.state : ''}${c.airport ? ' · ' + c.airport : ''}</div>
                            <div class="item-country">${c.country}</div>
                        </div>
                    </div>`;
                }).join('');
                
                results.style.display = 'block';
                results.querySelectorAll('.autocomplete-item').forEach(item => {
                    item.addEventListener('click', () => this.selecionarOrigem(JSON.parse(item.dataset.city)));
                });
            }, 300);
        });
        document.addEventListener('click', (e) => { if (!input.contains(e.target) && !results.contains(e.target)) results.style.display = 'none'; });
    },

    selecionarOrigem(c) {
        const input = document.getElementById('origem');
        const results = document.getElementById('origem-results');
        this.state.origemSelecionada = c;
        
        const codeDisplay = c.displayCode || c.code;
        input.value = c.airport ? `${c.name} · ${c.airport} (${codeDisplay})` : `${c.name} (${codeDisplay})`;
        
        document.getElementById('origem-data').value = JSON.stringify(c);
        results.style.display = 'none';
        this.state.paisOrigem = (c.country || '').toLowerCase();
        this.log('📍 Origem:', c.name, `| code: ${c.code} | geo: ${c.continente || '?'} / ${c.kgmid_pais || '?'}`);
    },

    // ================================================================
    // CALENDÁRIOS UNIFICADOS
    // ================================================================
    setupCalendars() {
        const inpI = document.getElementById('datas-ida-flex');
        const inpV = document.getElementById('datas-volta-flex');
        const amanha = new Date(); amanha.setDate(amanha.getDate() + 1);

        this.state.fpIda = flatpickr(inpI, {
            mode: 'multiple', minDate: amanha, dateFormat: 'Y-m-d', locale: 'pt', conjunction: ', ',
            onChange: (sel) => {
                if (sel.length > this.config.maxDatasIda) { sel.splice(this.config.maxDatasIda); this.state.fpIda.setDate(sel); }
                this.state.datasIda = sel.map(d => this.formatarDataISO(d)).sort();
                this.renderDateChips('selected-idas', this.state.datasIda, 'ida');
                this.atualizarCombinacoes();
                if (sel.length > 0) { const mv = new Date(Math.min(...sel)); mv.setDate(mv.getDate() + 1); this.state.fpVolta.set('minDate', mv); }
                inpI.value = sel.length > 0 ? sel.map(d => this.formatarDataBR(d)).join(', ') : '';
            }
        });

        this.state.fpVolta = flatpickr(inpV, {
            mode: 'multiple', minDate: amanha, dateFormat: 'Y-m-d', locale: 'pt', conjunction: ', ',
            onChange: (sel) => {
                if (sel.length > this.config.maxDatasVolta) { sel.splice(this.config.maxDatasVolta); this.state.fpVolta.setDate(sel); }
                this.state.datasVolta = sel.map(d => this.formatarDataISO(d)).sort();
                this.renderDateChips('selected-voltas', this.state.datasVolta, 'volta');
                this.atualizarCombinacoes();
                inpV.value = sel.length > 0 ? sel.map(d => this.formatarDataBR(d)).join(', ') : '';
            }
        });
    },

    renderDateChips(id, datas, tipo) {
        const el = document.getElementById(id); if (!el) return;
        el.innerHTML = datas.map((d, i) => {
            const br = new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
            return `<span class="date-chip">${tipo === 'ida' ? '🛫' : '🛬'} ${br} <span class="remove-date" onclick="BenetripTodosDestinos.removerData('${tipo}',${i})">✕</span></span>`;
        }).join('');
    },

    removerData(tipo, idx) {
        const arr = tipo === 'ida' ? this.state.datasIda : this.state.datasVolta;
        arr.splice(idx, 1);
        const fp = tipo === 'ida' ? this.state.fpIda : this.state.fpVolta;
        const inputId = tipo === 'ida' ? 'datas-ida-flex' : 'datas-volta-flex';
        const dates = arr.map(d => new Date(d + 'T12:00:00'));
        fp.setDate(dates);
        this.renderDateChips(tipo === 'ida' ? 'selected-idas' : 'selected-voltas', arr, tipo);
        document.getElementById(inputId).value = dates.length > 0 ? dates.map(d => this.formatarDataBR(d)).join(', ') : '';
        this.atualizarCombinacoes();
    },

    atualizarCombinacoes() {
        const info = document.getElementById('combinacoes-info');
        const texto = document.getElementById('combinacoes-texto');
        const combos = this.gerarCombinacoes();
        if (this.state.datasIda.length > 0 && this.state.datasVolta.length > 0 && combos.length > 1) {
            info.style.display = 'flex';
            texto.textContent = `${combos.length} combinações serão pesquisadas`;
        } else {
            info.style.display = 'none';
        }
    },

    gerarCombinacoes() {
        const c = [];
        for (const ida of this.state.datasIda)
            for (const volta of this.state.datasVolta)
                if (volta > ida) c.push({ dataIda: ida, dataVolta: volta });
        return c;
    },

    setupOptionButtons() {
        document.querySelectorAll('.button-group-vertical, .button-group-horizontal').forEach(group => {
            const field = group.dataset.field;
            if (!field) return;
            const hidden = document.getElementById(field); if (!hidden) return;
            group.querySelectorAll('.btn-option').forEach(btn => {
                btn.addEventListener('click', () => {
                    group.querySelectorAll('.btn-option').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active'); hidden.value = btn.dataset.value;
                    if (field === 'moeda') this.atualizarSimboloMoeda(btn.dataset.value);
                });
            });
        });
    },

    atualizarSimboloMoeda(m) { const el = document.querySelector('.currency-symbol'); if (el) el.textContent = { BRL: 'R$', USD: '$', EUR: '€' }[m] || 'R$'; },

    setupCurrencyInput() {
        const inp = document.getElementById('orcamento');
        if (inp) inp.addEventListener('input', (e) => { let v = e.target.value.replace(/\D/g, ''); e.target.value = v ? parseInt(v).toLocaleString('pt-BR') : ''; });
    },

    setupFormEvents() {
        document.getElementById('busca-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!this.validarFormulario()) return;
            this.coletarDadosFormulario();
            await this.buscarTodosDestinos();
        });
    },

    validarFormulario() {
        if (!this.state.origemSelecionada) { alert('Selecione uma cidade de origem'); return false; }
        if (!this.state.datasIda.length) { alert('Selecione ao menos uma data de ida'); return false; }
        if (!this.state.datasVolta.length) { alert('Selecione ao menos uma data de volta'); return false; }
        if (!this.gerarCombinacoes().length) { alert('As datas de volta devem ser posteriores às de ida'); return false; }
        if (!document.getElementById('moeda').value) { alert('Escolha a moeda'); return false; }
        const o = document.getElementById('orcamento').value;
        if (!o || parseFloat(o.replace(/\./g, '')) <= 0) { alert('Informe o orçamento'); return false; }
        return true;
    },

    coletarDadosFormulario() {
        const moeda = document.getElementById('moeda').value;
        const escopo = document.getElementById('escopo').value || 'todos';
        const combos = this.gerarCombinacoes();

        this.state.formData = {
            origem: this.state.origemSelecionada,
            dataIda: combos[0]?.dataIda,
            dataVolta: combos[combos.length - 1]?.dataVolta,
            combinacoes: combos,
            moeda,
            escopo,
            orcamento: parseFloat(document.getElementById('orcamento').value.replace(/\./g, ''))
        };
        this.state.paisOrigem = (this.state.origemSelecionada.country || '').toLowerCase();
    },

    // ================================================================
    // Montar origemGeo a partir dos dados do JSON
    // ================================================================
    _buildOrigemGeo() {
        const o = this.state.formData.origem;
        if (!o) return undefined;
        if (o.kgmid_pais || o.continente || o.countryCode) {
            return {
                codigo_pais: o.countryCode || '',
                pais: o.country || '',
                kgmid_pais: o.kgmid_pais || '',
                continente: o.continente || '',
                kgmid_continente: o.kgmid_continente || '',
            };
        }
        return undefined;
    },

    _mapearEscopoParaAPI(escopo) {
        switch (escopo) {
            case 'nacional':       return 'nacional';
            case 'internacional':  return 'internacional';
            default:               return undefined;
        }
    },

    // ================================================================
    // v3.5: Obter label legível do aeroporto de origem
    // ================================================================
    _getOrigemAeroportoLabel() {
        const origem = this.state.formData.origem;
        if (!origem) return '';
        if (origem.isCityCode && origem.aeroportosIncluidos) {
            return origem.aeroportosIncluidos.join(', ');
        }
        // Se não é kgmid e é IATA simples
        if (/^[A-Z]{3}$/i.test(origem.code)) {
            return origem.code;
        }
        return origem.displayCode || origem.code;
    },

    // ================================================================
    // BUSCA DE DESTINOS
    // ================================================================
    async buscarTodosDestinos() {
        try {
            this.mostrarLoading();
            const { origem, combinacoes, moeda, escopo } = this.state.formData;
            const totalCombos = combinacoes.length;
            const isFlexivel = totalCombos > 1;

            document.getElementById('loading-title').textContent = isFlexivel
                ? `🐕 Tripinha compara ${totalCombos} combinações...` : '🐕 Tripinha vasculha o mundo...';
            document.getElementById('loading-combinacao').style.display = isFlexivel ? 'block' : 'none';
            this.atualizarProgresso(10, '🌍 Preparando buscas...');

            const escopoDestino = this._mapearEscopoParaAPI(escopo);
            const origemGeo = this._buildOrigemGeo();
            this.log(`🌎 Escopo: '${escopo}' → API: '${escopoDestino || 'todos'}' | Geo: ${origemGeo ? origemGeo.pais : 'não enviado'}`);

            const allResults = new Map();
            const batchSize = 3;
            let completed = 0;

            for (let i = 0; i < totalCombos; i += batchSize) {
                const batch = combinacoes.slice(i, i + batchSize);
                const promises = batch.map(combo => {
                    const label = `${this.formatarDataCurta(combo.dataIda)} → ${this.formatarDataCurta(combo.dataVolta)}`;
                    if (isFlexivel) document.getElementById('loading-combinacao').textContent = `Pesquisando: ${label}`;
                    
                    const requestBody = {
                        origem: origem.code,
                        dataIda: combo.dataIda,
                        dataVolta: combo.dataVolta,
                        moeda,
                    };
                    if (escopoDestino) requestBody.escopoDestino = escopoDestino;
                    if (origemGeo) requestBody.origemGeo = origemGeo;
                    
                    return fetch('/api/search-destinations', {
                        method: 'POST', headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(requestBody)
                    }).then(async r => {
                        if (!r.ok) { const e = await r.json().catch(() => ({})); return { combo, destinations: [], error: e.message }; }
                        const d = await r.json(); return { combo, destinations: d.destinations || [], error: null };
                    }).catch(e => ({ combo, destinations: [], error: e.message }));
                });

                const batchR = await Promise.all(promises);
                for (const result of batchR) {
                    if (!result.destinations?.length) continue;
                    for (const dest of result.destinations) {
                        if (!dest.name || !dest.flight?.price || dest.flight.price <= 0) continue;
                        const key = `${dest.name.toLowerCase()}_${(dest.country || '').toLowerCase()}`;
                        const existing = allResults.get(key);
                        const noites = this.calcularNoites(result.combo.dataIda, result.combo.dataVolta);
                        // Cada opção carrega a combinação de datas à qual o preço
                        // pertence — preço e datas nunca vêm de buscas diferentes
                        const opcao = {
                            combo: result.combo, price: dest.flight.price, noites,
                            flight: { ...dest.flight },
                            outbound_date: dest.outbound_date || result.combo.dataIda,
                            return_date: dest.return_date || result.combo.dataVolta,
                        };
                        if (!existing || dest.flight.price < existing.flight.price) {
                            allResults.set(key, {
                                ...dest, _melhorCombo: result.combo, _melhorNoites: noites,
                                _melhorOpcao: opcao,
                                _totalCombos: existing ? existing._totalCombos + 1 : 1,
                                _todasOpcoes: existing ? [...existing._todasOpcoes, opcao] : [opcao],
                            });
                        } else { existing._totalCombos++; existing._todasOpcoes.push(opcao); }
                    }
                }
                completed += batch.length;
                this.atualizarProgresso(20 + Math.floor((completed / totalCombos) * 60), `💰 ${completed}/${totalCombos} pesquisadas...`);
            }

            this.atualizarProgresso(85, '✈️ Organizando resultados...');
            const sorted = Array.from(allResults.values()).sort((a, b) => a.flight.price - b.flight.price);
            if (!sorted.length) throw new Error('Nenhum destino encontrado');

            this.state.todosDestinos = sorted;

            if (typeof BenetripAutoSave !== 'undefined') {
                BenetripAutoSave.salvarBuscaTodosDestinos(this.state.formData, sorted);
            }

            this.prepararDadosFiltros(sorted);
            this.resetFiltros();

            if (escopo === 'nacional') this.state.filtros.tipoDestino = 'nacional';
            if (escopo === 'internacional') this.state.filtros.tipoDestino = 'internacional';
            
            this.aplicarFiltrosEMostrar();

            this.atualizarProgresso(100, '🎉 Pronto!');
            await this.delay(300);
            document.getElementById('loading-container').style.display = 'none';
            document.getElementById('resultados-container').style.display = 'block';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (e) {
            this.error('Erro:', e); alert(`Erro: ${e.message}`); this.esconderLoading();
        }
    },

    // ================================================================
    // v3.5: prepararDadosFiltros inclui aeroportos de destino
    // ================================================================
    prepararDadosFiltros(destinos) {
        // Companhias aéreas
        const comp = new Set();
        destinos.forEach(d => { if (d.flight.airline_name) comp.add(d.flight.airline_name); });
        this.state.companhiasDisponiveis = [...comp].sort();

        // Quantos lugares compartilham cada aeroporto — usado para avisar que
        // o voo pousa no aeroporto, não no atrativo
        const porAeroporto = new Map();
        destinos.forEach(d => {
            const code = (d.flight?.airport_code || d.primary_airport || '').toUpperCase();
            if (!code) return;
            porAeroporto.set(code, (porAeroporto.get(code) || 0) + 1);
        });
        this.state.lugaresPorAeroporto = porAeroporto;

        // v3.5: Aeroportos de destino
        const aerosDest = new Set();
        destinos.forEach(d => {
            const code = d.flight?.airport_code || d.primary_airport || '';
            if (code && /^[A-Z]{3}$/i.test(code)) aerosDest.add(code.toUpperCase());
        });
        this.state.aeroportosDestinoDisponiveis = [...aerosDest].sort();
        this.log(`✈️ ${this.state.aeroportosDestinoDisponiveis.length} aeroportos de destino encontrados`);

        // Faixa de preço
        const precos = destinos.map(d => d.flight.price).filter(p => p > 0);
        this.state.precoMinGlobal = Math.min(...precos);
        this.state.precoMaxGlobal = Math.max(...precos);
    },

    resetFiltros() {
        this.state.filtros = {
            ordenacao: 'custo_beneficio', orcamento: 'todos', paradas: 'qualquer',
            duracao: 'qualquer', tipoDestino: 'todos', comboData: 'melhor',
            companhias: [],
            aeroportosDestino: [],  // v3.5
            precoMin: this.state.precoMinGlobal, precoMax: this.state.precoMaxGlobal,
        };
    },

    // ================================================================
    // v3.5: aplicarFiltrosEMostrar com filtro de aeroportos
    // ================================================================
    aplicarFiltrosEMostrar() {
        const f = this.state.filtros;
        const { orcamento, combinacoes } = this.state.formData;
        const isFlexivel = combinacoes.length > 1;
        let destinos = [...this.state.todosDestinos];

        if (isFlexivel && f.comboData !== 'melhor') {
            const combo = combinacoes[parseInt(f.comboData)];
            if (combo) {
                destinos = destinos.filter(d => {
                    const op = (d._todasOpcoes || []).find(o => o.combo.dataIda === combo.dataIda && o.combo.dataVolta === combo.dataVolta);
                    if (op) { d._comboAtual = op; return true; }
                    return false;
                });
            }
        } else { destinos.forEach(d => d._comboAtual = null); }

        const getPreco = d => d._comboAtual ? d._comboAtual.price : d.flight.price;
        const getDur = d => d._comboAtual ? (d._comboAtual.flight?.flight_duration_minutes || d.flight.flight_duration_minutes || 0) : (d.flight.flight_duration_minutes || 0);
        const getStops = d => d._comboAtual ? (d._comboAtual.flight?.stops ?? d.flight.stops ?? 0) : (d.flight.stops || 0);
        const getDestAirport = d => (d.flight?.airport_code || d.primary_airport || '').toUpperCase();

        if (f.orcamento === 'dentro') destinos = destinos.filter(d => getPreco(d) <= orcamento);
        else if (f.orcamento === 'fora') destinos = destinos.filter(d => getPreco(d) > orcamento);

        if (f.paradas === 'direto') destinos = destinos.filter(d => getStops(d) === 0);
        else if (f.paradas === 'max1') destinos = destinos.filter(d => getStops(d) <= 1);

        if (f.duracao !== 'qualquer') {
            destinos = destinos.filter(d => {
                const m = getDur(d); if (m <= 0) return false;
                if (f.duracao === 'curto') return m <= 180;
                if (f.duracao === 'medio') return m > 180 && m <= 360;
                if (f.duracao === 'longo') return m > 360 && m <= 600;
                if (f.duracao === 'muitolongo') return m > 600;
                return true;
            });
        }

        if (f.tipoDestino !== 'todos' && this.state.paisOrigem) {
            destinos = destinos.filter(d => {
                const isNac = (d.country || '').toLowerCase() === this.state.paisOrigem;
                return f.tipoDestino === 'nacional' ? isNac : !isNac;
            });
        }

        if (f.companhias.length > 0) destinos = destinos.filter(d => f.companhias.includes(d.flight.airline_name || ''));

        // v3.5: Filtro de aeroportos de destino
        if (f.aeroportosDestino.length > 0) {
            destinos = destinos.filter(d => f.aeroportosDestino.includes(getDestAirport(d)));
        }

        destinos = destinos.filter(d => { const p = getPreco(d); return p >= f.precoMin && p <= f.precoMax; });

        destinos.sort((a, b) => {
            switch (f.ordenacao) {
                // Melhor custo-benefício: preço, duração, escalas e
                // deslocamento adicional conhecido na mesma conta, para uma
                // viagem 10h mais longa não vencer por uma economia irrelevante.
                case 'custo_beneficio': return this._scoreCustoBeneficio(b, destinos) - this._scoreCustoBeneficio(a, destinos);
                case 'preco_asc': return getPreco(a) - getPreco(b);
                case 'preco_desc': return getPreco(b) - getPreco(a);
                case 'duracao_asc': return getDur(a) - getDur(b);
                case 'paradas_asc': return getStops(a) - getStops(b);
                case 'custo_total': {
                    const nA = a._comboAtual?.noites || a._melhorNoites || 1, nB = b._comboAtual?.noites || b._melhorNoites || 1;
                    return (getPreco(a) + (a.avg_cost_per_night || 0) * nA) - (getPreco(b) + (b.avg_cost_per_night || 0) * nB);
                }
                default: return this._scoreCustoBeneficio(b, destinos) - this._scoreCustoBeneficio(a, destinos);
            }
        });

        this.state.destinosFiltrados = destinos;
        this.renderResultados();
    },

    // ================================================================
    // MELHOR CUSTO-BENEFÍCIO
    //
    // Combina preço, duração de voo, escalas e deslocamento terrestre
    // conhecido, todos normalizados dentro do próprio conjunto de resultados.
    // Assim uma viagem dez horas mais longa não vence por uma economia
    // irrelevante, e o critério funciona para qualquer destino do mundo (não
    // depende de tabela por lugar).
    //
    // Pesos documentados: preço 55%, duração 25%, escalas 15%,
    // deslocamento adicional conhecido 5%.
    // ================================================================
    PESOS_CUSTO_BENEFICIO: { preco: 0.55, duracao: 0.25, paradas: 0.15, deslocamento: 0.05 },

    _scoreCustoBeneficio(destino, universo) {
        // Faixas do conjunto atual, calculadas uma vez por ordenação
        if (!this._faixasCB || this._faixasCBFonte !== universo) {
            const precos = universo.map(d => d.flight?.price || 0).filter(p => p > 0);
            const duracoes = universo.map(d => d.flight?.flight_duration_minutes || 0).filter(v => v > 0);
            this._faixasCB = {
                precoMin: precos.length ? Math.min(...precos) : 0,
                precoMax: precos.length ? Math.max(...precos) : 0,
                durMin: duracoes.length ? Math.min(...duracoes) : 0,
                durMax: duracoes.length ? Math.max(...duracoes) : 0,
            };
            this._faixasCBFonte = universo;
        }
        const F = this._faixasCB;
        const P = this.PESOS_CUSTO_BENEFICIO;

        const norm = (v, min, max) => (max > min ? 1 - (v - min) / (max - min) : 1);

        const preco = destino.flight?.price || 0;
        const dur = destino.flight?.flight_duration_minutes || 0;
        const paradas = destino.flight?.stops ?? null;

        const notaPreco = preco > 0 ? norm(preco, F.precoMin, F.precoMax) : 0;
        // Duração desconhecida não ganha nota cheia: fica no meio da faixa,
        // para dado ausente não virar vantagem.
        const notaDuracao = dur > 0 ? norm(dur, F.durMin, F.durMax) : 0.5;
        const notaParadas = paradas === null ? 0.5 : paradas === 0 ? 1 : paradas === 1 ? 0.6 : 0.15;
        // Deslocamento terrestre só entra quando foi medido externamente
        const desl = destino.deslocamento?.duracaoMin || 0;
        const notaDeslocamento = desl > 0 ? Math.max(0, 1 - desl / 240) : 1;

        return (
            notaPreco * P.preco +
            notaDuracao * P.duracao +
            notaParadas * P.paradas +
            notaDeslocamento * P.deslocamento
        );
    },

    esc(t) {
        if (window.BenetripSafe) return window.BenetripSafe.escapeHtml(t);
        return String(t === null || t === undefined ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    // Volume controlado por vez, com carregamento progressivo
    LOTE_INICIAL: 40,
    LOTE_INCREMENTO: 40,

    _atualizarBotaoCarregarMais() {
        const wrap = document.getElementById('carregar-mais-wrap');
        if (!wrap) return;
        const total = this.state.destinosFiltrados.length;
        const exibidos = this.state.exibidos || 0;
        if (exibidos >= total) {
            wrap.innerHTML = total > this.LOTE_INICIAL
                ? `<p class="carregar-mais-fim">Todos os ${total} resultados desta busca já estão na tela.</p>`
                : '';
            return;
        }
        const restantes = total - exibidos;
        const proximo = Math.min(this.LOTE_INCREMENTO, restantes);
        wrap.innerHTML = `<button class="btn-carregar-mais" onclick="BenetripTodosDestinos.carregarMais()">
            Ver mais ${proximo} destino${proximo > 1 ? 's' : ''} <span class="carregar-mais-restantes">(${restantes} restantes)</span>
        </button>`;
    },

    carregarMais() {
        const lista = document.getElementById('destinos-lista');
        if (!lista) return;
        const { orcamento, combinacoes } = this.state.formData;
        const isFlexivel = combinacoes.length > 1;
        const destinos = this.state.destinosFiltrados;
        const inicio = this.state.exibidos || 0;
        const fim = Math.min(inicio + this.LOTE_INCREMENTO, destinos.length);

        lista.insertAdjacentHTML('beforeend',
            destinos.slice(inicio, fim).map(d => this._cardHtml(d, orcamento, isFlexivel)).join(''));
        this.state.exibidos = fim;
        this._atualizarBotaoCarregarMais();
    },

    renderResultados() {
        const container = document.getElementById('resultados-container');
        const destinos = this.state.destinosFiltrados;
        const { origem, moeda, orcamento, combinacoes, escopo } = this.state.formData;
        const isFlexivel = combinacoes.length > 1;
        const todos = this.state.todosDestinos;

        if (!todos.length) { this.mostrarSemResultados(); return; }

        const codeDisplay = origem.displayCode || origem.code;
        const origemDisplay = origem.airport ? `${origem.name} · ${origem.airport} (${codeDisplay})` : `${origem.name} (${codeDisplay})`;

        let periodoHtml = '';
        if (isFlexivel) {
            const idas = [...new Set(combinacoes.map(c => c.dataIda))].sort();
            const voltas = [...new Set(combinacoes.map(c => c.dataVolta))].sort();
            periodoHtml = `
                <div class="stat-item"><span class="stat-label">Idas</span><span class="stat-value">🛫 ${idas.map(d => this.formatarDataCurta(d)).join(' · ')}</span></div>
                <div class="stat-item"><span class="stat-label">Voltas</span><span class="stat-value">🛬 ${voltas.map(d => this.formatarDataCurta(d)).join(' · ')}</span></div>
                <div class="stat-item"><span class="stat-label">Combinações</span><span class="stat-value blue">🔀 ${combinacoes.length}</span></div>`;
        } else {
            const n = this.calcularNoites(this.state.formData.dataIda, this.state.formData.dataVolta);
            periodoHtml = `<div class="stat-item"><span class="stat-label">Período</span><span class="stat-value">📅 ${this.formatarDataCurta(this.state.formData.dataIda)} → ${this.formatarDataCompletaBR(this.state.formData.dataVolta)} (${n}n)</span></div>`;
        }

        // v3.5: Mostrar aeroportos de ida no resumo
        const aeroportoIdaLabel = this._getOrigemAeroportoLabel();

        const dentroCount = todos.filter(d => d.flight.price <= orcamento).length;
        // Lugares != rotas aéreas: vários destinos podem usar o mesmo
        // aeroporto (e a mesma tarifa). Contamos os dois separadamente.
        const aeroportosUnicos = new Set(
            todos.map(d => (d.flight?.airport_code || d.primary_airport || '').toUpperCase()).filter(Boolean)
        );
        const tripinhaMsg = this._tripinhaMsg(todos, orcamento, moeda, isFlexivel, combinacoes.length, escopo);
        const filtrosHtml = this._filtrosPainelHtml(isFlexivel);
        const escopoEmoji = escopo === 'nacional' ? '🏠' : escopo === 'internacional' ? '✈️' : '🌍';
        const escopoTitulo = escopo === 'nacional' ? 'Destinos Nacionais' : escopo === 'internacional' ? 'Destinos Internacionais' : 'Todos os Destinos';

        container.innerHTML = `
            <button class="btn-voltar-topo" onclick="BenetripTodosDestinos.voltarAoFormulario()">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg> Nova busca
            </button>
            <div class="resultados-header">
                <h1>${escopoEmoji} ${escopoTitulo}</h1>
                <p class="resultados-subtitulo">Veja os destinos encontrados para suas datas.</p>
                <div class="resultados-stats">
                    <div class="stat-item"><span class="stat-label">De</span><span class="stat-value">📍 ${origemDisplay}</span></div>
                    <div class="stat-item"><span class="stat-label">Aeroportos de ida</span><span class="stat-value">🛫 ${aeroportoIdaLabel}</span></div>
                    ${periodoHtml}
                    <div class="stat-item"><span class="stat-label">Lugares</span><span class="stat-value orange">${todos.length}</span></div>
                    <div class="stat-item"><span class="stat-label">Aeroportos</span><span class="stat-value">${aeroportosUnicos.size}</span></div>
                    <div class="stat-item"><span class="stat-label">No orçamento</span><span class="stat-value green">${dentroCount}</span></div>
                </div>
                <p class="contagem-explicacao">${todos.length} lugares para conhecer, por meio de ${aeroportosUnicos.size} aeroporto${aeroportosUnicos.size !== 1 ? 's' : ''}, em ${combinacoes.length} combinação${combinacoes.length !== 1 ? 'ões' : ''} de datas pesquisada${combinacoes.length !== 1 ? 's' : ''}. Lugares que dividem o mesmo aeroporto costumam ter a mesma tarifa e podem exigir deslocamento terrestre.</p>
                <p class="cobertura-aviso">Escopo consultado: ${this.esc(escopoTitulo.toLowerCase())}. A cobertura depende das rotas retornadas pelos parceiros, então este não é necessariamente o conjunto completo de destinos possíveis. Atualizado às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.</p>
            </div>
            <div class="tripinha-message">
                <img src="assets/images/tripinha/avatar-pensando.png" alt="Tripinha" class="tripinha-message-avatar" onerror="this.style.display='none'">
                <div class="tripinha-message-content"><h3>Fala da Tripinha:</h3><p>${tripinhaMsg}</p></div>
            </div>
            <button class="btn-toggle-filtros" id="btn-toggle-filtros" onclick="BenetripTodosDestinos.toggleFiltros()">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/></svg>
                <span>Filtros e Ordenação</span>
                <span class="filtro-count" id="filtro-count" style="display:none">0</span>
            </button>
            <div class="filtros-painel ${this.state.filtrosAberto ? 'aberto' : ''}" id="filtros-painel">${filtrosHtml}</div>
            <div class="filtros-overlay" id="filtros-overlay" onclick="BenetripTodosDestinos.toggleFiltros()"></div>
            <div class="resultados-count" id="resultados-count">
                ${destinos.length === todos.length
                    ? `<span>Mostrando <strong>${todos.length}</strong> destinos</span>`
                    : `<span>Mostrando <strong>${destinos.length}</strong> de ${todos.length}</span> <button class="btn-limpar-inline" onclick="BenetripTodosDestinos.limparFiltros()">Limpar filtros</button>`}
            </div>
            <div class="destinos-lista" id="destinos-lista" aria-live="polite">
                ${destinos.length > 0
                    ? destinos.slice(0, this.LOTE_INICIAL).map(d => this._cardHtml(d, orcamento, isFlexivel)).join('')
                    : '<div class="sem-resultados-filtro"><p>😕 Nenhum destino com esses filtros.</p><button class="btn-limpar-filtros-mini" onclick="BenetripTodosDestinos.limparFiltros()">Limpar filtros</button></div>'}
            </div>
            <div class="carregar-mais-wrap" id="carregar-mais-wrap"></div>`;

        // Renderizar centenas de cards de uma vez trava o celular: mostramos
        // um lote e o resto entra sob demanda.
        this.state.exibidos = Math.min(this.LOTE_INICIAL, destinos.length);
        this._atualizarBotaoCarregarMais();

        this._atualizarBadgeFiltros();
    },

    // ================================================================
    // v3.5: Painel de filtros com aeroportos de destino + scroll fix
    // ================================================================
    _filtrosPainelHtml(isFlexivel) {
        const f = this.state.filtros;
        const simbolo = this.getSimbolo(this.state.formData.moeda);
        const chip = (label, chave, valor) =>
            `<button class="chip ${f[chave] === valor ? 'active' : ''}" onclick="BenetripTodosDestinos.setFiltro('${chave}','${valor}')">${label}</button>`;

        let comboHtml = '';
        if (isFlexivel) {
            comboHtml = `<div class="filtro-grupo"><div class="filtro-titulo">Combinação de Datas</div><div class="filtro-chips">
                <button class="chip ${f.comboData === 'melhor' ? 'active' : ''}" onclick="BenetripTodosDestinos.setFiltro('comboData','melhor')">Melhor preço</button>
                ${this.state.formData.combinacoes.map((c, i) => {
                    const lbl = `${this.formatarDataCurta(c.dataIda)} → ${this.formatarDataCurta(c.dataVolta)}`;
                    const n = this.calcularNoites(c.dataIda, c.dataVolta);
                    return `<button class="chip ${f.comboData === String(i) ? 'active' : ''}" onclick="BenetripTodosDestinos.setFiltro('comboData','${i}')">${lbl} <span class="chip-sub">${n}n</span></button>`;
                }).join('')}
            </div></div>`;
        }

        let compHtml = '';
        if (this.state.companhiasDisponiveis.length > 1) {
            compHtml = `<div class="filtro-grupo"><div class="filtro-titulo">Companhia Aérea</div><div class="filtro-chips filtro-chips-scroll">
                <button class="chip ${f.companhias.length === 0 ? 'active' : ''}" onclick="BenetripTodosDestinos.setFiltro('companhias',[])">Todas</button>
                ${this.state.companhiasDisponiveis.map(c =>
                    `<button class="chip ${f.companhias.includes(c) ? 'active' : ''}" onclick="BenetripTodosDestinos.toggleCompanhia('${c.replace(/'/g, "\\'")}')">${c}</button>`
                ).join('')}
            </div></div>`;
        }

        // v3.5: Filtro de aeroportos de destino (chegada)
        let aeroDestinoHtml = '';
        if (this.state.aeroportosDestinoDisponiveis.length > 1) {
            aeroDestinoHtml = `<div class="filtro-grupo"><div class="filtro-titulo">Aeroporto de Chegada</div><div class="filtro-chips filtro-chips-scroll">
                <button class="chip ${f.aeroportosDestino.length === 0 ? 'active' : ''}" onclick="BenetripTodosDestinos.setFiltro('aeroportosDestino',[])">Todos</button>
                ${this.state.aeroportosDestinoDisponiveis.map(a =>
                    `<button class="chip ${f.aeroportosDestino.includes(a) ? 'active' : ''}" onclick="BenetripTodosDestinos.toggleAeroportoDestino('${a}')">${a}</button>`
                ).join('')}
            </div></div>`;
        }

        return `
            <div class="filtros-header-mobile"><h3>Filtros e Ordenação</h3><button class="btn-fechar-filtros" onclick="BenetripTodosDestinos.toggleFiltros()">✕</button></div>
            <div class="filtros-scroll-area">
                <div class="filtro-grupo"><div class="filtro-titulo">Ordenar por</div><div class="filtro-chips">
                    ${chip('Melhor custo-benefício', 'ordenacao', 'custo_beneficio')} ${chip('Menor preço', 'ordenacao', 'preco_asc')} ${chip('Maior preço', 'ordenacao', 'preco_desc')}
                    ${chip('Menor duração', 'ordenacao', 'duracao_asc')} ${chip('Menos paradas', 'ordenacao', 'paradas_asc')}
                    ${chip('Custo total', 'ordenacao', 'custo_total')}
                </div></div>
                ${comboHtml}
                <div class="filtro-grupo"><div class="filtro-titulo">Orçamento</div><div class="filtro-chips">
                    ${chip('Todos', 'orcamento', 'todos')} ${chip('Dentro', 'orcamento', 'dentro')} ${chip('Acima', 'orcamento', 'fora')}
                </div></div>
                <div class="filtro-grupo"><div class="filtro-titulo">Paradas</div><div class="filtro-chips">
                    ${chip('Qualquer', 'paradas', 'qualquer')} ${chip('Direto', 'paradas', 'direto')} ${chip('Até 1', 'paradas', 'max1')}
                </div></div>
                <div class="filtro-grupo"><div class="filtro-titulo">Duração do Voo</div><div class="filtro-chips">
                    ${chip('Qualquer', 'duracao', 'qualquer')} ${chip('Até 3h', 'duracao', 'curto')} ${chip('3h–6h', 'duracao', 'medio')} ${chip('6h–10h', 'duracao', 'longo')} ${chip('+10h', 'duracao', 'muitolongo')}
                </div></div>
                <div class="filtro-grupo"><div class="filtro-titulo">Tipo de Destino</div><div class="filtro-chips">
                    ${chip('Todos', 'tipoDestino', 'todos')} ${chip('Nacional', 'tipoDestino', 'nacional')} ${chip('Internacional', 'tipoDestino', 'internacional')}
                </div></div>
                ${aeroDestinoHtml}
                ${compHtml}
                <div class="filtro-grupo"><div class="filtro-titulo">Faixa de Preço</div>
                    <div class="filtro-range"><div class="range-inputs">
                        <div class="range-field"><label>Mín</label><input type="text" id="filtro-preco-min" value="${Math.round(f.precoMin).toLocaleString('pt-BR')}" onchange="BenetripTodosDestinos.setPrecoRange()"></div>
                        <span class="range-separator">a</span>
                        <div class="range-field"><label>Máx</label><input type="text" id="filtro-preco-max" value="${f.precoMax === Infinity ? '' : Math.round(f.precoMax).toLocaleString('pt-BR')}" placeholder="Sem limite" onchange="BenetripTodosDestinos.setPrecoRange()"></div>
                    </div><div class="range-hint">de ${simbolo} ${Math.round(this.state.precoMinGlobal).toLocaleString('pt-BR')} a ${simbolo} ${Math.round(this.state.precoMaxGlobal).toLocaleString('pt-BR')}</div></div>
                </div>
                <div class="filtro-acoes"><button class="btn-limpar-filtros" onclick="BenetripTodosDestinos.limparFiltros()">Limpar todos os filtros</button></div>
            </div>
            <div class="filtro-aplicar-mobile"><button class="btn-aplicar-filtros" onclick="BenetripTodosDestinos.toggleFiltros()">Ver <span id="filtro-resultado-count">${this.state.destinosFiltrados.length}</span> resultados</button></div>
        `;
    },

    setFiltro(k, v) { this.state.filtros[k] = v; this.aplicarFiltrosEMostrar(); },
    toggleCompanhia(n) { const a = this.state.filtros.companhias; const i = a.indexOf(n); if (i >= 0) a.splice(i, 1); else a.push(n); this.aplicarFiltrosEMostrar(); },

    // v3.5: Toggle aeroporto de destino
    toggleAeroportoDestino(code) {
        const a = this.state.filtros.aeroportosDestino;
        const i = a.indexOf(code);
        if (i >= 0) a.splice(i, 1); else a.push(code);
        this.aplicarFiltrosEMostrar();
    },

    setPrecoRange() {
        const mn = document.getElementById('filtro-preco-min');
        const mx = document.getElementById('filtro-preco-max');
        this.state.filtros.precoMin = parseFloat((mn?.value || '0').replace(/\./g, '').replace(',', '.')) || 0;
        this.state.filtros.precoMax = parseFloat((mx?.value || '0').replace(/\./g, '').replace(',', '.')) || Infinity;
        this.aplicarFiltrosEMostrar();
    },
    limparFiltros() { this.resetFiltros(); this.aplicarFiltrosEMostrar(); },

    toggleFiltros() {
        this.state.filtrosAberto = !this.state.filtrosAberto;
        document.getElementById('filtros-painel')?.classList.toggle('aberto', this.state.filtrosAberto);
        document.getElementById('filtros-overlay')?.classList.toggle('aberto', this.state.filtrosAberto);
        document.body.classList.toggle('filtros-open', this.state.filtrosAberto);
    },

    // v3.5: Badge de filtros atualizada com aeroportos
    _atualizarBadgeFiltros() {
        const f = this.state.filtros;
        let c = 0;
        if (f.ordenacao !== 'custo_beneficio') c++;
        if (f.orcamento !== 'todos') c++;
        if (f.paradas !== 'qualquer') c++;
        if (f.duracao !== 'qualquer') c++;
        if (f.tipoDestino !== 'todos') c++;
        if (f.comboData !== 'melhor') c++;
        if (f.companhias.length > 0) c++;
        if (f.aeroportosDestino.length > 0) c++;  // v3.5
        if (f.precoMin > this.state.precoMinGlobal || f.precoMax < this.state.precoMaxGlobal) c++;
        const badge = document.getElementById('filtro-count');
        if (badge) { badge.textContent = c; badge.style.display = c > 0 ? 'inline-flex' : 'none'; }
        const mc = document.getElementById('filtro-resultado-count');
        if (mc) mc.textContent = this.state.destinosFiltrados.length;
    },

    getOrigemIataParaGoogleFlights() {
        const origem = this.state.formData.origem;
        // v3.6: origem agregada → lista completa (o link do Google Flights
        // aceita múltiplos aeroportos por trecho, sem fixar o primeiro)
        if (origem.isCityCode && origem.aeroportosIncluidos && origem.aeroportosIncluidos.length > 0) {
            return origem.aeroportosIncluidos;
        }
        return origem.code;
    },

    // ================================================================
    // v3.5: Card com aeroportos ida/volta + hotel info melhorado
    // ================================================================
    _cardHtml(dest, orcamento, isFlexivel) {
        const { origem, moeda } = this.state.formData;
        const ca = dest._comboAtual;
        const preco = ca ? ca.price : dest.flight.price;
        const dentro = preco <= orcamento;
        const flight = ca?.flight || dest.flight;
        const stops = flight.stops || 0;
        const stopsT = stops === 0 ? 'Direto' : stops === 1 ? '1 parada' : `${stops} paradas`;
        const dur = flight.flight_duration_minutes || 0;
        const durT = dur > 0 ? `${Math.floor(dur / 60)}h${String(dur % 60).padStart(2, '0')}` : '';
        const combo = ca?.combo || dest._melhorCombo || { dataIda: this.state.formData.dataIda, dataVolta: this.state.formData.dataVolta };
        const noites = ca?.noites || dest._melhorNoites || this.calcularNoites(combo.dataIda, combo.dataVolta);
        const destIata = dest.primary_airport || dest.flight?.airport_code || '';
        const originIataGF = this.getOrigemIataParaGoogleFlights();
        const gfUrl = this.buildGoogleFlightsUrl(originIataGF, destIata, combo.dataIda, combo.dataVolta, moeda);

        // v3.5: Aeroporto de ida (origem)
        const origemLabel = this._getOrigemAeroportoLabel();

        // Vários lugares no mesmo aeroporto: deixa explícito que o voo chega
        // ao aeroporto e pode haver deslocamento terrestre até o destino
        const compartilhado = destIata ? (this.state.lugaresPorAeroporto?.get(destIata.toUpperCase()) || 0) : 0;
        // Componente compartilhado: mesmo texto usado em Descobrir, Escapadas
        // e Destinos Baratos. "Direto" qualifica o voo até o aeroporto.
        const viaHtml = (window.BenetripUI && destIata)
            ? window.BenetripUI.aeroportoDisclosureHtml({
                destino: dest.name,
                aeroporto: destIata,
                paradas: stops,
                lugaresNoMesmoAeroporto: compartilhado,
                deslocamento: dest.deslocamento || null,
            })
            : (compartilhado > 1
                ? `<div class="destino-via-aeroporto">via ${this.esc(destIata)}, aeroporto compartilhado com outros ${compartilhado - 1} lugar${compartilhado - 1 > 1 ? 'es' : ''} desta lista. Pode haver deslocamento terrestre até o destino.</div>`
                : '');

        let bestDates = '';
        if (isFlexivel) {
            const c = ca?.combo || dest._melhorCombo;
            if (c) bestDates = `<div class="best-dates-badge">📅 ${this.formatarDataCurta(c.dataIda)} → ${this.formatarDataCurta(c.dataVolta)} (${noites}n)</div>`;
        }

        // v3.5: Hotel info melhorado (zero sem fonte = dado ausente)
        let hotelHtml = '';
        const avgHotel = dest.avg_cost_per_night > 0 ? dest.avg_cost_per_night : 0;
        if (avgHotel > 0) {
            const custoHotelTotal = avgHotel * noites;
            const custoTotalViagem = preco + custoHotelTotal;
            hotelHtml = `
                <div class="custo-hotel-info">
                    <div class="custo-hotel-total">
                        🏨 Com hotel: <strong>${this.formatarPreco(custoTotalViagem, moeda)}</strong> | ${noites} noite${noites > 1 ? 's' : ''}
                    </div>
                    <div class="custo-hotel-detalhe">
                        (hotel ${this.formatarPreco(avgHotel, moeda)} por noite em média + voo)
                    </div>
                </div>`;
        } else {
            hotelHtml = `
                <div class="custo-hotel-info sem-hotel">
                    <div class="custo-hotel-indisponivel">
                        🏨 Sem informação de hotel disponível para esta cidade no momento
                    </div>
                </div>`;
        }

        const isNac = this.state.paisOrigem && (dest.country || '').toLowerCase() === this.state.paisOrigem;
        const tipoBadge = isNac ? '<span class="tipo-badge nacional">🏠 Nacional</span>' : '<span class="tipo-badge internacional">✈️ Internacional</span>';

        let outrasHtml = '';
        if (isFlexivel && dest._todasOpcoes?.length > 1 && !ca) {
            outrasHtml = `<div class="detalhe-item"><span class="detalhe-icon">🔀</span><span>${dest._todasOpcoes.length} combinações</span></div>`;
        }

        const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`;

        return `<div class="destino-item ${dentro ? 'dentro-orcamento' : 'fora-orcamento'}">
            <div class="destino-badges">
                <span class="status-badge ${dentro ? 'dentro' : 'fora'}">${dentro ? '✓ No orçamento' : '⚠ Acima'}</span>
                ${tipoBadge}
            </div>
            <div class="destino-header">
                <div class="destino-info">
                    <h3 class="destino-nome">${dest.name}</h3>
                    <p class="destino-pais">${dest.country || ''}</p>
                    ${bestDates}
                </div>
                <div class="destino-preco-wrapper">
                    <div class="destino-preco">${this.formatarPreco(preco, moeda)}</div>
                    <div class="destino-preco-label">ida e volta</div>
                </div>
            </div>
            <div class="destino-rota">
                <div class="rota-aeroportos">
                    <span class="rota-item rota-ida">🛫 <strong>${origemLabel}</strong></span>
                    <span class="rota-seta">→</span>
                    <span class="rota-item rota-volta">🛬 <strong>${destIata || 'a confirmar'}</strong></span>
                </div>
                ${viaHtml}
            </div>
            <div class="destino-detalhes">
                <div class="detalhe-item"><span class="detalhe-icon">✈️</span><span>${stopsT}</span></div>
                ${durT ? `<div class="detalhe-item"><span class="detalhe-icon">⏱️</span><span>${durT}</span></div>` : ''}
                ${flight.airline_name ? `<div class="detalhe-item"><span class="detalhe-icon">🛫</span><span>${flight.airline_name}</span></div>` : ''}
                ${outrasHtml}
            </div>
            ${hotelHtml}
            <div class="destino-acao">
                <a href="${gfUrl}" target="_blank" rel="noopener" class="btn-google-flights">${icon} Ver no Google Flights</a>
            </div>
        </div>`;
    },

    _tripinhaMsg(todos, orc, moeda, flex, nC, escopo) {
        const dentro = todos.filter(d => d.flight.price <= orc).length;
        const fora = todos.length - dentro;
        const cheap = todos[0];
        const fMsg = flex ? ` Pesquisei ${nC} combinações!` : '';
        const eMsg = escopo === 'nacional' ? ' nacionais' : escopo === 'internacional' ? ' internacionais' : '';
        if (!dentro) return `🐕 Nenhum destino${eMsg} no orçamento de ${this.formatarPreco(orc, moeda)}.${fMsg} O mais barato é ${this.formatarPreco(cheap.flight.price, moeda)}. Use os filtros!`;
        if (dentro === todos.length) return `🐕 Todos os ${todos.length} destinos${eMsg} cabem no orçamento!${fMsg} Use os filtros para refinar!`;
        return `🐕 ${dentro} destinos${eMsg} no orçamento e ${fora} acima.${fMsg} Use os filtros para encontrar o destino perfeito!`;
    },

    // Google Flights Protobuf
    _protoVarint(n) { const b = []; let v = n >>> 0; while (v > 127) { b.push((v & 0x7f) | 0x80); v >>>= 7; } b.push(v & 0x7f); return b; },
    _protoTag(f, w) { return this._protoVarint((f << 3) | w); },
    _protoVarintField(f, v) { return [...this._protoTag(f, 0), ...this._protoVarint(v)]; },
    _protoStringField(f, s) { const e = new TextEncoder().encode(s); return [...this._protoTag(f, 2), ...this._protoVarint(e.length), ...e]; },
    _protoMessageField(f, m) { return [...this._protoTag(f, 2), ...this._protoVarint(m.length), ...m]; },
    _toBase64Url(b) { return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
    _buildAirport(c) { return [...this._protoVarintField(1, 1), ...this._protoStringField(2, c)]; },
    _buildFlightLeg(d, o, de) { return [...this._protoStringField(2, d), ...this._protoMessageField(13, this._buildAirport(o)), ...this._protoMessageField(14, this._buildAirport(de))]; },
    _buildTfsParam(o, d, dep, ret) { return this._toBase64Url([...this._protoVarintField(1, 28), ...this._protoVarintField(2, 2), ...this._protoMessageField(3, this._buildFlightLeg(dep, o, d)), ...this._protoMessageField(3, this._buildFlightLeg(ret, d, o)), ...this._protoVarintField(14, 1)]); },
    _buildTfuParam(a, c, i) { return this._toBase64Url(this._protoMessageField(2, [...this._protoVarintField(1, a), ...this._protoVarintField(2, c), ...this._protoVarintField(3, i)])); },

    buildGoogleFlightsUrl(o, d, dep, ret, cur) {
        // v3.6: módulo compartilhado com suporte a múltiplos aeroportos
        if (typeof BenetripFlightLinks !== 'undefined') {
            const url = BenetripFlightLinks.buildUrl({ origins: o, destinations: d, departDate: dep, returnDate: ret, currency: cur });
            if (url) return url;
        }
        if (Array.isArray(o)) o = o[0];
        const p = new URLSearchParams();
        p.set('tfs', this._buildTfsParam(o, d, dep, ret));
        p.set('tfu', this._buildTfuParam(1, 0, 0));
        p.set('curr', { BRL: 'BRL', USD: 'USD', EUR: 'EUR' }[cur] || 'BRL');
        p.set('hl', { BRL: 'pt-BR', USD: 'en', EUR: 'en' }[cur] || 'pt-BR');
        p.set('gl', { BRL: 'br', USD: 'us', EUR: 'de' }[cur] || 'br');
        return `https://www.google.com/travel/flights?${p.toString()}`;
    },

    getSimbolo(m) { return { BRL: 'R$', USD: 'US$', EUR: '€' }[m] || 'R$'; },
    formatarPreco(v, m) { return `${this.getSimbolo(m || this.state.formData.moeda)} ${Math.round(v).toLocaleString('pt-BR')}`; },
    calcularNoites(i, v) { return Math.ceil((new Date(v) - new Date(i)) / 86400000); },
    formatarDataISO(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
    formatarDataBR(d) { return d.toLocaleDateString('pt-BR'); },
    formatarDataCurta(i) { return new Date(i + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }); },
    formatarDataCompletaBR(i) { return new Date(i + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }); },
    delay(ms) { return new Promise(r => setTimeout(r, ms)); },
    mostrarLoading() { document.getElementById('form-container').style.display = 'none'; document.getElementById('loading-container').style.display = 'block'; document.getElementById('resultados-container').style.display = 'none'; window.scrollTo({ top: 0, behavior: 'smooth' }); },
    esconderLoading() { document.getElementById('loading-container').style.display = 'none'; document.getElementById('form-container').style.display = 'block'; },
    atualizarProgresso(p, m) { document.getElementById('progress-fill').style.width = `${p}%`; document.getElementById('loading-message').textContent = m; },
    voltarAoFormulario() { document.getElementById('resultados-container').style.display = 'none'; document.getElementById('resultados-container').innerHTML = ''; document.getElementById('form-container').style.display = 'block'; this.state.filtrosAberto = false; document.body.classList.remove('filtros-open'); window.scrollTo({ top: 0, behavior: 'smooth' }); },
    
    mostrarSemResultados() {
        const c = document.getElementById('resultados-container');
        const { origem, escopo } = this.state.formData;
        const codeDisplay = origem.displayCode || origem.code;
        const escopoMsg = escopo === 'nacional' ? ' nacionais' : escopo === 'internacional' ? ' internacionais' : '';
        
        c.innerHTML = `<button class="btn-voltar-topo" onclick="BenetripTodosDestinos.voltarAoFormulario()"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg> Nova busca</button><div class="sem-resultados"><img src="assets/images/tripinha/avatar-triste.png" alt="Tripinha" onerror="this.style.display='none'"><h2>Nenhum destino encontrado</h2><p>Nenhum voo${escopoMsg} de <strong>${origem.name} (${codeDisplay})</strong> para essas datas e orçamento.</p><button class="btn-tentar-novamente" onclick="BenetripTodosDestinos.voltarAoFormulario()">Tentar Novamente</button></div>`;
        
        document.getElementById('loading-container').style.display = 'none';
        c.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};

document.addEventListener('DOMContentLoaded', () => BenetripTodosDestinos.init());
