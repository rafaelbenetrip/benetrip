/**
 * BENETRIP - DESCOBRIR DESTINOS
 * Versão GOOGLE FLIGHTS v4.5.6 - ESCOPO NACIONAL + FIX GEO
 *
 * v4.5.6: origem agrupada (São Paulo, Rio, BH...) vai para o Google Voos pelo
 *         código de cidade (/m/...), não pela lista de aeroportos repetidos,
 *         que fazia o card abrir o Google Voos sem origem nem destino.
 * v4.5.5: cores dos estilos inline vêm de tokens.css (var(--cor-*)).
 * v4.5.4: formulário abre com a origem provável (?origem= vindo da home ou
 *         cidade do IP, via /api/sugestao-origem, sem API paga) e com as datas
 *         do próximo feriado (mesmo calendário do Escapadas). Só preenche campo
 *         vazio e tudo continua editável.
 *
 * v4.5.3: sem emoji em títulos, botões, labels e filtros (fica só na fala da Tripinha);
 *         moeda em real por padrão, outras moedas atrás do link "Trocar moeda".
 *
 * v4.5.2:
 * - Suporte a escopo "nacional" no frontend (3 opções: tanto faz / nacional / internacional)
 * - gerarResumoCriterios() e mostrarSemResultados() atualizados para 3 escopos
 *
 * FIX v4.5.1:
 * - _buildOrigemGeo() agora envia dados geo se 'country' ou 'countryCode' estiver disponível
 *   (antes exigia kgmid_pais ou continente, que podem não existir no JSON para cidades agrupadas)
 * - Isso garante que o backend receba pelo menos o campo 'pais' para filtrar nacional/internacional
 * - Corrige bug: origens agregadas (SAO) retornando destinos domésticos com escopo internacional
 * 
 * NOVIDADES v4.5:
 * - Envia origemGeo ao backend (codigo_pais, pais, kgmid_pais, continente, kgmid_continente)
 * - Dados geo vêm do JSON de cidades, não de mapa hardcoded no backend
 * - buscarCidades() agora inclui campos geo no objeto retornado
 * - Compatível com search-destinations.js v3.5+
 * 
 * NOVIDADES v4.4:
 * - Suporte a cidades com múltiplos aeroportos via kgmid
 *   Ex: "São Paulo — Todos os aeroportos" envia /m/022pfm como departure_id
 * - Autocomplete prioriza opções agrupadas (is_city_code) no topo
 * - Display inteligente: mostra código legível (SAO) em vez de kgmid (/m/022pfm)
 * - Google Flights URL: quando origem é kgmid, usa primeiro aeroporto do grupo
 * 
 * NOVIDADES v4.3:
 * - Campo "Observações livres" para o usuário descrever o que quer/não quer
 * - Observações enviadas ao LLM no rank-destinations
 * 
 * CORREÇÃO v4.2:
 * ❌ BUG CORRIGIDO: Destinos dentro do orçamento não apareciam quando havia poucos resultados
 * ✅ SOLUÇÃO: Sempre mostra destinos válidos, independente da quantidade mínima
 * 
 * NOVIDADES v4.1:
 * - Botão "← Nova busca" no topo dos resultados
 * - Gerenciamento de histórico do navegador (pushState/popstate)
 * 
 * NOVIDADES v4.0:
 * - Links agora direcionam para Google Flights com todos os parâmetros
 * - Protobuf encoding para construir URLs compatíveis com Google Flights
 */
const BenetripDiscovery = {
    state: {
        cidadesData: null,
        origemSelecionada: null,
        formData: {},
        resultados: null,
        viewingResults: false,
        // Verificação sazonal (grounding externo), preenchida depois que os
        // resultados de preço já estão na tela
        sazonalidade: null,
        ultimoRanking: null,
        // Filtro temático que o provedor aplicou na busca (interests). Ele
        // decide também a foto de cada destino, então o card usa isso para
        // dizer sob que critério a imagem foi escolhida.
        interesseBusca: null,
        // O ranqueador só lê as observações do viajante no caminho com IA. Se
        // ele cair no fallback determinístico, o texto que a pessoa escreveu
        // não teve peso nenhum — e o resumo de critérios precisa dizer isso em
        // vez de listar as dicas como se tivessem sido usadas.
        observacoesUsadas: null,
        // O viajante já viu o aviso de que o filtro de destinos contraria o
        // que ele escreveu, e escolheu buscar assim mesmo
        escopoAvisoAceito: false,
        paisesConhecidos: null,
        // Relatório da trava determinística de país/cidade. Interessa à tela
        // um campo só: o país que o viajante pediu e a busca não alcançou.
        pedido: null
    },
    config: {
        debug: true,
        cidadesJsonPath: 'data/cidades_global_iata_v0.json'
    },
    log(...args) {
        if (this.config.debug) console.log('[Benetrip]', ...args);
    },
    error(...args) {
        console.error('[Benetrip ERROR]', ...args);
    },
    init() {
        this.log('🐕 Benetrip Discovery v4.5.4 inicializando...');
        
        const cidadesProntas = this.carregarCidades();
        this.setupFormEvents();
        this.setupAutocomplete();
        this.setupCalendar();
        this.setupCompanhiaConditional();
        this.setupOptionButtons();
        this.setupNumberInput();
        this.setupFamiliaInputs();
        this.setupCurrencyInput();
        this.setupObservacoesCounter();
        this.setupHistoryNavigation();
        cidadesProntas.finally(() => this.preencherSugestao());

        if (typeof BenetripAnalytics !== 'undefined') BenetripAnalytics.toolViewed('descobrir-destinos');

        this.log('✅ Inicialização completa');
    },
    // ================================================================
    // v4.3: Contador de caracteres para observações
    // ================================================================
    setupObservacoesCounter() {
        const textarea = document.getElementById('observacoes');
        const counter = document.getElementById('observacoes-counter');
        if (textarea && counter) {
            textarea.addEventListener('input', () => {
                counter.textContent = textarea.value.length;
            });
        }
    },
    setupHistoryNavigation() {
        window.addEventListener('popstate', (event) => {
            if (this.state.viewingResults) {
                this.log('🔙 Botão voltar interceptado — retornando ao formulário');
                this.voltarAoFormulario(true);
            }
        });
    },
    pushResultsState() {
        history.pushState({ benetripView: 'results' }, '', '');
        this.state.viewingResults = true;
        this.log('📌 History state pushed (results)');
    },
    async carregarCidades() {
        try {
            const response = await fetch(this.config.cidadesJsonPath);
            if (!response.ok) throw new Error('Erro ao carregar cidades');
            
            const dados = await response.json();
            this.state.cidadesData = dados.filter(c => c.iata);
            
            const agrupadas = this.state.cidadesData.filter(c => c.is_city_code);
            this.log(`✅ ${this.state.cidadesData.length} cidades carregadas (${agrupadas.length} cidades agrupadas)`);
        } catch (erro) {
            this.error('Erro ao carregar cidades:', erro);
            this.state.cidadesData = [
                { cidade: "São Paulo", sigla_estado: "SP", pais: "Brasil", codigo_pais: "BR", iata: "/m/022pfm", iata_city_code: "SAO", kgmid_pais: "/m/015fr", continente: "América do Sul", kgmid_continente: "/m/06n3y", aeroporto: "Todos os aeroportos (Guarulhos, Congonhas e Viracopos)", is_city_code: true, aeroportos_incluidos: ["GRU", "CGH", "VCP"] },
                { cidade: "São Paulo", sigla_estado: "SP", pais: "Brasil", codigo_pais: "BR", iata: "GRU", aeroporto: "Aeroporto de Guarulhos" },
                { cidade: "São Paulo", sigla_estado: "SP", pais: "Brasil", codigo_pais: "BR", iata: "CGH", aeroporto: "Aeroporto de Congonhas" },
                { cidade: "São Paulo", sigla_estado: "SP", pais: "Brasil", codigo_pais: "BR", iata: "VCP", aeroporto: "Aeroporto de Viracopos" },
                { cidade: "Rio de Janeiro", sigla_estado: "RJ", pais: "Brasil", codigo_pais: "BR", iata: "/m/06gmr", iata_city_code: "RIO", kgmid_pais: "/m/015fr", continente: "América do Sul", kgmid_continente: "/m/06n3y", aeroporto: "Todos os aeroportos (Galeão e Santos Dumont)", is_city_code: true, aeroportos_incluidos: ["GIG", "SDU"] },
                { cidade: "Rio de Janeiro", sigla_estado: "RJ", pais: "Brasil", codigo_pais: "BR", iata: "GIG", aeroporto: "Aeroporto do Galeão" },
                { cidade: "Rio de Janeiro", sigla_estado: "RJ", pais: "Brasil", codigo_pais: "BR", iata: "SDU", aeroporto: "Aeroporto Santos Dumont" },
                { cidade: "Salvador", sigla_estado: "BA", pais: "Brasil", codigo_pais: "BR", iata: "SSA" }
            ];
        }
    },
    normalizarTexto(texto) {
        return String(texto || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    },
    // ================================================================
    // O TEXTO LIVRE CONTRA O FILTRO DE DESTINOS
    //
    // "Apenas nacionais" é filtro rígido aplicado na busca; "quero ir aos EUA"
    // é texto livre, que só tem peso no ranqueador. Quando os dois se
    // contradizem, o texto perde SEMPRE — e até aqui perdia calado: a pessoa
    // recebia destinos brasileiros sem nada dizer que a própria resposta dela,
    // dois campos acima, tinha anulado o pedido.
    //
    // Isto detecta a contradição antes de gastar a busca. Só o suficiente para
    // avisar: reconhecer país citado com vontade declarada.
    //
    // As duas tabelas abaixo repetem api/_lib/destination-requests.js de
    // propósito, como BANDAS_ORCAMENTO repete flight-quality.js: lá é módulo
    // ESM de servidor, aqui é script de navegador que precisa continuar
    // expondo BenetripDiscovery no escopo global. Se mudar lá, muda aqui.
    // ================================================================
    PEDIDO_ALIASES_PAIS: {
        'eua': 'estados unidos',
        'usa': 'estados unidos',
        'estados unidos da america': 'estados unidos',
        'inglaterra': 'reino unido',
        'gra bretanha': 'reino unido',
        'gra-bretanha': 'reino unido',
        'uk': 'reino unido',
        'holanda': 'paises baixos',
        'tchequia': 'republica tcheca',
        'republica checa': 'republica tcheca',
        'emirados arabes unidos': 'emirados arabes',
    },
    PEDIDO_CUES_DESEJO: [
        'quero', 'queria', 'gostaria', 'adoraria', 'adoro', 'amaria', 'sonho',
        'vontade', 'pretendo', 'prefiro', 'interesse', 'interessa', 'conhecer',
        'desejo', 'penso', 'visitar', 'ir para', 'ir pra', 'ir a', 'ir ao',
        'ir aos', 'sempre quis', 'morro de vontade',
    ],
    PEDIDO_CUES_NEGATIVOS: [
        'nao', 'exceto', 'menos', 'sem', 'tirando', 'fora', 'evitar', 'evite',
        'evito', 'nada de', 'longe de', 'nem', 'nunca', 'jamais', 'odeio',
        'detesto',
    ],
    PEDIDO_JANELA_DESEJO: 4,
    PEDIDO_JANELA_NEGACAO: 2,
    // Negação colada no verbo de vontade ("não quero") neutraliza o desejo em
    // vez de virar exclusão: ver o comentário longo em destination-requests.js
    PEDIDO_JANELA_NEGACAO_DO_VERBO: 0,

    // Países que aparecem no JSON de cidades, na grafia original
    getPaisesConhecidos() {
        if (this.state.paisesConhecidos) return this.state.paisesConhecidos;
        const mapa = new Map();
        for (const c of this.state.cidadesData || []) {
            if (c?.pais) mapa.set(this.normalizarTexto(c.pais), c.pais);
        }
        this.state.paisesConhecidos = mapa;
        return mapa;
    },
    // Todas as pistas que cabem na janela, não só a mais próxima: ver o
    // comentário de acharPistas em api/_lib/destination-requests.js
    _pedidoAcharPistas(antes, pistas, janela) {
        const achadas = [];
        for (const pista of pistas) {
            let de = antes.length;
            let idx;
            while ((idx = antes.lastIndexOf(pista, de - 1)) !== -1) {
                de = idx;
                const ant = antes[idx - 1];
                const post = antes[idx + pista.length];
                if ((!ant || !/[a-z0-9]/.test(ant)) && (!post || !/[a-z0-9]/.test(post))) {
                    const meio = antes.slice(idx + pista.length).trim();
                    if ((meio ? meio.split(/\s+/).length : 0) <= janela) achadas.push(idx);
                }
                if (idx === 0) break;
            }
        }
        return achadas;
    },
    // Países que o viajante disse querer, na grafia original
    paisesDesejadosNoTexto(observacoes) {
        const texto = this.normalizarTexto(observacoes);
        if (!texto.trim()) return [];
        const paises = this.getPaisesConhecidos();
        const desejados = [];

        for (const [norm, original] of paises) {
            const apelidos = Object.keys(this.PEDIDO_ALIASES_PAIS)
                .filter(a => this.PEDIDO_ALIASES_PAIS[a] === norm);
            const termos = [norm, ...apelidos];
            let querido = false;
            let recusado = false;

            for (const termo of termos) {
                if (termo === norm && termo.length < 4) continue;
                const re = new RegExp(`(^|[^a-z0-9])(${termo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})([^a-z0-9]|$)`);
                for (const clausula of texto.split(/[.,;:!?\n]+/)) {
                    const m = re.exec(clausula);
                    if (!m) continue;
                    const antes = clausula.slice(0, m.index + m[1].length);
                    if (this._pedidoAcharPistas(antes, this.PEDIDO_CUES_NEGATIVOS, this.PEDIDO_JANELA_NEGACAO).length > 0) {
                        recusado = true;
                        continue;
                    }
                    const desejos = this._pedidoAcharPistas(antes, this.PEDIDO_CUES_DESEJO, this.PEDIDO_JANELA_DESEJO);
                    const algumNegado = desejos.some(i =>
                        this._pedidoAcharPistas(antes.slice(0, i), this.PEDIDO_CUES_NEGATIVOS, this.PEDIDO_JANELA_NEGACAO_DO_VERBO).length > 0
                    );
                    if (desejos.length > 0 && !algumNegado) querido = true;
                }
            }
            if (querido && !recusado) desejados.push(original);
        }
        return desejados;
    },
    // { tipo, paises } quando o filtro de destinos anula o texto livre
    detectarContradicaoEscopo() {
        const { escopoDestino, observacoes, origem } = this.state.formData;
        if (!observacoes || escopoDestino === 'tanto_faz') return null;

        const paisOrigem = this.normalizarTexto(origem?.country || '');
        const desejados = this.paisesDesejadosNoTexto(observacoes);
        if (desejados.length === 0) return null;

        if (escopoDestino === 'nacional') {
            const estrangeiros = desejados.filter(p => this.normalizarTexto(p) !== paisOrigem);
            if (estrangeiros.length > 0) return { tipo: 'nacional', paises: estrangeiros };
        }
        if (escopoDestino === 'internacional' && paisOrigem) {
            const proprio = desejados.filter(p => this.normalizarTexto(p) === paisOrigem);
            if (proprio.length > 0) return { tipo: 'internacional', paises: proprio };
        }
        return null;
    },
    // v4.5.4: item do JSON de cidades -> objeto de origem usado no formulário
    paraOpcaoDeOrigem(cidade) {
        return {
            code: cidade.iata,
            displayCode: cidade.iata_city_code || cidade.iata,
            name: cidade.cidade,
            state: cidade.sigla_estado,
            country: cidade.pais,
            countryCode: cidade.codigo_pais,
            airport: cidade.aeroporto || null,
            isCityCode: cidade.is_city_code || false,
            aeroportosIncluidos: cidade.aeroportos_incluidos || null,
            // v4.5: Dados geo do JSON para enviar ao backend
            kgmid_pais: cidade.kgmid_pais || null,
            continente: cidade.continente || null,
            kgmid_continente: cidade.kgmid_continente || null
        };
    },
    // ================================================================
    // v4.5: buscarCidades inclui dados geo do JSON
    // ================================================================
    buscarCidades(termo) {
        if (!this.state.cidadesData || termo.length < 2) return [];
        
        const termoNorm = this.normalizarTexto(termo);
        
        const resultados = this.state.cidadesData
            .filter(cidade => {
                const nomeNorm = this.normalizarTexto(cidade.cidade);
                const iataNorm = cidade.is_city_code 
                    ? (cidade.iata_city_code || '').toLowerCase()
                    : cidade.iata.toLowerCase();
                const aeroNorm = cidade.aeroporto ? this.normalizarTexto(cidade.aeroporto) : '';
                return nomeNorm.includes(termoNorm) || iataNorm.includes(termoNorm) || aeroNorm.includes(termoNorm);
            })
            .slice(0, 10)
            .map(cidade => this.paraOpcaoDeOrigem(cidade));
        
        // v4.4: Ordenar para que cidades agrupadas apareçam PRIMEIRO
        resultados.sort((a, b) => {
            if (a.isCityCode && !b.isCityCode) return -1;
            if (!a.isCityCode && b.isCityCode) return 1;
            return 0;
        });
        
        return resultados.slice(0, 8);
    },
    // ================================================================
    // v4.4: Autocomplete com visual diferenciado para cidades agrupadas
    // ================================================================
    setupAutocomplete() {
        const input = document.getElementById('origem');
        const results = document.getElementById('origem-results');
        const hiddenInput = document.getElementById('origem-data');
        
        let debounceTimer;
        
        input.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            
            const termo = e.target.value.trim();
            
            if (termo.length < 2) {
                results.innerHTML = '';
                results.style.display = 'none';
                this.state.origemSelecionada = null;
                hiddenInput.value = '';
                return;
            }
            
            debounceTimer = setTimeout(() => {
                const cidades = this.buscarCidades(termo);
                
                if (cidades.length === 0) {
                    results.innerHTML = '<div style="padding: 12px; color: var(--cor-texto-secundario);">Nenhuma cidade encontrada</div>';
                    results.style.display = 'block';
                    return;
                }
                
                results.innerHTML = cidades.map(cidade => {
                    const cityClass = cidade.isCityCode ? 'autocomplete-item autocomplete-city-group' : 'autocomplete-item';
                    const cityIcon = cidade.isCityCode ? '🏙️' : '';
                    
                    return `
                        <div class="${cityClass}" data-city='${JSON.stringify(cidade)}'>
                            <div class="item-code">${cityIcon}${cidade.displayCode}</div>
                            <div class="item-details">
                                <div class="item-name">${cidade.name}${cidade.state ? ', ' + cidade.state : ''}${cidade.airport ? ' · ' + cidade.airport : ''}</div>
                                <div class="item-country">${cidade.country}</div>
                            </div>
                        </div>
                    `;
                }).join('');
                
                results.style.display = 'block';
                
                results.querySelectorAll('.autocomplete-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const cidade = JSON.parse(item.dataset.city);
                        this.selecionarOrigem(cidade);
                    });
                });
            }, 300);
        });
        
        document.addEventListener('click', (e) => {
            if (!input.contains(e.target) && !results.contains(e.target)) {
                results.style.display = 'none';
            }
        });
    },
    selecionarOrigem(cidade) {
        const input = document.getElementById('origem');
        const results = document.getElementById('origem-results');
        const hiddenInput = document.getElementById('origem-data');
        
        this.state.origemSelecionada = cidade;
        
        const codeDisplay = cidade.displayCode || cidade.code;
        input.value = cidade.airport 
            ? `${cidade.name} · ${cidade.airport} (${codeDisplay})`
            : `${cidade.name} (${codeDisplay})`;
        hiddenInput.value = JSON.stringify(cidade);
        results.style.display = 'none';
        
        this.log('📍 Origem:', cidade.name, `| code: ${cidade.code} | display: ${codeDisplay} | agrupada: ${cidade.isCityCode} | geo: ${cidade.continente || '?'} | pais: ${cidade.country || '?'}`);
    },
    // ================================================================
    // v4.5.4: origem provável + datas do próximo feriado
    // Fonte: /api/sugestao-origem (header de cidade do IP ou ?origem= da
    // home; feriado do calendário do Escapadas). Nada é inventado: sem
    // origem reconhecida o campo fica vazio, como antes. Só preenche o que
    // a pessoa ainda não tocou.
    // ================================================================
    async preencherSugestao() {
        const pedida = new URLSearchParams(window.location.search).get('origem') || '';
        const query = /^[A-Za-z]{3}$/.test(pedida) ? `?origem=${encodeURIComponent(pedida.toUpperCase())}` : '';
        let sugestao;
        try {
            const resp = await fetch(`/api/sugestao-origem${query}`);
            if (!resp.ok) return;
            sugestao = await resp.json();
        } catch (e) {
            return;
        }

        const inputOrigem = document.getElementById('origem');
        if (sugestao.origem && inputOrigem && !this.state.origemSelecionada && !inputOrigem.value.trim()) {
            const cidade = this.cidadeDaOrigemSugerida(sugestao.origem);
            if (cidade) {
                this.selecionarOrigem(this.paraOpcaoDeOrigem(cidade));
                this.trocarDica(inputOrigem, `Deixei ${sugestao.origem.nome} preenchida. Se for sair de outro lugar, é só trocar.`);
            }
        }

        const dataIda = document.getElementById('data-ida');
        const f = sugestao.feriado;
        if (f && this.calendario && dataIda && !dataIda.value) {
            this.calendario.setDate([f.ida, f.volta], true);
            const [ida, volta] = [f.ida, f.volta].map(iso => iso.split('-').reverse().slice(0, 2).join('/'));
            this.trocarDica(document.getElementById('datas'), `Sugeri o feriado de ${f.nome}: ${ida} a ${volta}. Pode mudar à vontade.`);
        }
    },
    cidadeDaOrigemSugerida(origem) {
        if (!this.state.cidadesData || !origem) return null;
        const nome = this.normalizarTexto(origem.nome);
        const candidatas = this.state.cidadesData.filter(c =>
            this.normalizarTexto(c.cidade) === nome &&
            c.sigla_estado === origem.estado &&
            (c.iata === origem.codigo || (c.aeroportos_incluidos || []).includes(origem.codigo))
        );
        // Cidade com vários aeroportos: a opção "todos os aeroportos" primeiro
        return candidatas.find(c => c.is_city_code) || candidatas[0] || null;
    },
    trocarDica(campo, texto) {
        const dica = campo?.closest('.form-group')?.querySelector('.hint');
        if (dica) dica.textContent = texto;
    },
    setupCalendar() {
        const input = document.getElementById('datas');
        const dataIda = document.getElementById('data-ida');
        const dataVolta = document.getElementById('data-volta');
        
        const amanha = new Date();
        amanha.setDate(amanha.getDate() + 1);
        
        this.calendario = flatpickr(input, {
            mode: 'range',
            minDate: amanha,
            dateFormat: 'Y-m-d',
            locale: 'pt',
            onChange: (selectedDates) => {
                if (selectedDates.length === 2) {
                    dataIda.value = this.formatarDataISO(selectedDates[0]);
                    dataVolta.value = this.formatarDataISO(selectedDates[1]);
                    input.value = `${this.formatarDataBR(selectedDates[0])} - ${this.formatarDataBR(selectedDates[1])}`;
                    this.log('📅 Datas:', dataIda.value, 'até', dataVolta.value);
                }
            }
        });
    },
    formatarDataISO(data) {
        const ano = data.getFullYear();
        const mes = String(data.getMonth() + 1).padStart(2, '0');
        const dia = String(data.getDate()).padStart(2, '0');
        return `${ano}-${mes}-${dia}`;
    },
    formatarDataBR(data) {
        return data.toLocaleDateString('pt-BR');
    },
    setupCompanhiaConditional() {
        const companhiaInput = document.getElementById('companhia');
        const numPessoasGroup = document.getElementById('num-pessoas-group');
        const familiaGroup = document.getElementById('familia-group');
        
        if (!companhiaInput) return;
        
        companhiaInput.addEventListener('change', () => {
            const value = parseInt(companhiaInput.value);
            numPessoasGroup.style.display = (value === 3) ? 'block' : 'none';
            familiaGroup.style.display = (value === 2) ? 'block' : 'none';
        });
    },
    setupFamiliaInputs() {
        document.querySelectorAll('.btn-number-sm').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.dataset.target;
                const action = btn.dataset.action;
                const input = document.getElementById(targetId);
                if (!input) return;
                const value = parseInt(input.value);
                const min = parseInt(input.min);
                const max = parseInt(input.max);
                if (action === 'increment' && value < max) {
                    input.value = value + 1;
                } else if (action === 'decrement' && value > min) {
                    input.value = value - 1;
                }
                this.validarFamilia();
                this.atualizarTotalFamilia();
            });
        });
        this.atualizarTotalFamilia();
    },
    validarFamilia() {
        const adultos = parseInt(document.getElementById('familia-adultos').value);
        const bebes = parseInt(document.getElementById('familia-bebes').value);
        
        if (bebes > adultos) {
            document.getElementById('familia-bebes').value = adultos;
        }
    },
    atualizarTotalFamilia() {
        const adultos = parseInt(document.getElementById('familia-adultos')?.value || 2);
        const criancas = parseInt(document.getElementById('familia-criancas')?.value || 0);
        const bebes = parseInt(document.getElementById('familia-bebes')?.value || 0);
        const total = adultos + criancas + bebes;
        
        const hint = document.getElementById('familia-total-hint');
        if (hint) {
            const parts = [];
            parts.push(`${adultos} adulto${adultos > 1 ? 's' : ''}`);
            if (criancas > 0) parts.push(`${criancas} criança${criancas > 1 ? 's' : ''}`);
            if (bebes > 0) parts.push(`${bebes} bebê${bebes > 1 ? 's' : ''}`);
            hint.textContent = `Total: ${total} passageiro${total > 1 ? 's' : ''} (${parts.join(', ')})`;
        }
    },
    setupOptionButtons() {
        document.querySelectorAll('.button-group').forEach(group => {
            const field = group.dataset.field;
            if (!field) return;
            
            const hiddenInput = document.getElementById(field);
            const isMulti = group.dataset.multi === 'true';
            
            group.querySelectorAll('.btn-option').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (isMulti) {
                        btn.classList.toggle('active');
                        const selected = [];
                        group.querySelectorAll('.btn-option.active').forEach(b => {
                            selected.push(b.dataset.value);
                        });
                        hiddenInput.value = selected.join(',');
                        this.log(`✅ ${field} (multi):`, selected);
                    } else {
                        group.querySelectorAll('.btn-option').forEach(b => b.classList.remove('active'));
                        btn.classList.add('active');
                        hiddenInput.value = btn.dataset.value;
                        this.log(`✅ ${field}:`, btn.dataset.value);
                    }
                    
                    hiddenInput.dispatchEvent(new Event('change'));
                });
            });
        });
    },
    setupNumberInput() {
        const input = document.getElementById('num-pessoas');
        const decrementBtn = document.querySelector('#num-pessoas-group .btn-number[data-action="decrement"]');
        const incrementBtn = document.querySelector('#num-pessoas-group .btn-number[data-action="increment"]');
        
        if (decrementBtn) {
            decrementBtn.addEventListener('click', () => {
                const value = parseInt(input.value);
                if (value > 2) input.value = value - 1;
            });
        }
        
        if (incrementBtn) {
            incrementBtn.addEventListener('click', () => {
                const value = parseInt(input.value);
                if (value < 20) input.value = value + 1;
            });
        }
    },
    setupCurrencyInput() {
        const input = document.getElementById('orcamento');
        const moedaInput = document.getElementById('moeda');
        const currencySymbol = document.querySelector('.currency-symbol');
        
        if (moedaInput && currencySymbol) {
            const resumo = document.getElementById('moeda-resumo-texto');
            const nomes = { 'BRL': 'Valores em reais (R$).', 'USD': 'Valores em dólares (US$).', 'EUR': 'Valores em euros (€).' };
            moedaInput.addEventListener('change', () => {
                // símbolo curto dentro do campo (o espaço reservado cabe só 2 caracteres)
                currencySymbol.textContent = { 'BRL': 'R$', 'USD': '$', 'EUR': '€' }[moedaInput.value] || 'R$';
                if (resumo) resumo.textContent = nomes[moedaInput.value] || nomes.BRL;
            });
        }

        // Real é o padrão; as outras moedas aparecem só pelo link "Trocar moeda"
        const btnTrocar = document.getElementById('btn-trocar-moeda');
        const grupoMoeda = document.getElementById('moeda-group');
        if (btnTrocar && grupoMoeda) {
            btnTrocar.addEventListener('click', () => {
                const abrir = grupoMoeda.hidden;
                grupoMoeda.hidden = !abrir;
                btnTrocar.setAttribute('aria-expanded', String(abrir));
                if (abrir) grupoMoeda.querySelector('.btn-option.active, .btn-option')?.focus();
            });
        }
        
        if (input) {
            input.addEventListener('input', (e) => {
                let valor = e.target.value.replace(/\D/g, '');
                if (valor) {
                    valor = parseInt(valor).toString();
                    e.target.value = parseInt(valor).toLocaleString('pt-BR');
                } else {
                    e.target.value = '';
                }
            });
        }
    },
    setupFormEvents() {
        const form = document.getElementById('descobrir-form');
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (!this.validarFormulario()) {
                return;
            }
            
            this.coletarDadosFormulario();

            // O filtro de destinos contraria o que a pessoa escreveu? Ela
            // decide o que fazer antes de gastarmos a busca — o texto livre
            // não tem como vencer esse filtro depois.
            const contradicao = this.detectarContradicaoEscopo();
            if (contradicao && !this.state.escopoAvisoAceito) {
                this.mostrarAvisoEscopo(contradicao);
                return;
            }

            await this.buscarDestinos();
        });

        // Mexeu no filtro ou no texto: o aviso volta a valer para a
        // combinação nova, que pode não ser mais contraditória
        const invalidarAviso = () => {
            this.state.escopoAvisoAceito = false;
            const painel = document.getElementById('aviso-escopo');
            if (painel) painel.style.display = 'none';
        };
        document.getElementById('observacoes')?.addEventListener('input', invalidarAviso);
        document.querySelector('.escopo-group')?.addEventListener('click', invalidarAviso);
    },
    mostrarAvisoEscopo(contradicao) {
        const lista = contradicao.paises.map(p => this.esc(p)).join(', ');
        const explicacao = contradicao.tipo === 'nacional'
            ? `Você marcou <strong>“Destinos nacionais”</strong>, mas escreveu que quer ir para <strong>${lista}</strong>.`
            : `Você marcou <strong>“Destinos internacionais”</strong>, mas escreveu que quer ir para <strong>${lista}</strong>, que é o seu próprio país.`;

        const container = document.getElementById('form-container');
        let painel = document.getElementById('aviso-escopo');
        if (!painel) {
            painel = document.createElement('div');
            painel.id = 'aviso-escopo';
            painel.className = 'aviso-escopo';
            container.insertBefore(painel, container.firstChild);
        }
        painel.innerHTML = `
            <div class="aviso-escopo-titulo">A Tripinha percebeu uma coisa</div>
            <p class="aviso-escopo-msg">${explicacao}</p>
            <p class="aviso-escopo-dica">O filtro de destinos manda na busca: se ele continuar assim, a Tripinha não vai nem procurar por lá, e suas dicas não conseguem mudar isso.</p>
            <div class="aviso-escopo-acoes">
                <button type="button" class="btn-ajustar-escopo" onclick="BenetripDiscovery.irParaEscopo()">Mudar o filtro</button>
                <button type="button" class="btn-buscar-assim" onclick="BenetripDiscovery.buscarIgnorandoAviso()">Buscar assim mesmo</button>
            </div>
        `;
        painel.style.display = 'block';
        painel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    irParaEscopo() {
        const painel = document.getElementById('aviso-escopo');
        if (painel) painel.style.display = 'none';
        const grupo = document.querySelector('.escopo-group');
        if (grupo) {
            grupo.scrollIntoView({ behavior: 'smooth', block: 'center' });
            grupo.querySelector('.btn-option')?.focus();
        }
    },
    async buscarIgnorandoAviso() {
        this.state.escopoAvisoAceito = true;
        const painel = document.getElementById('aviso-escopo');
        if (painel) painel.style.display = 'none';
        await this.buscarDestinos();
    },
    validarFormulario() {
        if (!this.state.origemSelecionada) {
            alert('Por favor, selecione uma cidade de origem');
            document.getElementById('origem').focus();
            return false;
        }
        
        if (!document.getElementById('companhia').value) {
            alert('Por favor, escolha com quem você vai viajar');
            return false;
        }
        
        if (!document.getElementById('preferencias').value) {
            alert('Por favor, escolha ao menos um estilo de viagem');
            return false;
        }
        
        if (!document.getElementById('data-ida').value || !document.getElementById('data-volta').value) {
            alert('Por favor, selecione as datas da viagem');
            document.getElementById('datas').focus();
            return false;
        }
        if (!document.getElementById('moeda').value) {
            alert('Por favor, escolha a moeda');
            return false;
        }
        
        const orcamento = document.getElementById('orcamento').value;
        if (!orcamento || parseFloat(orcamento.replace(/\./g, '')) <= 0) {
            alert('Por favor, informe o orçamento');
            document.getElementById('orcamento').focus();
            return false;
        }
        
        return true;
    },
    coletarDadosFormulario() {
        const companhia = parseInt(document.getElementById('companhia').value);
        
        let adultos = 1;
        let criancas = 0;
        let bebes = 0;
        let numPessoas = 1;
        switch (companhia) {
            case 0: adultos = 1; numPessoas = 1; break;
            case 1: adultos = 2; numPessoas = 2; break;
            case 2:
                adultos = parseInt(document.getElementById('familia-adultos').value) || 2;
                criancas = parseInt(document.getElementById('familia-criancas').value) || 0;
                bebes = parseInt(document.getElementById('familia-bebes').value) || 0;
                numPessoas = adultos + criancas + bebes;
                break;
            case 3:
                adultos = parseInt(document.getElementById('num-pessoas').value) || 2;
                numPessoas = adultos;
                break;
        }
        const prefString = document.getElementById('preferencias').value;
        const preferenciasArray = prefString.split(',').filter(Boolean);
        const escopoDestino = document.getElementById('escopo-destino').value || 'tanto_faz';
        const observacoes = (document.getElementById('observacoes')?.value || '').trim();
        this.state.formData = {
            origem: this.state.origemSelecionada,
            companhia: companhia,
            adultos: adultos,
            criancas: criancas,
            bebes: bebes,
            numPessoas: numPessoas,
            preferencias: prefString,
            preferenciasArray: preferenciasArray,
            escopoDestino: escopoDestino,
            dataIda: document.getElementById('data-ida').value,
            dataVolta: document.getElementById('data-volta').value,
            moeda: document.getElementById('moeda').value,
            orcamento: parseFloat(document.getElementById('orcamento').value.replace(/\./g, '')),
            observacoes: observacoes
        };
        
        this.log('📝 Dados:', this.state.formData);
        if (observacoes) this.log('💬 Observações do viajante:', observacoes);
    },
    getSimbolo(moeda) {
        return { 'BRL': 'R$', 'USD': 'US$', 'EUR': '€' }[moeda] || 'R$';
    },
    formatarPreco(valor, moeda) {
        // Normalização monetária única (benetrip-shared-ui.js) para o mesmo
        // valor não aparecer arredondado de dois jeitos em telas diferentes.
        if (window.BenetripPrice) {
            return window.BenetripPrice.formatarPreco(valor, moeda || this.state.formData.moeda);
        }
        const simbolo = this.getSimbolo(moeda || this.state.formData.moeda);
        return `${simbolo} ${Math.round(valor).toLocaleString('pt-BR')}`;
    },
    // Nome de destino, comentário da IA e observação do usuário são texto não
    // confiável: escapar antes de qualquer innerHTML.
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

    // ================================================================
    // ENRIQUECIMENTO DO CARD — dados que o provedor JÁ devolve
    //
    // /api/search-destinations guarda foto, datas da tarifa e companhia
    // aérea por destino, e /api/rank-destinations os repassa intactos.
    // A tela descartava os três na renderização. Nada aqui custa uma
    // chamada extra: é dado já pago que não chegava ao viajante.
    // ================================================================
    IMAGEM_FALLBACK: 'assets/images/tripinha/avatar-pensando.png',

    // A foto vem do provedor, hospedada em domínio de terceiro. A URL é
    // texto não confiável (safeHref) e o carregamento pode falhar por
    // hotlinking: nos dois casos o card cai no avatar da Tripinha em vez
    // de exibir um buraco.
    //
    // A FOTO SEGUE O FILTRO DA BUSCA, NÃO O DESTINO.
    //
    // A preferência do formulário pode virar o parâmetro `interests` da
    // busca (aventura -> outdoors, cultura -> museums), e esse filtro não
    // escolhe só QUAIS destinos voltam: o provedor devolve cada destino já
    // ilustrado por ele. Enquanto relax se traduzia como "beaches", Belo
    // Horizonte vinha com foto de praia, e o MESMO destino trocava de foto
    // quando a preferência mudava.
    //
    // Relax e urbano deixaram de filtrar (ver INTERESTS_MAP em
    // api/search-destinations.js), mas o viés continua existindo nos temas
    // que restaram: um destino sem museu, numa busca por cultura, é
    // ilustrado pelo tema mesmo assim.
    //
    // Do lado do provedor não há erro; do lado do card, sim: a imagem era
    // apresentada como retrato do lugar. Agora ela é apresentada pelo que
    // é — ilustração escolhida sob o filtro da busca —, no alt para quem
    // usa leitor de tela e na legenda para quem vê o card.
    LEGENDA_FOTO: 'Foto ilustrativa',

    // Rótulo em português do filtro que o provedor aplicou. 'popular' não
    // entra: sem tema declarado, não há o que explicar ao viajante.
    //
    // 'beaches' segue aqui de propósito. O rótulo traduz o que o PROVEDOR
    // devolveu em _meta.interests, e não o que a Benetrip decide mandar: se
    // o valor voltar a ser usado, o card explica em vez de calar.
    INTERESSE_FOTO_LABELS: {
        beaches: 'praias',
        outdoors: 'natureza',
        museums: 'museus',
    },

    temaDaFoto() {
        return this.INTERESSE_FOTO_LABELS[this.state.interesseBusca] || '';
    },

    legendaFotoTexto() {
        const tema = this.temaDaFoto();
        return tema ? `${this.LEGENDA_FOTO} · ${tema}` : this.LEGENDA_FOTO;
    },

    imagemHtml(d, variante) {
        const url = this.safeHref(d.image);
        const src = url || this.IMAGEM_FALLBACK;
        const semFoto = url ? '' : ' destino-imagem-fallback';
        const lugar = this.esc(`${d.name || 'Destino'}${d.country ? ', ' + d.country : ''}`);
        const tema = this.temaDaFoto();
        const alt = tema
            ? `Imagem ilustrativa de ${lugar}, escolhida pelo filtro de ${this.esc(tema)}`
            : `Imagem ilustrativa de ${lugar}`;
        const explicacao = tema
            ? `Foto escolhida pelo buscador sob o filtro de ${tema} da sua busca. Pode não retratar ${d.name || 'o destino'}.`
            : 'Foto do buscador de destinos. Pode não retratar o destino.';
        const legenda = url
            ? `<span class="destino-imagem-legenda" title="${this.esc(explicacao)}">${this.esc(this.legendaFotoTexto())}</span>`
            : '';
        return `<div class="destino-imagem-wrapper destino-imagem-${variante}">
                    <img class="destino-imagem${semFoto}" src="${src}" alt="${alt}"
                         loading="lazy" decoding="async"
                         onerror="this.onerror=null;this.src='${this.IMAGEM_FALLBACK}';this.classList.add('destino-imagem-fallback');this.parentNode.classList.add('sem-foto')">
                    ${legenda}
                </div>`;
    },

    // ================================================================
    // ONDE FICA, DE FATO
    //
    // Nome de cidade se repete pelo mundo e o aeroporto da tarifa pode
    // servir uma cidade vizinha: "São Petersburgo, Estados Unidos" com
    // aeroporto TPA é St. Petersburg, na Flórida, atendida pelo aeroporto
    // de Tampa — nada disso é dedutível do nome. O provedor já devolve a
    // coordenada do destino; o card entrega esse link e a dúvida acaba em
    // um toque.
    //
    // A leitura da coordenada é a mesma de api/_lib/destination-identity.js
    // e a duplicação é intencional: aquele módulo é ESM de servidor e esta
    // é uma página de navegador. Array é recusado nos dois lados, porque
    // [lat,lon] e [lon,lat] são indistinguíveis e o erro joga o ponto no
    // oceano.
    // ================================================================
    coordenadaDe(d) {
        const c = d && d.coordinates;
        if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
        const lat = Number(c.latitude !== undefined ? c.latitude : c.lat);
        const lon = Number(c.longitude !== undefined ? c.longitude : (c.lng !== undefined ? c.lng : c.lon));
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
        if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
        if (lat === 0 && lon === 0) return null;
        return `${lat.toFixed(4)},${lon.toFixed(4)}`;
    },

    mapaHtml(d) {
        const coord = this.coordenadaDe(d);
        const consulta = coord || `${d.name || ''} ${d.country || ''}`.trim();
        if (!consulta) return '';
        const href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`;
        // Sem coordenada o link é uma BUSCA por nome, e o rótulo diz isso:
        // "ver onde fica" prometeria uma precisão que não temos.
        const rotulo = coord ? 'Ver no mapa onde fica' : 'Procurar no mapa';
        return `<a class="destino-mapa" href="${this.esc(href)}" target="_blank" rel="noopener nofollow">📍 ${rotulo}</a>`;
    },

    // O par destino/aeroporto é conferido no servidor
    // (api/_lib/destination-identity.js). Quando o voo pousa em outro país,
    // isso muda fronteira, documento e trajeto: precisa estar no card, não
    // só no log do servidor.
    aeroportoOutroPaisHtml(d) {
        const id = d && d._identidade;
        if (!id || !id.aeroportoEmOutroPais || !id.paisAeroporto) return '';
        const iata = this.esc(id.aeroporto || '');
        const pais = this.esc(id.paisAeroporto);
        const destino = this.esc(d.name || 'o destino');
        return `<div class="destino-outro-pais">🛬 O voo pousa em ${iata}, que fica em ${pais}. O trecho até ${destino} é por conta própria e não está no preço.</div>`;
    },

    // Sugestão abaixo do teto: a diferença é dinheiro que fica com o
    // viajante, não sinal de que a busca ficou aquém. O orçamento do
    // formulário é o da PASSAGEM, então a sobra é apresentada como o que
    // resta para o resto da viagem.
    //
    // Diferenças pequenas não ganham destaque: um card anunciando "R$ 40
    // abaixo do orçamento" vira ruído em vez de informação.
    ECONOMIA_MINIMA_PCT: 0.08,

    economiaHtml(d) {
        const { orcamento, moeda } = this.state.formData;
        const preco = d.flight?.price || 0;
        if (!orcamento || orcamento <= 0 || preco <= 0 || preco >= orcamento) return '';

        const sobra = orcamento - preco;
        if (sobra < orcamento * this.ECONOMIA_MINIMA_PCT) return '';

        const pct = Math.round((sobra / orcamento) * 100);
        return `<div class="destino-economia">
                    💰 <strong>${this.formatarPreco(sobra, moeda)} abaixo do seu limite de passagem</strong>
                    <span class="economia-detalhe">${pct}% do orçamento sobra para hotel, passeios e comida</span>
                </div>`;
    },

    duracaoVooTxt(d) {
        const durMin = d.flight?.flight_duration_minutes || 0;
        if (durMin <= 0) return '';
        return `${Math.floor(durMin / 60)}h${String(durMin % 60).padStart(2, '0')} de voo`;
    },

    // "Direto" qualifica o voo ATÉ O AEROPORTO, não a chegada ao destino
    // turístico. O aeroporto usado no preço fica sempre visível.
    //
    // A disclosure de aeroporto JÁ abre com esse trecho ("Voo direto até
    // PUJ"), então uma linha separada repetia a frase inteira — era a
    // duplicata que aparecia no card. Aqui o trecho sai uma vez só: dentro
    // da disclosure quando há aeroporto, em linha própria quando não há.
    vooHtml(d, lugaresNoMesmoAeroporto = 0) {
        const iata = String(d.primary_airport || '').toUpperCase();
        const dur = this.duracaoVooTxt(d);
        const linhaDuracao = dur ? `<div class="flight-info">⏱️ ${this.esc(dur)}</div>` : '';

        if (iata && window.BenetripUI) {
            const disclosure = window.BenetripUI.aeroportoDisclosureHtml({
                destino: d.name,
                aeroporto: iata,
                paradas: d.flight?.stops || 0,
                lugaresNoMesmoAeroporto,
                deslocamento: d.deslocamento || null,
            });
            if (disclosure) return `${disclosure}${linhaDuracao}`;
        }

        const stops = d.flight?.stops || 0;
        const trecho = stops === 0 ? 'Voo direto' : stops === 1 ? 'Voo com 1 parada' : `Voo com ${stops} paradas`;
        return `<div class="flight-info">✈️ ${this.esc(trecho)}${dur ? ` · ⏱️ ${this.esc(dur)}` : ''}</div>`;
    },

    // Companhia que o provedor devolveu para esta tarifa. Com escala, os
    // trechos podem ser operados por empresas diferentes e vem só uma.
    ciaHtml(d) {
        const cia = String(d.flight?.airline_name || '').trim();
        if (!cia) return '';
        return `<div class="destino-cia">🛫 ${this.esc(cia)}</div>`;
    },

    COMPANHIA_LABELS: {
        0: { emoji: '🧳', texto: 'Sozinho(a)' },
        1: { emoji: '❤️', texto: 'Viagem romântica' },
        2: { emoji: '👨‍👩‍👧‍👦', texto: 'Em família' },
        3: { emoji: '🎉', texto: 'Com amigos' }
    },
    PREFERENCIAS_LABELS: {
        'relax':    { emoji: '🌊', texto: 'Relax total' },
        'aventura': { emoji: '🏔️', texto: 'Aventura e emoção' },
        'cultura':  { emoji: '🏛️', texto: 'Cultura e história' },
        'urbano':   { emoji: '🏙️', texto: 'Agito urbano' }
    },
    COMPANHIA_API_MAP: {
        0: 'Viajando sozinho(a)',
        1: 'Viagem romântica (casal)',
        2: 'Viagem em família',
        3: 'Viagem com amigos'
    },
    PREFERENCIAS_API_MAP: {
        'relax': 'Relaxamento, praias, descanso e natureza tranquila',
        'aventura': 'Aventura, trilhas, esportes radicais e natureza selvagem',
        'cultura': 'Cultura, museus, história, gastronomia e arquitetura',
        'urbano': 'Agito urbano, vida noturna, compras e experiências cosmopolitas'
    },
    getPreferenciasDescricao(prefArray) {
        if (!prefArray || prefArray.length === 0) return 'Não informado';
        return prefArray
            .map(p => this.PREFERENCIAS_API_MAP[p] || p)
            .join(' + ');
    },
    getPreferenciasResumo(prefArray) {
        if (!prefArray || prefArray.length === 0) return { emoji: '🎯', texto: 'Não informado' };
        const partes = prefArray.map(p => this.PREFERENCIAS_LABELS[p] || { emoji: '🎯', texto: p });
        return {
            emoji: partes.map(p => p.emoji).join(''),
            texto: partes.map(p => p.texto).join(' + ')
        };
    },
    _protoVarint(n) {
        const bytes = [];
        let v = n >>> 0;
        while (v > 127) {
            bytes.push((v & 0x7f) | 0x80);
            v >>>= 7;
        }
        bytes.push(v & 0x7f);
        return bytes;
    },
    _protoTag(fieldNumber, wireType) {
        return this._protoVarint((fieldNumber << 3) | wireType);
    },
    _protoVarintField(fieldNumber, value) {
        return [...this._protoTag(fieldNumber, 0), ...this._protoVarint(value)];
    },
    _protoStringField(fieldNumber, str) {
        const encoded = new TextEncoder().encode(str);
        return [
            ...this._protoTag(fieldNumber, 2),
            ...this._protoVarint(encoded.length),
            ...encoded
        ];
    },
    _protoMessageField(fieldNumber, messageBytes) {
        return [
            ...this._protoTag(fieldNumber, 2),
            ...this._protoVarint(messageBytes.length),
            ...messageBytes
        ];
    },
    _toBase64Url(bytes) {
        const binary = String.fromCharCode(...bytes);
        return btoa(binary)
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');
    },
    _buildAirport(iataCode) {
        return [
            ...this._protoVarintField(1, 1),
            ...this._protoStringField(2, iataCode)
        ];
    },
    _buildFlightLeg(date, originIata, destIata) {
        return [
            ...this._protoStringField(2, date),
            ...this._protoMessageField(13, this._buildAirport(originIata)),
            ...this._protoMessageField(14, this._buildAirport(destIata))
        ];
    },
    _buildTfsParam(originIata, destIata, departDate, returnDate) {
        const tfsBytes = [
            ...this._protoVarintField(1, 28),
            ...this._protoVarintField(2, 2),
            ...this._protoMessageField(3, this._buildFlightLeg(departDate, originIata, destIata)),
            ...this._protoMessageField(3, this._buildFlightLeg(returnDate, destIata, originIata)),
            ...this._protoVarintField(14, 1)
        ];
        return this._toBase64Url(tfsBytes);
    },
    _buildTfuParam(adults, children, infantsOnLap) {
        const innerBytes = [
            ...this._protoVarintField(1, adults),
            ...this._protoVarintField(2, children),
            ...this._protoVarintField(3, infantsOnLap)
        ];
        const outerBytes = this._protoMessageField(2, innerBytes);
        return this._toBase64Url(outerBytes);
    },
    _getGoogleCurrency(moeda) {
        const map = { 'BRL': 'BRL', 'USD': 'USD', 'EUR': 'EUR' };
        return map[moeda] || 'BRL';
    },
    _getGoogleLocale(moeda) {
        const map = { 'BRL': 'pt-BR', 'USD': 'en', 'EUR': 'en' };
        return map[moeda] || 'pt-BR';
    },
    _getGoogleGl(moeda) {
        const map = { 'BRL': 'br', 'USD': 'us', 'EUR': 'de' };
        return map[moeda] || 'br';
    },
    buildGoogleFlightsUrl(originIata, destIata, departDate, returnDate, adults, children, infants, currency) {
        // v5.0: módulo compartilhado — codifica TODOS os aeroportos de uma
        // origem agregada (em vez de fixar o primeiro) e o aeroporto real
        // da tarifa quando conhecido
        if (typeof BenetripFlightLinks !== 'undefined') {
            const url = BenetripFlightLinks.buildUrl({
                origins: originIata, destinations: destIata,
                departDate, returnDate, adults, children, infants, currency,
            });
            if (url) return url;
        }
        if (Array.isArray(originIata)) originIata = originIata[0];
        const tfs = this._buildTfsParam(originIata, destIata, departDate, returnDate);
        const tfu = this._buildTfuParam(adults, children, infants);
        const curr = this._getGoogleCurrency(currency);
        const hl = this._getGoogleLocale(currency);
        const gl = this._getGoogleGl(currency);
        const params = new URLSearchParams();
        params.set('tfs', tfs);
        params.set('tfu', tfu);
        params.set('curr', curr);
        params.set('hl', hl);
        params.set('gl', gl);
        const url = `https://www.google.com/travel/flights/search?${params.toString()}`;
        this.log('✈️ Google Flights URL:', {
            origin: originIata,
            destination: destIata,
            dates: `${departDate} → ${returnDate}`,
            passengers: `${adults}A ${children}C ${infants}I`,
            currency: curr,
            url: url
        });
        return url;
    },
    getOrigemIataParaGoogleFlights() {
        const origem = this.state.formData.origem;

        // v4.5.6: origem agregada → código de cidade do Google (/m/022pfm
        // para São Paulo), que cobre todos os aeroportos dela. É o que o
        // próprio Google Voos usa; com os aeroportos repetidos no trecho
        // (GRU, CGH, VCP) o link abria sem origem nem destino.
        if (origem.isCityCode && typeof BenetripFlightLinks !== 'undefined') {
            const { codes } = BenetripFlightLinks.resolveAirports(origem, null);
            if (codes.length > 0) {
                this.log(`🏙️ Origem agrupada: ${origem.displayCode} → ${codes.join(', ')} no Google Voos`);
                return codes;
            }
        }
        if (origem.isCityCode && origem.aeroportosIncluidos && origem.aeroportosIncluidos.length > 0) {
            this.log(`🏙️ Origem agrupada: ${origem.displayCode} → usando ${origem.aeroportosIncluidos.join(', ')} para Google Flights`);
            return origem.aeroportosIncluidos;
        }

        return origem.code;
    },
    // ================================================================
    // v4.5.1 FIX: Montar origemGeo — envia se tiver QUALQUER info de país
    // Antes exigia kgmid_pais ou continente (que podem não existir no JSON para cidades agrupadas)
    // Agora basta ter country ou countryCode (que SEMPRE existem no JSON)
    // ================================================================
    _buildOrigemGeo() {
        const o = this.state.formData.origem;
        if (!o) return undefined;
        // v4.5.1 FIX: Condição ampliada — country e countryCode sempre existem no JSON
        if (o.country || o.countryCode || o.kgmid_pais || o.continente) {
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
    async buscarDestinos() {
        const inicio = Date.now();
        const A = typeof BenetripAnalytics !== 'undefined' ? BenetripAnalytics : null;
        const { formData } = this.state;
        // Analytics sem dado pessoal: nada de observações, origem textual ou
        // orçamento exato — só o formato da busca
        A?.searchSubmitted('descobrir-destinos', {
            escopo: formData.escopoDestino,
            passageiros: formData.numPessoas,
            com_criancas: (formData.criancas || 0) + (formData.bebes || 0) > 0,
            noites: this.calcularNoites(formData.dataIda, formData.dataVolta),
            tem_observacoes: Boolean(formData.observacoes),
        });

        try {
            this.mostrarLoading();
            // Sinal da busca anterior não vale para esta
            this.state.observacoesUsadas = null;
            this.state.pedido = null;

            this.atualizarProgresso(15, '🔍 Buscando destinos pelo mundo...');
            const destinosDisponiveis = await this.buscarDestinosAPI();

            if (!destinosDisponiveis || destinosDisponiveis.length === 0) {
                throw new Error('Nenhum destino encontrado');
            }

            this.atualizarProgresso(40, '💰 Filtrando pelo seu orçamento...');
            const filtro = this.filtrarDestinos(destinosDisponiveis);

            if (filtro.cenario === 'nenhum') {
                this.atualizarProgresso(100, '😕 Nenhum destino encontrado...');
                await this.delay(500);
                A?.emptyResult('descobrir-destinos', {
                    escopo: formData.escopoDestino,
                    acima_orcamento: (filtro.acimaOrcamento || []).length,
                });
                this.mostrarSemResultados(filtro.acimaOrcamento || []);
                return;
            }
            const destinosParaRanking = filtro.destinos;
            this.log(`📋 Cenário: ${filtro.cenario} | ${destinosParaRanking.length} destinos para ranking`);
            
            this.atualizarProgresso(60, '🤖 Tripinha analisando destinos...');
            const ranking = await this.ranquearDestinosAPI(destinosParaRanking, filtro.cenario);
            
            this.atualizarProgresso(80, '✈️ Gerando links do Google Flights...');
            const destinosComLinks = this.gerarLinksGoogleFlights(ranking);
            
            this.state.resultados = destinosComLinks;
            
            this.atualizarProgresso(100, '🎉 Pronto!');
            await this.delay(500);
            A?.searchCompleted('descobrir-destinos', {
                duracaoMs: Date.now() - inicio,
                resultados: destinosParaRanking.length,
                escopo: formData.escopoDestino,
                flexivel: false,
            });
            this.mostrarResultados(destinosComLinks, filtro.cenario, filtro.mensagem);

        } catch (erro) {
            this.error('Erro:', erro);
            A?.searchFailed('descobrir-destinos', {
                duracaoMs: Date.now() - inicio,
                motivo: (erro.message || 'desconhecido').slice(0, 60),
            });
            this.mostrarErroRecuperavel(erro.message);
        }
    },

    // Erro recuperável: mantém o formulário preenchido e oferece nova
    // tentativa, em vez do alert() que só sumia com a mensagem
    mostrarErroRecuperavel(mensagem) {
        this.esconderLoading();
        const container = document.getElementById('form-container');
        let painel = document.getElementById('erro-busca');
        if (!painel) {
            painel = document.createElement('div');
            painel.id = 'erro-busca';
            painel.className = 'erro-busca';
            container.insertBefore(painel, container.firstChild);
        }
        painel.innerHTML = `
            <div class="erro-busca-titulo">A busca não completou</div>
            <p class="erro-busca-msg">${mensagem || 'Não conseguimos falar com o buscador de preços agora.'}</p>
            <p class="erro-busca-dica">Seus dados continuam preenchidos abaixo. Você pode tentar de novo.</p>
            <button type="button" class="btn-tentar-novamente" onclick="BenetripDiscovery.tentarNovamente()">Tentar novamente</button>
        `;
        painel.style.display = 'block';
        painel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },

    async tentarNovamente() {
        const painel = document.getElementById('erro-busca');
        if (painel) painel.style.display = 'none';
        await this.buscarDestinos();
    },
    // ================================================================
    // v4.5: buscarDestinosAPI envia origemGeo ao backend
    // ================================================================
    async buscarDestinosAPI() {
        const origem = this.state.formData.origem;
        const origemParaAPI = origem.code;
        
        this.log(`🏙️ Origem: ${origem.displayCode} → enviando código: ${origemParaAPI}`);
        
        // v4.5: Montar body com origemGeo
        // v4.5.1: _buildOrigemGeo() agora sempre retorna dados se country disponível
        const origemGeo = this._buildOrigemGeo();
        this.log(`🌍 origemGeo enviado:`, origemGeo || '(nenhum)');
        
        const requestBody = {
            origem: origemParaAPI,
            dataIda: this.state.formData.dataIda,
            dataVolta: this.state.formData.dataVolta,
            preferencias: this.state.formData.preferenciasArray,
            moeda: this.state.formData.moeda,
            escopoDestino: this.state.formData.escopoDestino,
            origemGeo: origemGeo
        };
        
        const response = await fetch('/api/search-destinations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Erro na API');
        }
        
        const data = await response.json();
        // A foto de cada destino vem ilustrada pelo filtro temático da busca:
        // guardar o filtro é o que permite ao card explicar por que a mesma
        // cidade troca de imagem quando a preferência muda.
        this.state.interesseBusca = data._meta?.interests || null;
        if (data._meta) {
            this.log('📊 Search:', {
                global: data._meta.sources.global,
                continente: data._meta.sources.continente,
                pais: data._meta.sources.pais,
                total: data.total,
                tempo: `${data._meta.totalTime}ms`,
                moeda: data._meta.currency || 'BRL',
                escopo: data._meta.escopoDestino || 'todos',
                interesse: data._meta.interests || 'popular',
                origemTipo: data._meta.origemTipo || 'iata'
            });
        }
        return data.destinations;
    },
    // ================================================================
    // v5.0: ORÇAMENTO É TETO, NÃO VALOR-ALVO
    // preço válido <= orçamento máximo. Nunca descarta uma opção por
    // ser barata demais (as faixas 80-100% / 60-100% foram removidas).
    // Quando nada cabe no teto, devolve as opções mais próximas acima
    // do orçamento em lista SEPARADA (não misturada ao resultado).
    // ================================================================
    // Limite prático de destinos enviados ao ranking: o LLM recebe a
    // lista inteira no prompt, e cada linha custa ~122 caracteres.
    MAX_DESTINOS_RANKING: 60,

    // Mesmas bandas de 10% usadas por faixaOrcamento() em
    // api/_lib/flight-quality.js. A duplicação é intencional: aquele
    // módulo é ESM de servidor e esta é uma página de navegador. Se a
    // largura da banda mudar lá, muda aqui.
    BANDAS_ORCAMENTO: 10,

    faixaDoPreco(preco, orcamento) {
        if (!orcamento || orcamento <= 0 || !preco || preco <= 0) return null;
        const razao = Math.min(preco / orcamento, 1);
        return Math.min(this.BANDAS_ORCAMENTO - 1, Math.floor(razao * this.BANDAS_ORCAMENTO));
    },

    // ================================================================
    // AMOSTRAGEM POR FAIXA DE ORÇAMENTO
    //
    // O corte para o ranking pegava os N mais baratos. Enquanto o score
    // premiava barateza isso concordava com o ranqueador; agora contradiz:
    // com teto de R$ 12.000 e 116 destinos elegíveis, tudo acima de
    // R$ 6.400 era descartado ANTES de qualquer ordenação — justamente a
    // ponta que o ranking passou a preferir.
    //
    // Aqui as vagas são distribuídas entre as bandas de orçamento, uma por
    // vez, começando pela mais alta. Bandas com poucos destinos não
    // desperdiçam vaga: o rodízio continua enquanto houver candidatos e
    // espaço. O custo em tokens do prompt não muda, porque o número de
    // linhas continua o mesmo.
    //
    // Dentro de uma banda os preços variam no máximo 10%, então o critério
    // de desempate é logístico: menos escalas primeiro e, aí sim, o que
    // aproveita mais o orçamento.
    // ================================================================
    amostrarPorFaixa(dentro, orcamento, max) {
        if (dentro.length <= max) return dentro.slice();
        if (!orcamento || orcamento <= 0) return dentro.slice(0, max);

        const porBanda = new Map();
        for (const d of dentro) {
            const banda = this.faixaDoPreco(d.flight?.price, orcamento);
            if (banda === null) continue;
            if (!porBanda.has(banda)) porBanda.set(banda, []);
            porBanda.get(banda).push(d);
        }
        if (porBanda.size === 0) return dentro.slice(0, max);

        for (const fila of porBanda.values()) {
            fila.sort((a, b) =>
                ((a.flight?.stops || 0) - (b.flight?.stops || 0)) ||
                ((b.flight?.price || 0) - (a.flight?.price || 0))
            );
        }

        // Rodízio do teto para baixo: sobras de vaga ficam com as bandas
        // altas, que são as que o corte antigo eliminava.
        const bandas = [...porBanda.keys()].sort((a, b) => b - a);
        const escolhidos = [];
        let avancou = true;
        while (escolhidos.length < max && avancou) {
            avancou = false;
            for (const banda of bandas) {
                if (escolhidos.length >= max) break;
                const fila = porBanda.get(banda);
                if (fila.length > 0) {
                    escolhidos.push(fila.shift());
                    avancou = true;
                }
            }
        }

        return escolhidos.sort((a, b) => (a.flight?.price || 0) - (b.flight?.price || 0));
    },
    filtrarDestinos(destinos) {
        const { orcamento, moeda } = this.state.formData;
        const simbolo = this.getSimbolo(moeda);
        const comPreco = destinos.filter(d => (d.flight?.price || 0) > 0);

        if (comPreco.length === 0) {
            this.log('❌ Nenhum destino com preço disponível');
            return { cenario: 'nenhum', destinos: [], mensagem: '', acimaOrcamento: [] };
        }
        if (!orcamento) {
            return { cenario: 'ideal', destinos: comPreco.slice(0, this.MAX_DESTINOS_RANKING), mensagem: '', acimaOrcamento: [] };
        }

        const dentro = comPreco
            .filter(d => d.flight.price <= orcamento)
            .sort((a, b) => a.flight.price - b.flight.price);

        if (dentro.length > 0) {
            this.log(`✅ ${dentro.length} destino(s) dentro do teto de ${simbolo} ${orcamento.toLocaleString('pt-BR')}`);
            const poucos = dentro.length < 5;
            const mensagem = poucos
                ? `🐕 A Tripinha encontrou ${dentro.length === 1 ? '1 destino' : `${dentro.length} destinos`} dentro do seu orçamento de ${simbolo} ${orcamento.toLocaleString('pt-BR')}. ${dentro.length === 1 ? 'É uma ótima opção!' : 'Confira!'}`
                : '';

            // A mensagem e o cenário olham TODOS os destinos elegíveis; a
            // amostragem decide apenas quais vão ao ranqueador.
            const amostra = this.amostrarPorFaixa(dentro, orcamento, this.MAX_DESTINOS_RANKING);
            if (amostra.length < dentro.length) {
                const precos = amostra.map(d => d.flight.price);
                this.log(`🎚️ Amostragem por faixa: ${amostra.length} de ${dentro.length} enviados ao ranking (${simbolo} ${Math.min(...precos).toLocaleString('pt-BR')} a ${simbolo} ${Math.max(...precos).toLocaleString('pt-BR')})`);
            }

            return {
                cenario: poucos ? 'abaixo' : 'ideal',
                destinos: amostra,
                mensagem,
                acimaOrcamento: []
            };
        }

        // Nada dentro do teto: separa as opções mais próximas acima do
        // orçamento, com diferença em valor e percentual, para exibição
        // em seção própria (nunca misturadas ao resultado principal).
        const acima = comPreco
            .filter(d => d.flight.price > orcamento)
            .sort((a, b) => a.flight.price - b.flight.price)
            .slice(0, 5)
            .map(d => ({
                ...d,
                _acimaOrcamento: {
                    diferenca: Math.round(d.flight.price - orcamento),
                    percentual: Math.round(((d.flight.price - orcamento) / orcamento) * 100),
                }
            }));
        this.log(`❌ Nenhum destino dentro do orçamento — ${acima.length} opção(ões) acima para exibir separadamente`);
        return { cenario: 'nenhum', destinos: [], mensagem: '', acimaOrcamento: acima };
    },
    // ================================================================
    // O selo "Curadoria da Tripinha" afirma que a IA escolheu os destinos.
    // A checagem antiga comparava com 'fallback_price', string que a API
    // deixou de emitir quando o fallback passou a ser 'fallback_quality':
    // o selo aparecia em TODA busca, inclusive nas semanas em que a cota da
    // Cerebras estava estourada e nenhum modelo rodou. Agora o teste é pelo
    // prefixo, que cobre qualquer marcador de fallback presente ou futuro.
    // ================================================================
    houveCuradoria(model) {
        return Boolean(model) && !String(model).startsWith('fallback');
    },
    calcularNoites(dataIda, dataVolta) {
        const ida = new Date(dataIda);
        const volta = new Date(dataVolta);
        return Math.ceil((volta - ida) / (1000 * 60 * 60 * 24));
    },
    async ranquearDestinosAPI(destinos, cenario) {
        const { formData } = this.state;
        const noites = this.calcularNoites(formData.dataIda, formData.dataVolta);
        let companhiaDesc = this.COMPANHIA_API_MAP[formData.companhia] || 'Não informado';
        if (formData.companhia === 2) {
            const parts = [`${formData.adultos} adulto(s)`];
            if (formData.criancas > 0) parts.push(`${formData.criancas} criança(s) de 2-11 anos`);
            if (formData.bebes > 0) parts.push(`${formData.bebes} bebê(s) de 0-1 ano`);
            companhiaDesc = `Viagem em família: ${parts.join(', ')}`;
        }
        const response = await fetch('/api/rank-destinations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                destinos: destinos,
                preferencias: this.getPreferenciasDescricao(formData.preferenciasArray),
                companhia: companhiaDesc,
                numPessoas: formData.numPessoas,
                adultos: formData.adultos,
                criancas: formData.criancas,
                bebes: formData.bebes,
                noites: noites,
                orcamento: formData.orcamento,
                moeda: formData.moeda,
                dataIda: formData.dataIda,
                dataVolta: formData.dataVolta,
                cenario: cenario || 'ideal',
                observacoes: formData.observacoes || ''
            })
        });
        
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || 'Erro no ranking');
        }
        
        const ranking = await response.json();
        // Só `true` conta como usado: resposta sem o campo é resposta que não
        // garante ter lido as observações, e nesse caso a tela não afirma que leu.
        this.state.observacoesUsadas = ranking._observacoesUsadas === true;
        this.state.pedido = ranking._pedido || null;
        if (ranking._model) {
            this.log(`🤖 Modelo: ${ranking._model} | Analisados: ${ranking._totalAnalisados}`);
        }
        // O log acima existia e não bastou: "Modelo: fallback_quality" se lê
        // como um modelo que rodou. A API só manda `_motivo` quando a IA não
        // entrou, e é esse motivo que transforma o log em diagnóstico.
        if (!this.houveCuradoria(ranking._model)) {
            console.warn(`[Benetrip] Ranking sem IA (${ranking._model || 'sem modelo'})${ranking._motivo ? `: ${ranking._motivo}` : ''}`);
        }
        if (formData.observacoes && !this.state.observacoesUsadas) {
            this.log('⚠️ Observações não entraram no ranking (fallback determinístico)');
        }
        return ranking;
    },
    // ================================================================
    // SAZONALIDADE COM GROUNDING (P0)
    //
    // O ranking é determinístico (preço, teto, escalas, duração). A adequação
    // à época é uma etapa SEPARADA e verificada externamente: consultamos
    // apenas os destinos que vão aparecer na tela, em paralelo, depois de os
    // resultados já estarem renderizados.
    //
    // Se o serviço falhar, a Descoberta continua funcionando com preço,
    // escalas e duração — só a alegação sazonal é omitida.
    // ================================================================
    async validarSazonalidade(ranking) {
        const { dataIda } = this.state.formData;
        if (!dataIda) return;
        const mes = parseInt(dataIda.split('-')[1], 10);
        if (!(mes >= 1 && mes <= 12)) return;

        const exibidos = [ranking.top_destino, ...(ranking.alternativas || []), ranking.surpresa].filter(Boolean);
        if (exibidos.length === 0) return;

        try {
            const resp = await fetch('/api/seasonality', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mes,
                    destinos: exibidos.map(d => ({ destino: d.name, pais: d.country })),
                }),
            });
            if (!resp.ok) return;
            const data = await resp.json();
            if (!data.success || !Array.isArray(data.resultados)) return;

            const porDestino = new Map();
            data.resultados.forEach(r => {
                if (r && r.destination) porDestino.set(String(r.destination).toLowerCase(), r);
            });
            this.state.sazonalidade = porDestino;
            this.log(`🗓️ Sazonalidade: ${data._meta?.verificados ?? 0}/${data._meta?.validados ?? 0} verificados`);
            this.atualizarBlocosSazonalidade();
        } catch (err) {
            this.log(`⚠️ Sazonalidade indisponível: ${err.message}`);
        }
    },

    // Bloco exibido em cada card. Enquanto a verificação não chega (ou quando
    // ela não encontra fonte), o texto da IA sobre a época NÃO é apresentado
    // como fato: ou fica marcado como não verificado, ou é omitido.
    gerarBlocoSazonalidade(d) {
        const info = this.state.sazonalidade?.get(String(d.name || '').toLowerCase());
        const chave = this.esc(String(d.name || ''));

        if (info && info.status === 'verified' && info.summary) {
            const fonte = window.BenetripUI
                ? window.BenetripUI.fonteHtml(info.sourceName, info.sourceUrl)
                : '';
            const alerta = info.suitability === 'low'
                ? '<span class="epoca-alerta">Época pouco favorável</span>'
                : '';
            const rodape = [alerta, fonte].filter(Boolean).join(' ');
            return `<div class="destino-epoca destino-epoca-verificada" data-sazonalidade="${chave}">
                📅 <strong>Nessas datas:</strong> ${this.esc(info.summary)}
                ${rodape ? `<span class="epoca-rodape">${rodape}</span>` : ''}
            </div>`;
        }

        if (info && info.status === 'conflicting_sources') {
            const fonte = window.BenetripUI ? window.BenetripUI.fonteHtml(info.sourceName, info.sourceUrl) : '';
            return `<div class="destino-epoca destino-epoca-conflito" data-sazonalidade="${chave}">
                📅 <strong>Nessas datas:</strong> ${this.esc(info.summary)}
                <span class="epoca-rodape">As fontes consultadas divergem sobre essa época. ${fonte}</span>
            </div>`;
        }

        // Sem verificação externa, a frase é atribuída à Tripinha em vez de
        // apresentada como dado apurado. A assinatura vai em linha própria:
        // colada na frente do texto, ela se fundia à frase.
        if (d.adequacao_epoca) {
            return `<div class="destino-epoca destino-epoca-nao-verificada" data-sazonalidade="${chave}">
                📅 <strong>Nessas datas:</strong> ${this.esc(d.adequacao_epoca)}
                <span class="epoca-rodape">Impressão da Tripinha</span>
            </div>`;
        }

        // A guarda do servidor descartou a frase da IA por afirmar fenômeno
        // sazonal sem fonte. O card não fica mudo: diz o que dá para dizer.
        if (d.adequacao_epoca_substituta) {
            return `<div class="destino-epoca destino-epoca-nao-verificada" data-sazonalidade="${chave}">
                📅 <strong>Nessas datas:</strong> ${this.esc(d.adequacao_epoca_substituta)}
            </div>`;
        }

        return `<div class="destino-epoca-slot" data-sazonalidade="${chave}"></div>`;
    },

    // Substitui os blocos já renderizados quando a verificação chega
    atualizarBlocosSazonalidade() {
        const exibidos = this.state.ultimoRanking;
        if (!exibidos) return;
        const todos = [exibidos.top_destino, ...(exibidos.alternativas || []), exibidos.surpresa].filter(Boolean);
        todos.forEach(d => {
            const chave = String(d.name || '');
            document.querySelectorAll(`[data-sazonalidade="${CSS.escape(chave)}"]`).forEach(el => {
                el.outerHTML = this.gerarBlocoSazonalidade(d);
            });
        });
    },

    gerarLinksGoogleFlights(ranking) {
        const { dataIda, dataVolta, adultos, criancas, bebes, moeda } = this.state.formData;
        const originIata = this.getOrigemIataParaGoogleFlights();
        
        const gerarLink = (d) => {
            if (!d?.primary_airport) return '#';
            return this.buildGoogleFlightsUrl(
                originIata,
                d.primary_airport,
                dataIda,
                dataVolta,
                adultos,
                criancas,
                bebes,
                moeda
            );
        };
        
        return {
            top_destino: { ...ranking.top_destino, link: gerarLink(ranking.top_destino) },
            alternativas: (ranking.alternativas || []).map(d => ({ ...d, link: gerarLink(d) })),
            surpresa: ranking.surpresa ? { ...ranking.surpresa, link: gerarLink(ranking.surpresa) } : null,
            _model: ranking._model,
            _motivo: ranking._motivo || null,
            _totalAnalisados: ranking._totalAnalisados,
            _poucosResultados: ranking._poucosResultados || false,
        };
    },
    mostrarLoading() {
        document.getElementById('form-container').style.display = 'none';
        document.getElementById('loading-container').style.display = 'block';
        document.getElementById('resultados-container').style.display = 'none';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    esconderLoading() {
        document.getElementById('loading-container').style.display = 'none';
        document.getElementById('form-container').style.display = 'block';
    },
    atualizarProgresso(pct, msg) {
        document.getElementById('progress-fill').style.width = `${pct}%`;
        document.getElementById('loading-message').textContent = msg;
    },
    delay(ms) {
        return new Promise(r => setTimeout(r, ms));
    },
    voltarAoFormulario(fromPopstate) {
        document.getElementById('resultados-container').style.display = 'none';
        document.getElementById('resultados-container').innerHTML = '';
        document.getElementById('form-container').style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        document.getElementById('progress-fill').style.width = '0%';
        
        this.state.viewingResults = false;
        
        if (!fromPopstate) {
            if (history.state && history.state.benetripView === 'results') {
                history.back();
            }
        }
        
        this.log('🔄 Voltou ao formulário com dados preservados');
    },
    gerarBotaoVoltarTopo() {
        return `
            <button class="btn-voltar-topo" onclick="BenetripDiscovery.voltarAoFormulario()">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 12H5"/>
                    <path d="M12 19l-7-7 7-7"/>
                </svg>
                Nova busca
            </button>
        `;
    },
    gerarResumoCriterios() {
        const { origem, companhia, adultos, criancas, bebes, numPessoas, preferenciasArray, escopoDestino, dataIda, dataVolta, moeda, orcamento, observacoes } = this.state.formData;
        const noites = this.calcularNoites(dataIda, dataVolta);
        const simbolo = this.getSimbolo(moeda);
        
        const comp = this.COMPANHIA_LABELS[companhia] || { emoji: '👤', texto: 'Não informado' };
        const pref = this.getPreferenciasResumo(preferenciasArray);
        
        const dataIdaBR = new Date(dataIda + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
        const dataVoltaBR = new Date(dataVolta + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
        let pessoasInfo = '';
        if (companhia === 0) {
            pessoasInfo = '1 adulto';
        } else if (companhia === 1) {
            pessoasInfo = '2 adultos';
        } else if (companhia === 2) {
            const parts = [`${adultos} adulto${adultos > 1 ? 's' : ''}`];
            if (criancas > 0) parts.push(`${criancas} criança${criancas > 1 ? 's' : ''}`);
            if (bebes > 0) parts.push(`${bebes} bebê${bebes > 1 ? 's' : ''}`);
            pessoasInfo = parts.join(', ');
        } else {
            pessoasInfo = `${numPessoas} adultos`;
        }
        
        const codeDisplay = origem.displayCode || origem.code;
        const origemDisplay = origem.airport 
            ? `${origem.name} · ${origem.airport} (${codeDisplay})`
            : `${origem.name} (${codeDisplay})`;
        const escopoLabel = escopoDestino === 'internacional' 
            ? '✈️ Apenas internacionais' 
            : escopoDestino === 'nacional'
            ? '🏠 Apenas nacionais'
            : '🗺️ Nacionais e internacionais';
        // O ranqueador pode ter caído no fallback determinístico (preço,
        // escalas e duração), que não lê as dicas. Listá-las aqui do mesmo
        // jeito nos dois casos apresenta como critério algo que não pesou na
        // escolha: quando não pesou, o card diz.
        const observacoesUsadas = this.state.observacoesUsadas === true;
        const ressalvaObservacoes = observacoesUsadas
            ? ''
            : `<span class="criterio-ressalva">⚠️ Desta vez a Tripinha não conseguiu levar suas dicas em conta: a busca caiu no modo automático, que ordena só por preço, escalas e duração do voo. Tente de novo para que elas contem na escolha.</span>`;
        // O viajante nomeou um país e a busca não trouxe nenhum destino de
        // lá. A trava não tem o que promover; o que resta é contar, em vez de
        // entregar outra coisa como se fosse o que ele pediu.
        const semDestino = (this.state.pedido?.paisesSemDestino || []);
        const avisoSemDestino = semDestino.length > 0
            ? `<span class="criterio-sem-destino">🗺️ Nenhum destino dentro do seu orçamento fica ${semDestino.length === 1 ? 'em' : 'nestes países:'} ${semDestino.map(p => this.esc(p)).join(', ')}. O que está abaixo é o melhor do resto da busca.</span>`
            : '';
        const observacoesItem = observacoes 
            ? `<div class="criterio-item${observacoesUsadas ? '' : ' criterio-item-ressalva'}" style="grid-column: 1 / -1;">
                    <span class="criterio-label">Suas dicas pra Tripinha</span>
                    <span class="criterio-valor">💬 "${this.esc(observacoes)}"</span>
                    ${ressalvaObservacoes}
                    ${avisoSemDestino}
               </div>`
            : '';
        return `
            <div class="criterios-resumo">
                <div class="criterios-titulo">
                    <span class="criterios-icon">🐕</span>
                    <span>A Tripinha buscou com base no seu perfil:</span>
                </div>
                <div class="criterios-grid">
                    <div class="criterio-item">
                        <span class="criterio-label">Saindo de</span>
                        <span class="criterio-valor">📍 ${origemDisplay}</span>
                    </div>
                    <div class="criterio-item">
                        <span class="criterio-label">Companhia</span>
                        <span class="criterio-valor">${comp.emoji} ${comp.texto} · ${pessoasInfo}</span>
                    </div>
                    <div class="criterio-item">
                        <span class="criterio-label">Estilo</span>
                        <span class="criterio-valor">${pref.emoji} ${pref.texto}</span>
                    </div>
                    <div class="criterio-item">
                        <span class="criterio-label">Destinos</span>
                        <span class="criterio-valor">${escopoLabel}</span>
                    </div>
                    <div class="criterio-item">
                        <span class="criterio-label">Período</span>
                        <span class="criterio-valor">📅 ${dataIdaBR} → ${dataVoltaBR} · ${noites} noites</span>
                    </div>
                    <div class="criterio-item">
                        <span class="criterio-label">Orçamento</span>
                        <span class="criterio-valor">💰 Até ${simbolo} ${orcamento.toLocaleString('pt-BR')} por pessoa (ida+volta)</span>
                    </div>
                    ${observacoesItem}
                </div>
            </div>
        `;
    },
    // ================================================================
    // v5.0: Seção separada "Opções um pouco acima do seu orçamento"
    // Mostra diferença em valor e percentual — nunca mistura essas
    // opções ao resultado principal.
    // ================================================================
    gerarSecaoAcimaOrcamento(acimaOrcamento) {
        if (!acimaOrcamento || acimaOrcamento.length === 0) return '';
        const { moeda, dataIda, dataVolta, adultos, criancas, bebes } = this.state.formData;
        const originIata = this.getOrigemIataParaGoogleFlights();
        const cards = acimaOrcamento.map(d => {
            const diff = d._acimaOrcamento || { diferenca: 0, percentual: 0 };
            const stops = d.flight?.stops || 0;
            const stopsTxt = stops === 0 ? 'Voo direto' : stops === 1 ? 'Voo com 1 parada' : `Voo com ${stops} paradas`;
            const link = d.primary_airport
                ? this.buildGoogleFlightsUrl(originIata, d.primary_airport, dataIda, dataVolta, adultos, criancas, bebes, moeda)
                : '#';
            return `
                <div class="destino-card destino-card-acima">
                    ${this.imagemHtml(d, 'alternativa')}
                    <h4>${this.esc(d.name)}${d.country ? ', ' + this.esc(d.country) : ''}</h4>
                    <div class="preco">${this.formatarPreco(d.flight.price, moeda)}</div>
                    <div class="preco-label">ida e volta por pessoa</div>
                    <div class="acima-diferenca">+ ${this.formatarPreco(diff.diferenca, moeda)} acima do orçamento (+${diff.percentual}%)</div>
                    <div class="flight-info">✈️ ${stopsTxt}</div>
                    ${this.ciaHtml(d)}
                    <a href="${this.safeHref(link)}" target="_blank" rel="noopener" class="btn-ver-voos btn-google-flights">Ver no Google Flights →</a>
                </div>`;
        }).join('');
        return `
            <div class="alternativas-section acima-orcamento-section">
                <h3>Opções um pouco acima do seu orçamento</h3>
                <p class="acima-orcamento-aviso">Nenhuma dessas cabe no valor que você definiu. Estão aqui só como referência, com a diferença indicada.</p>
                <div class="alternativas-grid">${cards}</div>
            </div>`;
    },
    mostrarSemResultados(acimaOrcamento = []) {
        const container = document.getElementById('resultados-container');
        const { orcamento, moeda, origem, escopoDestino } = this.state.formData;
        const simbolo = this.getSimbolo(moeda);
        const isInternacional = escopoDestino === 'internacional';
        const isNacional = escopoDestino === 'nacional';
        const codeDisplay = origem.displayCode || origem.code;
        this.pushResultsState();
        container.innerHTML = `
            ${this.gerarBotaoVoltarTopo()}
            <div class="sem-resultados">
                <img src="assets/images/tripinha/avatar-triste.png" alt="Tripinha triste" class="tripinha-triste" 
                     onerror="this.style.display='none'">
                <h2>Puxa, não encontrei destinos...</h2>
                <p class="sem-resultados-msg">
                    A Tripinha procurou por todo canto, mas não encontrou passagens 
                    ${isInternacional ? '<strong>internacionais</strong>' : isNacional ? '<strong>nacionais</strong>' : ''} 
                    saindo de <strong>${origem.name} (${codeDisplay})</strong> dentro do orçamento de 
                    <strong>${simbolo} ${orcamento?.toLocaleString('pt-BR') || '?'}</strong> para essas datas.
                </p>
                <div class="sem-resultados-dicas">
                    <h3>Dicas da Tripinha:</h3>
                    <div class="dica">💰 <strong>Aumente o orçamento:</strong> às vezes um pouco mais já abre muitas opções!</div>
                    <div class="dica">📅 <strong>Tente outras datas:</strong> viajar em dias de semana costuma sair mais barato.</div>
                    ${isInternacional ? '<div class="dica">🗺️ <strong>Inclua destinos nacionais:</strong> selecione "Tanto faz" para ver mais opções!</div>' : ''}
                    ${isNacional ? '<div class="dica">✈️ <strong>Inclua destinos internacionais:</strong> selecione "Tanto faz" para ver mais opções!</div>' : ''}
                    <div class="dica">📍 <strong>Mude a cidade de origem:</strong> aeroportos maiores costumam ter mais rotas e preços melhores.</div>
                    <div class="dica">🌍 <strong>Experimente outros estilos:</strong> pode revelar destinos menos óbvios!</div>
                </div>
                <button class="btn-submit btn-tentar-novamente" onclick="BenetripDiscovery.voltarAoFormulario()">
                    Ajustar Busca
                </button>
            </div>
            ${this.gerarSecaoAcimaOrcamento(acimaOrcamento)}
        `;
        document.getElementById('loading-container').style.display = 'none';
        container.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    mostrarResultados(destinos, cenario, mensagem) {
        if (typeof BenetripAutoSave !== 'undefined') {
            BenetripAutoSave.salvarBuscaDestinos(this.state.formData, destinos);
        }
        const container = document.getElementById('resultados-container');
        const { dataIda, dataVolta, moeda, numPessoas } = this.state.formData;
        const noites = this.calcularNoites(dataIda, dataVolta);
        
        this.pushResultsState();
        const formatPreco = (d) => this.formatarPreco(d.flight?.price || 0, moeda);
        
        // Quantos destinos exibidos usam o mesmo aeroporto: a mesma tarifa
        // pode servir lugares turísticos diferentes.
        const exibidos = [destinos.top_destino, ...(destinos.alternativas || []), destinos.surpresa].filter(Boolean);
        const porAeroporto = new Map();
        exibidos.forEach(d => {
            const code = String(d.primary_airport || '').toUpperCase();
            if (code) porAeroporto.set(code, (porAeroporto.get(code) || 0) + 1);
        });

        // Trecho aéreo + onde o aeroporto fica + onde o destino fica: três
        // coisas diferentes que o card precisa manter separadas.
        const vooHtml = (d) =>
            this.vooHtml(d, porAeroporto.get(String(d.primary_airport || '').toUpperCase()) || 0)
            + this.aeroportoOutroPaisHtml(d)
            + this.mapaHtml(d);
        // v5.0: transparência — adequação à época e ponto de atenção
        const epocaHtml = (d) => this.gerarBlocoSazonalidade(d);
        const negativoHtml = (d) => {
            if (!d.ponto_negativo) return '';
            return `<div class="destino-ponto-negativo">⚠️ <strong>Fique de olho:</strong> ${this.esc(d.ponto_negativo)}</div>`;
        };
        // O contador diz em quantas buscas o MESMO destino apareceu — é
        // corroboração da oferta, não julgamento sobre o lugar. "Alta
        // confiança" sugeria a segunda coisa; o rótulo agora nomeia a
        // primeira.
        const fonteBadge = (d) => {
            const count = d._source_count || 1;
            if (count < 2) return '';
            const classe = count >= 3 ? 'fonte-alta' : 'fonte-media';
            return `<span class="fonte-badge ${classe}" title="A mesma oferta apareceu em ${count} buscas independentes">✓ Preço visto em ${count} buscas</span>`;
        };
        const custoEstimado = (d) => {
            const passagem = d.flight?.price || 0;
            const hotelTotalQuarto = (d.avg_cost_per_night || 0) * noites;
            
            if (hotelTotalQuarto > 0) {
                const hotelPorPessoa = numPessoas > 1 
                    ? hotelTotalQuarto / numPessoas 
                    : hotelTotalQuarto;
                
                const custoTotal = passagem + hotelPorPessoa;
                
                let detalheTexto = `(voo + ${noites} noites hotel`;
                if (numPessoas > 1) {
                    detalheTexto += ` ÷ ${numPessoas} pessoas`;
                }
                detalheTexto += ')';
                
                return `<div class="custo-estimado">
                    <span class="custo-label">Estimativa total/pessoa:</span>
                    <span class="custo-valor">${this.formatarPreco(custoTotal, moeda)}</span>
                    <span class="custo-detalhe">${detalheTexto}</span>
                </div>`;
            }
            return '';
        };
        const comentarioHtml = (d) => {
            if (!d.comentario) return '';
            return `<div class="destino-comentario">${this.esc(d.comentario)}</div>`;
        };
        const dicaHtml = (d) => {
            if (!d.dica) return '';
            return `<div class="destino-dica"><span class="dica-icon">💡</span> ${this.esc(d.dica)}</div>`;
        };
        const totalExibidos = 1 
            + (destinos.alternativas?.length || 0) 
            + (destinos.surpresa ? 1 : 0);
        const poucosResultados = destinos._poucosResultados || totalExibidos < 5;
        let bannerPoucosResultados = '';
        if (poucosResultados) {
            bannerPoucosResultados = `
                <div class="resultado-banner banner-poucos-resultados">
                    <p>🐕 A Tripinha encontrou ${totalExibidos === 1 ? 'apenas 1 destino que se encaixa' : `apenas ${totalExibidos} destinos que se encaixam`} no seu perfil e orçamento. 
                    ${totalExibidos === 1 ? 'Mas é uma ótima opção!' : 'São poucas opções, mas todas combinam com o que você busca!'}
                    Experimente ajustar datas ou orçamento para mais resultados.</p>
                </div>
            `;
        }
        const googleFlightsBtnLabel = 'Buscar no Google Flights';
        const googleFlightsBtnIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle; margin-right: 4px;"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`;
        let alternativasHtml = '';
        if (destinos.alternativas && destinos.alternativas.length > 0) {
            alternativasHtml = `
                <div class="alternativas-section">
                    <h3>Outras Opções</h3>
                    <div class="alternativas-grid">
                        ${destinos.alternativas.map(d => `
                            <div class="destino-card">
                                ${this.imagemHtml(d, 'alternativa')}
                                ${fonteBadge(d)}
                                <h4>${this.esc(d.name)}${d.country ? ', ' + this.esc(d.country) : ''}</h4>
                                <div class="preco">${formatPreco(d)}</div>
                                <div class="preco-label">ida e volta por pessoa</div>
                                ${this.economiaHtml(d)}
                                ${vooHtml(d)}
                                ${this.ciaHtml(d)}
                                ${custoEstimado(d)}
                                <div class="descricao">${this.esc(d.razao || 'Boa opção!')}</div>
                                ${comentarioHtml(d)}
                                ${epocaHtml(d)}
                                ${negativoHtml(d)}
                                ${dicaHtml(d)}
                                <a href="${this.safeHref(d.link)}" target="_blank" rel="noopener" class="btn-ver-voos btn-google-flights">${googleFlightsBtnIcon} ${googleFlightsBtnLabel} →</a>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
        let surpresaHtml = '';
        if (destinos.surpresa) {
            surpresaHtml = `
                <div class="surpresa-card">
                    ${this.imagemHtml(destinos.surpresa, 'surpresa')}
                    <div class="badge">🎁 DESTINO SURPRESA</div>
                    ${fonteBadge(destinos.surpresa)}
                    <h3>${this.esc(destinos.surpresa.name)}${destinos.surpresa.country ? ', ' + this.esc(destinos.surpresa.country) : ''}</h3>
                    <div class="preco">${formatPreco(destinos.surpresa)}</div>
                    <div class="preco-label">ida e volta por pessoa</div>
                    ${this.economiaHtml(destinos.surpresa)}
                    ${vooHtml(destinos.surpresa)}
                    ${this.ciaHtml(destinos.surpresa)}
                    ${custoEstimado(destinos.surpresa)}
                    <div class="descricao">${this.esc(destinos.surpresa.razao || 'Descubra!')}</div>
                    ${comentarioHtml(destinos.surpresa)}
                    ${epocaHtml(destinos.surpresa)}
                    ${negativoHtml(destinos.surpresa)}
                    ${dicaHtml(destinos.surpresa)}
                    <a href="${this.safeHref(destinos.surpresa.link)}" target="_blank" rel="noopener" class="btn-ver-voos btn-google-flights">
                        ${googleFlightsBtnIcon} Descobrir no Google Flights ✈️
                    </a>
                </div>
            `;
        }
        const html = `
            ${this.gerarBotaoVoltarTopo()}
            ${this.gerarResumoCriterios()}
            <div class="resultado-header">
                <h1>${cenario === 'ideal' && !poucosResultados ? '🎉 Destinos Perfeitos!' : poucosResultados ? '✈️ Destinos Encontrados' : '✈️ Destinos Encontrados!'}</h1>
                <p class="resultado-subtitulo">
                    ${destinos._totalAnalisados ? `${destinos._totalAnalisados} destinos analisados` : ''}
                    ${this.houveCuradoria(destinos._model) ? ' · Curadoria da Tripinha 🐶' : ''}
                </p>
                <p class="resultado-google-flights-info">
                    🔗 Os links abrem diretamente no <strong>Google Flights</strong> com suas preferências pré-preenchidas
                </p>
            </div>
            ${bannerPoucosResultados}
            ${mensagem && !poucosResultados ? `
            <div class="resultado-banner ${cenario === 'abaixo' ? 'banner-aviso' : 'banner-info'}">
                <p>${mensagem}</p>
            </div>
            ` : ''}
            <div class="top-destino">
                ${this.imagemHtml(destinos.top_destino, 'top')}
                <div class="badge">${totalExibidos === 1 ? 'DESTINO ENCONTRADO' : 'MELHOR DESTINO PARA VOCÊ'}</div>
                ${fonteBadge(destinos.top_destino)}
                <h2>${this.esc(destinos.top_destino.name)}, ${this.esc(destinos.top_destino.country || '')}</h2>
                <div class="preco">${formatPreco(destinos.top_destino)}</div>
                <div class="preco-label">Passagem ida e volta por pessoa</div>
                ${this.economiaHtml(destinos.top_destino)}
                ${vooHtml(destinos.top_destino)}
                ${this.ciaHtml(destinos.top_destino)}
                ${custoEstimado(destinos.top_destino)}
                <div class="descricao">${this.esc(destinos.top_destino.razao || 'Perfeito para você!')}</div>
                ${comentarioHtml(destinos.top_destino)}
                ${epocaHtml(destinos.top_destino)}
                ${negativoHtml(destinos.top_destino)}
                ${dicaHtml(destinos.top_destino)}
                <a href="${this.safeHref(destinos.top_destino.link)}" target="_blank" rel="noopener" class="btn-ver-voos btn-google-flights btn-google-flights-destaque">
                    ${googleFlightsBtnIcon} ${googleFlightsBtnLabel} ✈️
                </a>
            </div>
            ${alternativasHtml}
            ${surpresaHtml}
            <div class="buscar-novamente-section">
                <p class="buscar-novamente-texto">
                    ${poucosResultados 
                        ? 'Quer ver mais opções? Ajuste datas, orçamento ou estilo de viagem para descobrir mais destinos!' 
                        : 'Quer explorar outras opções? Ajuste seus critérios e descubra mais!'}
                </p>
                <button class="btn-buscar-novamente" onclick="BenetripDiscovery.voltarAoFormulario()">
                    Ajustar Busca e Descobrir Mais
                </button>
            </div>
        `;
        
        container.innerHTML = html;
        document.getElementById('loading-container').style.display = 'none';
        container.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Os preços já estão na tela: a verificação sazonal chega depois e
        // apenas substitui os blocos de época. Falha aqui não afeta o resto.
        this.state.ultimoRanking = destinos;
        this.validarSazonalidade(destinos);
    }
};

document.addEventListener('DOMContentLoaded', () => BenetripDiscovery.init());
