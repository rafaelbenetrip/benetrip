/**
 * BENETRIP - VOOS BARATOS
 * Encontre o período mais barato para viajar!
 * Versão: Calendar Heatmap v1.5 - Busca por aeroporto (benetrip-places.js)
 * v1.5: cores só por var(--cor-*) de tokens.css; gráfico com seta ↓/↑ no mais
 *       barato e no mais caro e legenda curta da escala.
 * v1.4: ?buscar=0 na URL só preenche origem, destino, duração e mês, sem
 *       disparar a busca (link "Ver semana mais barata" dos cards do Destinos
 *       Baratos e do Escapadas). Sem o parâmetro, o comportamento é o de antes.
 * v1.3: sem emoji em títulos, botões, labels e filtros (fica só na fala da Tripinha).
 */

const BenetripVoosBaratos = {
    state: {
        origemSelecionada: null,
        destinoSelecionado: null,
        duracaoSelecionada: 7,
        moedaSelecionada: 'BRL',
        resultados: null,
        mesSelecionado: null, // mês clicado no gráfico (YYYY-MM)
        mesPreferidoURL: null, // mês da data_ida vinda da URL (destinos baratos)
    },

    config: {
        debug: true,
    },

    log(...args) {
        if (this.config.debug) console.log('[VoosBaratos]', ...args);
    },

    // ================================================================
    // INICIALIZAÇÃO
    // ================================================================
    init() {
        this.log('🐕 Benetrip Voos Baratos v1.4 (busca por aeroporto) inicializando...');
        this.preencherViaURL();
        this.setupAutocomplete('origem', 'origem-results', 'origem-data', 'origemSelecionada');
        this.setupAutocomplete('destino', 'destino-results', 'destino-data', 'destinoSelecionado');
        this.setupDurationSlider();
        this.setupCurrencyChips();
        this.setupForm();
        this.log('✅ Pronto!');
    },

    // ================================================================
    // PRÉ-PREENCHIMENTO VIA URL (vindo da página de discovery)
    // Params: ?origem=GRU&destino=REC&nome=Recife&duracao=7&data_ida=2026-09-12&data_volta=2026-09-19
    // &buscar=0 (v1.4): só preenche; a busca fica para o clique da pessoa.
    // data_ida/data_volta são as datas do preço mostrado no card de destinos
    // baratos: usadas para pré-selecionar o mês correspondente no calendário.
    // ================================================================
    async preencherViaURL() {
        const params = new URLSearchParams(window.location.search);
        const origemCode = params.get('origem');
        const destinoCode = params.get('destino');
        const destinoNome = params.get('nome');
        const duracao = params.get('duracao');
        const dataIda = params.get('data_ida');

        if (dataIda && /^\d{4}-\d{2}(-\d{2})?/.test(dataIda)) {
            this.state.mesPreferidoURL = dataIda.slice(0, 7); // YYYY-MM
        }

        if (!origemCode && !destinoCode) return;

        this.log('📡 Pré-preenchendo via URL:', { origemCode, destinoCode, destinoNome, duracao, dataIda });

        if (origemCode) {
            const cidadeOrigem = await this.encontrarCidadePorCodigo(origemCode);
            if (cidadeOrigem) {
                this.selecionarCidade('origem', 'origem-data', 'origemSelecionada', cidadeOrigem);
            }
        }

        if (destinoCode) {
            const cidadeDestino = await this.encontrarCidadePorCodigo(destinoCode);
            if (cidadeDestino) {
                this.selecionarCidade('destino', 'destino-data', 'destinoSelecionado', cidadeDestino);
            } else if (destinoNome) {
                // Destino não encontrado no JSON — criar objeto manual para permitir busca
                this.state.destinoSelecionado = {
                    code: destinoCode.toUpperCase(),
                    displayCode: destinoCode.toUpperCase(),
                    name: destinoNome,
                    airport: null,
                };
                const input = document.getElementById('destino');
                if (input) input.value = `${destinoNome} (${destinoCode})`;
                const hidden = document.getElementById('destino-data');
                if (hidden) hidden.value = destinoCode.toUpperCase();
            }
        }

        if (duracao) {
            const slider = document.getElementById('duration-slider');
            if (slider) {
                slider.value = parseInt(duracao) || 7;
                slider.dispatchEvent(new Event('input'));
            }
        }

        // Auto-trigger: se origem e destino preenchidos via URL, buscar direto
        // (a menos que o link tenha pedido só o preenchimento, com buscar=0)
        const soPreencher = params.get('buscar') === '0';
        if (soPreencher) {
            this.log('📝 buscar=0: formulário preenchido, busca aguarda o clique.');
            return;
        }
        if (this.state.origemSelecionada && this.state.destinoSelecionado) {
            this.log('🚀 Auto-trigger: origem e destino preenchidos via URL, buscando direto...');
            setTimeout(() => {
                if (this.validar()) this.buscar();
            }, 100);
        }
    },

    async encontrarCidadePorCodigo(code) {
        const codeUpper = code.toUpperCase();
        const { results } = await BenetripPlaces.search(codeUpper);
        const hit = results.find(p => p.code === codeUpper) || results[0] || null;
        return hit ? BenetripPlaces.toLegacy(hit) : null;
    },

    selecionarCidade(inputId, hiddenId, stateKey, cidade) {
        const input = document.getElementById(inputId);
        const hidden = document.getElementById(hiddenId);
        if (!input || !hidden) return;

        this.state[stateKey] = cidade;
        const codeDisplay = cidade.displayCode || cidade.code;
        input.value = cidade.airport
            ? `${cidade.name} · ${cidade.airport} (${codeDisplay})`
            : `${cidade.name} (${codeDisplay})`;
        hidden.value = cidade.code;
        this.log(`✅ ${inputId} preenchido: ${input.value}`);
    },

    // ================================================================
    // CIDADES — v1.2: busca por aeroporto via módulo compartilhado
    // (benetrip-places.js). Agregadores (SAO, RIO...) viram kgmid
    // para a SearchAPI via BenetripPlaces.toLegacy().
    // ================================================================
    normalizarTexto(texto) {
        return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    },

    async buscarCidades(termo) {
        if (termo.length < 2) return [];
        const { results } = await BenetripPlaces.search(termo);
        return results.map(p => BenetripPlaces.toLegacy(p));
    },

    // ================================================================
    // AUTOCOMPLETE (reutilizável para origem e destino)
    // ================================================================
    setupAutocomplete(inputId, resultsId, hiddenId, stateKey) {
        const input = document.getElementById(inputId);
        const results = document.getElementById(resultsId);
        const hidden = document.getElementById(hiddenId);
        let timer;

        input.addEventListener('input', (e) => {
            clearTimeout(timer);
            const termo = e.target.value.trim();

            if (termo.length < 2) {
                results.style.display = 'none';
                results.innerHTML = '';
                this.state[stateKey] = null;
                hidden.value = '';
                return;
            }

            timer = setTimeout(async () => {
                const cidades = await this.buscarCidades(termo);
                if (this.normalizarTexto(input.value.trim()) !== this.normalizarTexto(termo)) return; // resposta atrasada

                if (cidades.length === 0) {
                    results.innerHTML = '<div style="padding:12px;color:var(--cor-texto-secundario);font-size:13px;">Nenhuma cidade encontrada</div>';
                    results.style.display = 'block';
                    return;
                }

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
                        </div>
                    `;
                }).join('');

                results.style.display = 'block';

                results.querySelectorAll('.autocomplete-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const cidade = JSON.parse(item.dataset.city);
                        this.state[stateKey] = cidade;
                        
                        const codeDisplay = cidade.displayCode || cidade.code;
                        input.value = cidade.airport
                            ? `${cidade.name} · ${cidade.airport} (${codeDisplay})`
                            : `${cidade.name} (${codeDisplay})`;
                            
                        hidden.value = JSON.stringify(cidade);
                        results.style.display = 'none';
                        this.log(`📍 ${stateKey}:`, cidade.code, `| display: ${codeDisplay}`);
                    });
                });
            }, 250);
        });

        document.addEventListener('click', (e) => {
            if (!input.contains(e.target) && !results.contains(e.target)) {
                results.style.display = 'none';
            }
        });
    },

    // ================================================================
    // CHIPS: Duração & Moeda
    // ================================================================
    setupDurationSlider() {
        const slider = document.getElementById('duration-slider');
        const display = document.getElementById('duration-display');
        if (!slider || !display) return;

        const updateSlider = (value) => {
            this.state.duracaoSelecionada = value;
            display.textContent = `${value} dia${value !== 1 ? 's' : ''}`;
            // Gradient fill to show progress
            const pct = ((value - slider.min) / (slider.max - slider.min)) * 100;
            slider.style.background = `linear-gradient(to right, var(--cor-marca-laranja) ${pct}%, var(--cor-borda) ${pct}%)`;
            this.log('📅 Duração:', value, 'dias');
        };

        slider.addEventListener('input', () => updateSlider(parseInt(slider.value)));
        updateSlider(parseInt(slider.value));
    },

    setupCurrencyChips() {
        document.querySelectorAll('.currency-chip[data-currency]').forEach(chip => {
            chip.addEventListener('click', () => {
                document.querySelectorAll('.currency-chip[data-currency]').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                this.state.moedaSelecionada = chip.dataset.currency;
                this.log('💱 Moeda:', this.state.moedaSelecionada);
            });
        });
        document.querySelector('.currency-chip[data-currency="BRL"]')?.classList.add('active');
    },

    // ================================================================
    // FORM & BUSCA
    // ================================================================
    setupForm() {
        document.getElementById('search-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            if (this.validar()) await this.buscar();
        });
    },

    validar() {
        if (!this.state.origemSelecionada) {
            alert('Selecione a cidade de origem');
            document.getElementById('origem').focus();
            return false;
        }
        if (!this.state.destinoSelecionado) {
            alert('Selecione a cidade de destino');
            document.getElementById('destino').focus();
            return false;
        }
        if (this.state.origemSelecionada.code === this.state.destinoSelecionado.code) {
            alert('Origem e destino devem ser diferentes');
            return false;
        }
        return true;
    },

    async buscar() {
        const { origemSelecionada, destinoSelecionado, duracaoSelecionada, moedaSelecionada } = this.state;

        this.showLoading();
        this.updateProgress(10, '🔍 Preparando busca nos próximos 181 dias...');

        try {
            const destinoDisplay = destinoSelecionado.airport || destinoSelecionado.displayCode || destinoSelecionado.code || destinoSelecionado.name;
            this.updateProgress(25, `✈️ Pesquisando voos para ${destinoDisplay}...`);

            const response = await fetch('/api/cheapest-flights', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    origem: origemSelecionada.code,
                    destino: destinoSelecionado.code,
                    duracao: duracaoSelecionada,
                    moeda: moedaSelecionada,
                }),
            });

            this.updateProgress(70, '📊 Analisando preços por período...');

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.message || 'Erro na busca');
            }

            const data = await response.json();

            if (!data.success || !data.prices || data.prices.length === 0) {
                throw new Error(data.message || 'Nenhum voo encontrado para esta rota');
            }

            // Sincronizar slider se houve fallback de duração
            if (data.fallback) {
                this.state.duracaoSelecionada = data.duracao;
                const slider = document.getElementById('duration-slider');
                if (slider) {
                    slider.value = data.duracao;
                    const pct = ((data.duracao - slider.min) / (slider.max - slider.min)) * 100;
                    slider.style.background = `linear-gradient(to right, var(--cor-marca-laranja) ${pct}%, var(--cor-borda) ${pct}%)`;
                }
                const display = document.getElementById('duration-display');
                if (display) display.textContent = `${data.duracao} dias`;
            }

            this.state.resultados = data;

            if (typeof BenetripAutoSave !== 'undefined') {
                BenetripAutoSave.salvarBuscaVoosBaratos(this.state.formData, data.prices);
            }

            this.log('✅ Resultados:', data.stats);
            this.updateProgress(100, '🎉 Pronto!');
            await this.delay(400);

            this.renderResults(data);

            // Veio da página de destinos baratos com a data do preço do card:
            // abre o calendário já no mês daquela oferta (uma vez só)
            if (this.state.mesPreferidoURL) {
                const mes = this.state.mesPreferidoURL;
                this.state.mesPreferidoURL = null;
                const temMes = (data.monthlyData || []).some(m => m.month === mes);
                if (temMes) this.selectMonth(mes);
            }

        } catch (err) {
            this.log('❌ Erro:', err.message);
            alert(`Ops! ${err.message}`);
            this.showForm();
        }
    },

    // ================================================================
    // RESOLVER IATA PARA GOOGLE FLIGHTS
    // ================================================================
    getIataParaGoogleFlights(cidade) {
        // Cidade agregada → lista completa de aeroportos (o link do Google
        // Flights aceita múltiplos por trecho; não fixa mais o primeiro)
        if (cidade.isCityCode && cidade.aeroportosIncluidos && cidade.aeroportosIncluidos.length > 0) {
            return cidade.aeroportosIncluidos;
        }
        return cidade.code;
    },

    // Aeroportos REAIS da tarifa, quando o item foi enriquecido pelo backend
    // — ex.: numa busca "São Paulo, todos os aeroportos" o menor preço pode
    // sair de VCP, e é VCP que o CTA deve abrir.
    _realAirportsFromDetails(fd) {
        if (!fd) return { origin: null, dest: null };
        return {
            origin: fd.origin_airport || null,
            dest: fd.destination_airport || null,
        };
    },

    // ================================================================
    // RENDER RESULTADOS
    // ================================================================
    renderResults(data) {
        const container = document.getElementById('results-content');
        const { origemSelecionada, destinoSelecionado, duracaoSelecionada, moedaSelecionada } = this.state;
        
        const simbolo = this.getSimbolo(moedaSelecionada);
        const cheapest = data.stats.cheapest;
        
        const displayOrigemCode = origemSelecionada.displayCode || origemSelecionada.code;
        const displayDestinoCode = destinoSelecionado.displayCode || destinoSelecionado.code;

        // IATA convertidos para a construção das URLs
        const originIataGF = this.getIataParaGoogleFlights(origemSelecionada);
        const destIataGF = this.getIataParaGoogleFlights(destinoSelecionado);

        const saving = data.stats.mostExpensive.price - cheapest.price;
        const savingPct = Math.round((saving / data.stats.mostExpensive.price) * 100);

        const tipText = savingPct > 30
            ? `<strong>Wow!</strong> Viajando no período mais barato você economiza <strong>${simbolo} ${saving.toLocaleString('pt-BR')}</strong> (${savingPct}% a menos) comparado ao mais caro! Vale a pena ser flexível! 🐾`
            : savingPct > 10
            ? `A diferença entre o mais barato e o mais caro é de <strong>${simbolo} ${saving.toLocaleString('pt-BR')}</strong>. Nem sempre dá pra ser flexível, mas cada real conta! 🐾`
            : `Os preços estão bem estáveis para esta rota! Praticamente qualquer período tem um bom preço. Que sorte! 🎉`;

        const fallbackNotice = data.fallback ? `
            <div class="fallback-notice fade-in">
                <span class="fallback-icon">ℹ️</span>
                <span class="fallback-text">
                    Poucos resultados para <strong>${data.fallback.duracaoOriginal} dias</strong>.
                    Mostrando os melhores preços para <strong>${data.fallback.duracaoAjustada} dias</strong> (padrão mais próximo).
                </span>
            </div>` : '';

        const html = `
            <button class="btn-back" onclick="BenetripVoosBaratos.showForm()">
                ← Nova busca
            </button>

            ${fallbackNotice}

            <div class="trip-summary fade-in">
                <div class="trip-summary-route">
                    <div class="trip-summary-city">
                        <span class="trip-summary-code">${displayOrigemCode}</span>
                        <span class="trip-summary-name">${origemSelecionada.airport || origemSelecionada.displayCode || origemSelecionada.code || origemSelecionada.name}</span>
                    </div>
                    <div class="trip-summary-arrow">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
                    </div>
                    <div class="trip-summary-city">
                        <span class="trip-summary-code">${displayDestinoCode}</span>
                        <span class="trip-summary-name">${destinoSelecionado.airport || destinoSelecionado.displayCode || destinoSelecionado.code || destinoSelecionado.name}</span>
                    </div>
                </div>
                <div class="trip-summary-meta">
                    <span class="trip-meta-chip">📅 ${duracaoSelecionada} dias</span>
                    <span class="trip-meta-chip">💱 ${moedaSelecionada}</span>
                    <span class="trip-meta-chip">🔍 ${data.stats.totalDates} períodos analisados</span>
                    <span class="trip-meta-chip" title="A janela cobre 181 dias corridos a partir de hoje, então pode atravessar sete meses do calendário.">📆 Próximos 181 dias (até seis meses à frente)</span>
                </div>
            </div>

            <div class="winner-card fade-in" style="animation-delay: 0.05s">
                <div class="winner-badge">PERÍODO MAIS BARATO</div>
                <div class="winner-price">${simbolo} ${cheapest.price.toLocaleString('pt-BR')}</div>
                <div class="winner-price-label">ida e volta por pessoa</div>
                ${this._renderWinnerFlightDetails(cheapest)}
                <div class="winner-dates">
                    <div class="winner-date-item">
                        <div class="winner-date-label">Ida</div>
                        <div class="winner-date-value">${this.formatDateBR(cheapest.departure)}</div>
                    </div>
                    <div class="winner-arrow">→</div>
                    <div class="winner-date-item">
                        <div class="winner-date-label">Volta</div>
                        <div class="winner-date-value">${this.formatDateBR(cheapest.return)}</div>
                    </div>
                </div>
                <a href="${(() => { const ra = this._realAirportsFromDetails(cheapest.flight_details); return this.buildGoogleFlightsUrl(originIataGF, destIataGF, cheapest.departure, cheapest.return, moedaSelecionada, ra.origin, ra.dest); })()}"
                   target="_blank" rel="noopener" class="winner-cta">
                    Ver no Google Flights${(() => { const ra = this._realAirportsFromDetails(cheapest.flight_details); return ra.origin ? ` (saindo de ${ra.origin})` : ''; })()}
                </a>
            </div>

            <div class="stats-row fade-in" style="animation-delay: 0.1s">
                <div class="stat-card">
                    <div class="stat-card-label">Mais barato</div>
                    <div class="stat-card-value green">${simbolo} ${data.stats.cheapest.price.toLocaleString('pt-BR')}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-label">Média</div>
                    <div class="stat-card-value blue">${simbolo} ${data.stats.average.toLocaleString('pt-BR')}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-label">Mais caro</div>
                    <div class="stat-card-value orange">${simbolo} ${data.stats.mostExpensive.price.toLocaleString('pt-BR')}</div>
                </div>
            </div>

            <div class="tripinha-tip fade-in" style="animation-delay: 0.15s">
                <img src="assets/images/tripinha/avatar-pensando.png" alt="Tripinha" class="tripinha-tip-avatar"
                     onerror="this.style.display='none'">
                <div class="tripinha-tip-text">${tipText}</div>
            </div>

            <div class="chart-section fade-in" style="animation-delay: 0.2s">
                <h3 class="chart-title">Preço mais barato por mês</h3>
                <p class="chart-hint">👆 Clique em um mês para ver todos os períodos disponíveis</p>
                <div class="chart-bars" id="chart-bars">
                    ${this.renderChart(data.monthlyData, simbolo)}
                </div>
                ${data.monthlyData && data.monthlyData.length > 1 ? `
                <ul class="chart-legenda">
                    <li><span class="chart-legenda-cor cheapest" aria-hidden="true"></span>↓ Mês mais barato</li>
                    <li><span class="chart-legenda-cor normal" aria-hidden="true"></span>Demais meses</li>
                    <li><span class="chart-legenda-cor expensive" aria-hidden="true"></span>↑ Mês mais caro</li>
                </ul>` : ''}
            </div>

            <div class="month-detail-section" id="month-detail" style="display:none"></div>

            <div class="top-list-section fade-in" style="animation-delay: 0.25s">
                <h3 class="top-list-title">Top 10 Períodos Mais Baratos</h3>
                <div class="voo-filtros" id="voo-filtros">
                    <button class="voo-filtro-chip active" data-voo-filtro="todos">Todos</button>
                    <button class="voo-filtro-chip" data-voo-filtro="direto">Voo direto</button>
                    <button class="voo-filtro-chip" data-voo-filtro="max1">Até 1 escala</button>
                    <button class="voo-filtro-chip" data-voo-filtro="curto">Voo até 4h</button>
                </div>
                <p class="voo-filtros-nota">Os filtros valem para esta lista. As estatísticas acima continuam considerando os ${data.stats.totalDates} períodos analisados.</p>
                <div class="top-list" id="top-list">
                    ${this.renderTopList(data.top10, simbolo)}
                </div>
            </div>

            <div class="share-section fade-in" style="animation-delay: 0.3s">
                <h3 class="share-title">Compartilhar resultado</h3>
                <p class="share-subtitle">Envie pra quem vai viajar com você!</p>
                <div class="share-buttons">
                    <button class="btn-share btn-share-whatsapp" onclick="BenetripVoosBaratos.shareWhatsApp()">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                        WhatsApp
                    </button>
                    <button class="btn-share btn-share-copy" onclick="BenetripVoosBaratos.copyShareText()">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                        Copiar texto
                    </button>
                </div>
            </div>
        `;

        container.innerHTML = html;

        this.filtroVoo = 'todos';
        document.querySelectorAll('.voo-filtro-chip').forEach(chip => {
            chip.addEventListener('click', () => this.aplicarFiltroVoo(chip.dataset.vooFiltro));
        });

        requestAnimationFrame(() => {
            setTimeout(() => this.animateChartBars(), 300);
        });

        this.showResults();
    },

    _renderWinnerFlightDetails(cheapest) {
        const fd = cheapest.flight_details;
        if (!fd) return '';

        const durationH = Math.floor(fd.total_duration / 60);
        const durationM = fd.total_duration % 60;
        const durationStr = durationM > 0 ? `${durationH}h${durationM}min` : `${durationH}h`;
        const stopsStr = fd.stops === 0 ? 'Direto' : fd.stops === 1 ? '1 parada' : `${fd.stops} paradas`;
        const airlinesStr = fd.airlines.join(', ');

        const logosHtml = fd.airline_logos.slice(0, 2).map(logo =>
            `<img src="${logo}" alt="" style="width:24px;height:24px;border-radius:4px;background:var(--cor-fundo-card);" onerror="this.style.display='none'">`
        ).join('');

        // Aeroportos reais da tarifa (transparência: pode diferir do
        // primeiro aeroporto da cidade agregada, ex.: VCP em vez de GRU)
        const real = this._realAirportsFromDetails(fd);
        const airportChip = real.origin && real.dest
            ? `<div class="winner-detail-chip">🛫 ${real.origin} → ${real.dest}</div>`
            : '';

        return `
            <div class="winner-flight-details">
                <div class="winner-detail-chip">${logosHtml} ${airlinesStr}</div>
                <div class="winner-detail-chip">⏱️ ${durationStr}</div>
                <div class="winner-detail-chip">${fd.stops === 0 ? '✅' : '🔄'} ${stopsStr}</div>
                ${airportChip}
            </div>
        `;
    },

    renderChart(monthlyData, simbolo) {
        if (!monthlyData || monthlyData.length === 0) return '<p>Sem dados mensais</p>';

        const maxPrice = Math.max(...monthlyData.map(m => m.cheapest));
        const minPrice = Math.min(...monthlyData.map(m => m.cheapest));

        const monthNames = {
            '01': 'Jan', '02': 'Fev', '03': 'Mar', '04': 'Abr',
            '05': 'Mai', '06': 'Jun', '07': 'Jul', '08': 'Ago',
            '09': 'Set', '10': 'Out', '11': 'Nov', '12': 'Dez',
        };

        return monthlyData.map(m => {
            const heightPct = maxPrice > 0 ? Math.max(10, (m.cheapest / maxPrice) * 100) : 10;
            const monthNum = m.month.split('-')[1];
            const monthLabel = monthNames[monthNum] || monthNum;
            const isCheapest = m.cheapest === minPrice;
            const isExpensive = m.cheapest === maxPrice && monthlyData.length > 1;
            const barClass = isCheapest ? 'cheapest' : isExpensive ? 'expensive' : 'normal';

            return `
                <div class="chart-bar-wrapper">
                    <div class="chart-bar ${barClass}" 
                         data-height="${heightPct}"
                         data-month="${m.month}"
                         style="height: 0%"
                         onclick="BenetripVoosBaratos.selectMonth('${m.month}')"
                         title="Clique para ver todas as opções de ${monthLabel}">
                        <span class="chart-bar-price">${isCheapest ? '↓ ' : isExpensive ? '↑ ' : ''}${simbolo} ${m.cheapest.toLocaleString('pt-BR')}</span>
                    </div>
                    <span class="chart-bar-month">${monthLabel}</span>
                </div>
            `;
        }).join('');
    },

    animateChartBars() {
        document.querySelectorAll('.chart-bar[data-height]').forEach((bar, idx) => {
            setTimeout(() => {
                bar.style.height = bar.dataset.height + '%';
            }, idx * 80);
        });
    },

    // ================================================================
    // FILTROS DE VOO DA LISTA (não alteram as estatísticas globais)
    // Só valem para itens com detalhes de voo carregados; itens sem esses
    // dados não são escondidos por um critério que não dá para verificar.
    // ================================================================
    filtroVoo: 'todos',

    aplicarFiltroVoo(filtro) {
        this.filtroVoo = filtro;
        document.querySelectorAll('.voo-filtro-chip').forEach(c => {
            c.classList.toggle('active', c.dataset.vooFiltro === filtro);
        });
        const lista = document.getElementById('top-list');
        const data = this.state.resultados;
        if (!lista || !data) return;
        lista.innerHTML = this.renderTopList(data.top10, this.getSimbolo(this.state.moedaSelecionada));
    },

    itemPassaFiltroVoo(item) {
        const fd = item.flight_details;
        if (this.filtroVoo === 'todos') return true;
        if (!fd) return false; // sem dados não há como afirmar que atende
        if (this.filtroVoo === 'direto') return fd.stops === 0;
        if (this.filtroVoo === 'max1') return fd.stops <= 1;
        if (this.filtroVoo === 'curto') return fd.total_duration > 0 && fd.total_duration <= 240;
        return true;
    },

    renderTopList(itens, simbolo) {
        const filtrados = (itens || []).filter(i => this.itemPassaFiltroVoo(i));
        if (filtrados.length === 0) {
            return `<div class="top-list-vazio">Nenhum período desta lista atende ao filtro escolhido.
                <button class="btn-limpar-voo-filtro" onclick="BenetripVoosBaratos.aplicarFiltroVoo('todos')">Mostrar todos</button>
            </div>`;
        }
        return filtrados.map((item, idx) => this.renderTopItem(item, idx, simbolo)).join('');
    },

    renderTopItem(item, idx, simbolo) {
        const originIataGF = this.getIataParaGoogleFlights(this.state.origemSelecionada);
        const destIataGF = this.getIataParaGoogleFlights(this.state.destinoSelecionado);

        // Aeroporto real da tarifa quando o item foi enriquecido
        const real = this._realAirportsFromDetails(item.flight_details);
        const url = this.buildGoogleFlightsUrl(
            originIataGF,
            destIataGF,
            item.departure,
            item.return,
            this.state.moedaSelecionada,
            real.origin,
            real.dest
        );

        const depDate = new Date(item.departure + 'T12:00:00');
        const retDate = new Date(item.return + 'T12:00:00');
        const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
        const depWeekday = weekdays[depDate.getDay()];
        const retWeekday = weekdays[retDate.getDay()];

        const svgArrow = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17l9.2-9.2M17 17V7H7"/></svg>`;

        let detailsHtml = '';
        const fd = item.flight_details;
        if (fd) {
            const durationH = Math.floor(fd.total_duration / 60);
            const durationM = fd.total_duration % 60;
            const durationStr = durationM > 0 ? `${durationH}h${durationM}min` : `${durationH}h`;
            const stopsStr = fd.stops === 0 ? 'Direto' : fd.stops === 1 ? '1 parada' : `${fd.stops} paradas`;
            const airlinesStr = fd.airlines.join(', ');

            const logosHtml = fd.airline_logos.slice(0, 2).map(logo =>
                `<img src="${logo}" alt="" class="detail-airline-logo" onerror="this.style.display='none'">`
            ).join('');

            // A classificação do fornecedor compara com o HISTÓRICO desta rota
            // e desta data, não com os outros períodos da lista. Sem dizer isso,
            // "menor preço" e "preço alto" no mesmo card parecem contradição.
            let insightBadge = '';
            if (fd.price_insights && fd.price_insights.price_level) {
                const levelMap = {
                    'low': { text: 'Abaixo do preço típico para esta data', cls: 'insight-low' },
                    'typical': { text: 'Dentro do preço típico para esta data', cls: 'insight-typical' },
                    'high': { text: 'Acima do preço típico para esta data', cls: 'insight-high' },
                };
                const lvl = levelMap[fd.price_insights.price_level];
                if (lvl) {
                    const tooltip = 'Esta classificação compara o valor com o histórico desta rota e data, não com os outros períodos da lista.';
                    insightBadge = `<span class="insight-badge ${lvl.cls}" title="${tooltip}" aria-label="${lvl.text}. ${tooltip}">${lvl.text}</span>`;
                }
            }

            detailsHtml = `
                <div class="top-item-details">
                    <div class="detail-chip">
                        ${logosHtml}
                        <span>${airlinesStr}</span>
                    </div>
                    <div class="detail-chip">
                        <span class="detail-icon">⏱️</span>
                        <span>${durationStr}</span>
                    </div>
                    <div class="detail-chip">
                        <span class="detail-icon">${fd.stops === 0 ? '✅' : '🔄'}</span>
                        <span>${stopsStr}</span>
                    </div>
                    ${insightBadge}
                </div>
            `;
        }

        // Badge do menor preço vem do nosso cálculo sobre o conjunto
        // consolidado, não da marcação por janela do fornecedor
        // O universo desta marcação é a própria lista de períodos analisados.
        // Empates recebem o selo juntos (is_lowest vem do backend).
        const lowestBadge = item.is_lowest
            ? '<span class="top-lowest-badge" title="Menor preço entre os períodos analisados nesta busca">menor preço da lista</span>'
            : '';

        return `
            <div class="top-item ${idx === 0 ? 'rank-1' : ''}">
                <div class="top-rank">${idx + 1}</div>
                <div class="top-info">
                    <div class="top-dates">
                        ${this.formatDateBR(item.departure)} → ${this.formatDateBR(item.return)}
                    </div>
                    <div class="top-weekday">${depWeekday} a ${retWeekday}</div>
                    ${detailsHtml}
                </div>
                <div class="top-price">${simbolo} ${item.price.toLocaleString('pt-BR')}${lowestBadge}</div>
                <a href="${url}" target="_blank" rel="noopener" class="top-link" title="Ver no Google Flights">
                    ${svgArrow}
                </a>
            </div>
        `;
    },

    selectMonth(monthKey) {
        const data = this.state.resultados;
        if (!data || !data.prices) return;

        const { moedaSelecionada } = this.state;
        const simbolo = this.getSimbolo(moedaSelecionada);
        this.state.mesSelecionado = monthKey;

        const monthPrices = data.prices
            .filter(p => p.departure && p.departure.startsWith(monthKey))
            .sort((a, b) => a.price - b.price);

        document.querySelectorAll('.chart-bar').forEach(bar => {
            bar.classList.remove('selected');
            if (bar.dataset.month === monthKey) bar.classList.add('selected');
        });

        const monthNames = {
            '01': 'Janeiro', '02': 'Fevereiro', '03': 'Março', '04': 'Abril',
            '05': 'Maio', '06': 'Junho', '07': 'Julho', '08': 'Agosto',
            '09': 'Setembro', '10': 'Outubro', '11': 'Novembro', '12': 'Dezembro',
        };
        const monthNum = monthKey.split('-')[1];
        const monthLabel = monthNames[monthNum] || monthKey;

        const container = document.getElementById('month-detail');

        if (monthPrices.length === 0) {
            container.innerHTML = `
                <div class="month-detail-header">
                    <h3>${monthLabel}</h3>
                    <button class="btn-close-month" onclick="BenetripVoosBaratos.closeMonthDetail()">✕</button>
                </div>
                <p style="text-align:center;color:var(--cor-texto-secundario);padding:20px;">Nenhum período disponível neste mês.</p>
            `;
            container.style.display = 'block';
            container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            return;
        }

        const cheapestInMonth = monthPrices[0].price;
        const avgInMonth = Math.round(monthPrices.reduce((s, p) => s + p.price, 0) / monthPrices.length);

        container.innerHTML = `
            <div class="month-detail-header">
                <div>
                    <h3>${monthLabel} · ${monthPrices.length} período${monthPrices.length > 1 ? 's' : ''}</h3>
                    <span class="month-detail-stats">
                        Mais barato: <strong style="color:var(--cor-texto)">${simbolo} ${cheapestInMonth.toLocaleString('pt-BR')}</strong>
                        · Média: <strong style="color:var(--cor-texto)">${simbolo} ${avgInMonth.toLocaleString('pt-BR')}</strong>
                    </span>
                </div>
                <button class="btn-close-month" onclick="BenetripVoosBaratos.closeMonthDetail()">✕</button>
            </div>
            <div class="month-detail-list">
                ${monthPrices.map((item, idx) => this.renderTopItem(item, idx, simbolo)).join('')}
            </div>
        `;

        container.style.display = 'block';
        container.classList.add('fade-in');
        container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        this.log(`📅 Mês selecionado: ${monthLabel} (${monthPrices.length} opções)`);
    },

    closeMonthDetail() {
        const container = document.getElementById('month-detail');
        container.style.display = 'none';
        this.state.mesSelecionado = null;
        document.querySelectorAll('.chart-bar').forEach(bar => bar.classList.remove('selected'));
    },

    _buildShareText() {
        const data = this.state.resultados;
        if (!data || !data.stats) return null;

        const { origemSelecionada, destinoSelecionado, duracaoSelecionada, moedaSelecionada } = this.state;
        
        const displayOrigemCode = origemSelecionada.displayCode || origemSelecionada.code;
        const displayDestinoCode = destinoSelecionado.displayCode || destinoSelecionado.code;

        const originIataGF = this.getIataParaGoogleFlights(origemSelecionada);
        const destIataGF = this.getIataParaGoogleFlights(destinoSelecionado);

        const simbolo = this.getSimbolo(moedaSelecionada);
        const cheapest = data.stats.cheapest;

        const realShare = this._realAirportsFromDetails(cheapest.flight_details);
        const googleUrl = this.buildGoogleFlightsUrl(
            originIataGF,
            destIataGF,
            cheapest.departure,
            cheapest.return,
            moedaSelecionada,
            realShare.origin,
            realShare.dest
        );

        let text = `✈️ *Voos baratos encontrados pela Benetrip!*\n\n`;
        text += `📍 ${origemSelecionada.name} (${displayOrigemCode}) → ${destinoSelecionado.name} (${displayDestinoCode})\n`;
        text += `📅 ${duracaoSelecionada} dias de viagem\n\n`;
        text += `🏆 *Período mais barato:*\n`;
        text += `💰 *${simbolo} ${cheapest.price.toLocaleString('pt-BR')}* ida e volta\n`;
        text += `📆 ${this.formatDateBR(cheapest.departure)} → ${this.formatDateBR(cheapest.return)}\n`;

        if (cheapest.flight_details) {
            const fd = cheapest.flight_details;
            const dH = Math.floor(fd.total_duration / 60);
            const dM = fd.total_duration % 60;
            const durStr = dM > 0 ? `${dH}h${dM}min` : `${dH}h`;
            const stopsStr = fd.stops === 0 ? 'Direto' : fd.stops === 1 ? '1 parada' : `${fd.stops} paradas`;
            text += `🛫 ${fd.airlines.join(', ')} · ${durStr} · ${stopsStr}\n`;
        }

        text += '\n';

        if (data.top10 && data.top10.length > 1) {
            text += `🥈 2º melhor: ${simbolo} ${data.top10[1].price.toLocaleString('pt-BR')} (${this.formatDateBR(data.top10[1].departure)})\n`;
        }
        if (data.top10 && data.top10.length > 2) {
            text += `🥉 3º melhor: ${simbolo} ${data.top10[2].price.toLocaleString('pt-BR')} (${this.formatDateBR(data.top10[2].departure)})\n`;
        }

        text += `\n🔗 Ver no Google Flights:\n${googleUrl}\n`;
        text += `\n🐕 Pesquisado em benetrip.com.br`;

        return text;
    },

    shareWhatsApp() {
        const text = this._buildShareText();
        if (!text) return;
        const encoded = encodeURIComponent(text);
        const url = `https://api.whatsapp.com/send?text=${encoded}`;
        window.open(url, '_blank');
        this.log('📤 Compartilhado via WhatsApp');
    },

    copyShareText() {
        const text = this._buildShareText();
        if (!text) return;

        navigator.clipboard.writeText(text).then(() => {
            const btn = document.querySelector('.btn-share-copy');
            if (btn) {
                const original = btn.innerHTML;
                btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Copiado!`;
                btn.classList.add('copied');
                setTimeout(() => {
                    btn.innerHTML = original;
                    btn.classList.remove('copied');
                }, 2000);
            }
            this.log('📋 Texto copiado');
        }).catch(() => {
            prompt('Copie o texto abaixo:', text);
        });
    },

    // ================================================================
    // GOOGLE FLIGHTS URL (Protobuf)
    // ================================================================
    _protoVarint(n) {
        const bytes = [];
        let v = n >>> 0;
        while (v > 127) { bytes.push((v & 0x7f) | 0x80); v >>>= 7; }
        bytes.push(v & 0x7f);
        return bytes;
    },
    _protoTag(fn, wt) { return this._protoVarint((fn << 3) | wt); },
    _protoVarintField(fn, val) { return [...this._protoTag(fn, 0), ...this._protoVarint(val)]; },
    _protoStringField(fn, str) {
        const enc = new TextEncoder().encode(str);
        return [...this._protoTag(fn, 2), ...this._protoVarint(enc.length), ...enc];
    },
    _protoMessageField(fn, msg) {
        return [...this._protoTag(fn, 2), ...this._protoVarint(msg.length), ...msg];
    },
    _toBase64Url(bytes) {
        return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    },
    _buildAirport(iata) {
        return [...this._protoVarintField(1, 1), ...this._protoStringField(2, iata)];
    },
    _buildFlightLeg(date, orig, dest) {
        return [
            ...this._protoStringField(2, date),
            ...this._protoMessageField(13, this._buildAirport(orig)),
            ...this._protoMessageField(14, this._buildAirport(dest)),
        ];
    },

    buildGoogleFlightsUrl(orig, dest, depDate, retDate, moeda, realOrig = null, realDest = null) {
        // Módulo compartilhado: usa o aeroporto real da tarifa quando
        // conhecido; senão, codifica todos os aeroportos do grupo
        if (typeof BenetripFlightLinks !== 'undefined') {
            const url = BenetripFlightLinks.buildUrl({
                origins: realOrig || orig,
                destinations: realDest || dest,
                departDate: depDate, returnDate: retDate, currency: moeda,
            });
            if (url) return url;
        }
        if (Array.isArray(orig)) orig = orig[0];
        if (Array.isArray(dest)) dest = dest[0];
        const tfsBytes = [
            ...this._protoVarintField(1, 28),
            ...this._protoVarintField(2, 2),
            ...this._protoMessageField(3, this._buildFlightLeg(depDate, orig, dest)),
            ...this._protoMessageField(3, this._buildFlightLeg(retDate, dest, orig)),
            ...this._protoVarintField(14, 1),
        ];
        const tfs = this._toBase64Url(tfsBytes);

        const tfuInner = [...this._protoVarintField(1, 1), ...this._protoVarintField(2, 0), ...this._protoVarintField(3, 0)];
        const tfu = this._toBase64Url(this._protoMessageField(2, tfuInner));

        const currMap = { 'BRL': 'BRL', 'USD': 'USD', 'EUR': 'EUR' };
        const hlMap = { 'BRL': 'pt-BR', 'USD': 'en', 'EUR': 'en' };
        const glMap = { 'BRL': 'br', 'USD': 'us', 'EUR': 'de' };

        const params = new URLSearchParams();
        params.set('tfs', tfs);
        params.set('tfu', tfu);
        params.set('curr', currMap[moeda] || 'BRL');
        params.set('hl', hlMap[moeda] || 'pt-BR');
        params.set('gl', glMap[moeda] || 'br');

        // CORREÇÃO: URL oficial do Google Flights com a sintaxe de template literal corrigida
        return `https://www.google.com/travel/flights?${params.toString()}`;
    },

    // ================================================================
    // HELPERS
    // ================================================================
    getSimbolo(moeda) {
        return { 'BRL': 'R$', 'USD': 'US$', 'EUR': '€' }[moeda] || 'R$';
    },

    formatDateBR(dateStr) {
        if (!dateStr) return 'sem data';
        const d = new Date(dateStr + 'T12:00:00');
        return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
    },

    delay(ms) {
        return new Promise(r => setTimeout(r, ms));
    },

    // ================================================================
    // UI STATE
    // ================================================================
    showLoading() {
        document.getElementById('form-section').style.display = 'none';
        document.getElementById('hero-section').style.display = 'none';
        document.getElementById('loading-section').style.display = 'block';
        document.getElementById('results-section').style.display = 'none';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    showForm() {
        document.getElementById('form-section').style.display = 'block';
        document.getElementById('hero-section').style.display = 'block';
        document.getElementById('loading-section').style.display = 'none';
        document.getElementById('results-section').style.display = 'none';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    showResults() {
        document.getElementById('form-section').style.display = 'none';
        document.getElementById('hero-section').style.display = 'none';
        document.getElementById('loading-section').style.display = 'none';
        document.getElementById('results-section').style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    updateProgress(pct, msg) {
        const bar = document.getElementById('progress-bar');
        const msgEl = document.getElementById('loading-msg');
        if (bar) bar.style.width = `${pct}%`;
        if (msgEl) msgEl.textContent = msg;
    },
};

// ================================================================
// INIT
// ================================================================
document.addEventListener('DOMContentLoaded', () => BenetripVoosBaratos.init());
