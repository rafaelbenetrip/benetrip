/**
 * BENETRIP VOOS v4.5 — Busca de voos completa
 *
 * v4.5 (a página já pedia ?v=4.4): cores dos estilos inline vêm de tokens.css (var(--cor-*)).
 *
 * Changelog v4.3:
 * - NEW: Voo só de ida: basta não escolher a volta (botão "Só ida" no rodapé do calendário)
 *
 * Changelog v4.2:
 * - REFACTOR: Autocomplete extraído para módulo compartilhado benetrip-places.js
 *
 * Changelog v4.1:
 * - NEW: Autocomplete por AEROPORTO via API Travelpayouts places2 (locale pt)
 *   → cobre aeroportos regionais (ex: JJG Jaguaruna) e agregadores de cidade (SAO, RIO)
 * - CHANGE: Base estática cidades_global_iata_v7.json virou fallback (carregada só se a API falhar)
 *
 * Changelog v4.0:
 * - NEW: Airport filter (for multi-airport city codes like SAO, LON, NYC)
 * - NEW: +1 day arrival indicator on overnight flights
 * - NEW: Baggage info displayed on flight cards
 * - NEW: Currency mismatch warning per gate/agency
 * - FIX: pricePerPerson now accounts for infant fees
 * - FIX: Debounced re-renders during polling to avoid mobile jank
 * - FIX: Improved "best" sort formula (normalized price + duration)
 * - FIX: Autocomplete shows error state on cities load failure
 */

const BenetripVoos = {

    state: {
        params: {},
        searchId: null,
        currencyRates: {},
        proposals: [],
        // Acumulador de propostas entre pollings (ver benetrip-proposals.js):
        // cada polling é um LOTE PARCIAL, não um retrato completo da busca
        proposalStore: new Map(),
        lastUpdateAt: null,
        searchComplete: false,
        pollTimer: null,
        pollCount: 0,
        maxPolls: 40,
        displayedCount: 0,
        perPage: 10,
        sortBy: 'cheapest',
        resultsShown: false,
        tipInterval: null,
        previousBestPrice: Infinity,
        renderDebounceTimer: null,
        filters: {
            stops: 'all',
            airlines: 'all',
            airports: 'all', // NEW: airport filter
            depGoMin: 0, depGoMax: 1439,
            arrGoMin: 0, arrGoMax: 1439,
            depRetMin: 0, depRetMax: 1439,
            arrRetMin: 0, arrRetMax: 1439,
            priceMax: Infinity,
            durationMax: Infinity,
        },
        allAirlines: {},
        allAirports: {}, // NEW: { 'GRU': { name: 'Guarulhos', count: 12, type: 'dep'|'arr'|'both' } }
        priceBounds: { min: 0, max: 10000 },
        durationBounds: { min: 60, max: 2880 },
        activePanel: null,
    },

    CURRENCY: {
        'BRL': { sym: 'R$', name: 'Real', locale: 'pt-BR' },
        'USD': { sym: 'US$', name: 'Dólar', locale: 'en-US' },
        'EUR': { sym: '€', name: 'Euro', locale: 'de-DE' },
    },

    // ================================================================
    // INIT
    // ================================================================
    async init() {
        console.log('✈️ BenetripVoos v4.2');
        this.setupSearchForm();
        this.setupSortTabs();
        this.setupFilterChips();
        this.setupFilterPanels();

        const urlParams = this.parseUrlParams();
        if (urlParams.origin && urlParams.destination && urlParams.departure_date) {
            this.prefillForm(urlParams);
            setTimeout(() => this.submitSearch(), 300);
        }
    },

    // Autocomplete de lugares: ver assets/js/benetrip-places.js (módulo compartilhado)

    parseUrlParams() {
        const p = new URL(window.location.href).searchParams;
        return {
            origin:(p.get('origin')||'').toUpperCase(), destination:(p.get('destination')||'').toUpperCase(),
            departure_date:p.get('departure_date')||'', return_date:p.get('return_date')||'',
            adults:parseInt(p.get('adults')||'1'), children:parseInt(p.get('children')||'0'), infants:parseInt(p.get('infants')||'0'),
            currency:(p.get('currency')||'BRL').toUpperCase(),
            origin_name:p.get('origin_name')||'', destination_name:p.get('destination_name')||'',
        };
    },

    prefillForm(p) {
        document.getElementById('sf-input-origin').value = p.origin_name ? `${p.origin_name} (${p.origin})` : p.origin;
        document.getElementById('sf-origin-code').value = p.origin;
        document.getElementById('sf-origin-name').value = p.origin_name || p.origin;
        document.getElementById('sf-input-dest').value = p.destination_name ? `${p.destination_name} (${p.destination})` : p.destination;
        document.getElementById('sf-dest-code').value = p.destination;
        document.getElementById('sf-dest-name').value = p.destination_name || p.destination;
        if (p.departure_date) {
            document.getElementById('sf-departure').value = p.departure_date;
            document.getElementById('sf-return').value = p.return_date;
        }
        this.setupDatePicker();
        document.getElementById('pax-adults').value = p.adults;
        document.getElementById('pax-children').value = p.children;
        document.getElementById('pax-infants').value = p.infants;
        this.updatePaxSummary();
        document.getElementById('sf-currency').value = p.currency;
    },

    // ================================================================
    // SETUP SEARCH FORM
    // ================================================================
    setupSearchForm() {
        this.setupAutocomplete('sf-input-origin','sf-dropdown-origin','sf-origin-code','sf-origin-name');
        this.setupAutocomplete('sf-input-dest','sf-dropdown-dest','sf-dest-code','sf-dest-name');
        document.getElementById('sf-swap').addEventListener('click', () => {
            const ids = [['sf-input-origin','sf-input-dest'],['sf-origin-code','sf-dest-code'],['sf-origin-name','sf-dest-name']];
            ids.forEach(([a,b]) => { const ea=document.getElementById(a),eb=document.getElementById(b); [ea.value,eb.value]=[eb.value,ea.value]; });
        });
        this.setupDatePicker();
        const trigger=document.getElementById('sf-pax-trigger'), dd=document.getElementById('sf-pax-dropdown');
        trigger.addEventListener('click', e => { e.stopPropagation(); dd.classList.toggle('open'); });
        document.getElementById('sf-pax-done').addEventListener('click', () => dd.classList.remove('open'));
        document.addEventListener('click', e => { if(!dd.contains(e.target)&&e.target!==trigger) dd.classList.remove('open'); });
        document.querySelectorAll('.pax-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const inp=document.getElementById(btn.dataset.t), v=parseInt(inp.value), mn=parseInt(inp.min), mx=parseInt(inp.max);
                if(btn.dataset.a==='inc'&&v<mx) inp.value=v+1;
                if(btn.dataset.a==='dec'&&v>mn) inp.value=v-1;
                const a=parseInt(document.getElementById('pax-adults').value), i=parseInt(document.getElementById('pax-infants').value);
                if(i>a) document.getElementById('pax-infants').value=a;
                this.updatePaxSummary();
            });
        });
        document.getElementById('search-form').addEventListener('submit', e => { e.preventDefault(); this.submitSearch(); });
        document.getElementById('route-edit').addEventListener('click', () => this.showSearchForm());
    },

    setupAutocomplete(inputId, dropdownId, codeId, nameId) {
        const input=document.getElementById(inputId), dd=document.getElementById(dropdownId);
        const hCode=document.getElementById(codeId), hName=document.getElementById(nameId);
        let timer, reqSeq=0;
        input.addEventListener('input', () => {
            clearTimeout(timer);
            const term=input.value.trim();
            if(term.length<2){dd.classList.remove('open');hCode.value='';return;}
            timer=setTimeout(async()=>{
                const seq=++reqSeq;
                const { results: res, apiError } = await BenetripPlaces.search(term);
                // Descarta resposta atrasada (o usuário já digitou outra coisa)
                if (seq !== reqSeq || BenetripPlaces.normalize(input.value.trim()) !== BenetripPlaces.normalize(term)) return;
                if (res.length === 0) {
                    dd.innerHTML = apiError
                        ? '<div class="sf-ac-error">⚠️ Busca de aeroportos indisponível. Digite o código IATA diretamente (ex: GRU)</div>'
                        : '<div style="padding:12px;color:var(--cor-texto-secundario);font-size:13px">Nenhum resultado</div>';
                } else {
                    const esc = t => BenetripPlaces.escAttr(t);
                    dd.innerHTML = res.map(c=>`<div class="sf-dd-item" data-code="${c.code}" data-name="${esc(c.name)}" data-full="${esc(c.label)} (${c.code})"><span class="sf-dd-code">${c.code}</span><div class="sf-dd-info"><div class="sf-dd-name">${esc(c.label)}</div><div class="sf-dd-sub">${esc(c.sub)}</div></div><span class="sf-dd-type ${c.type==='airport'?'t-air':'t-city'}">${c.type==='airport'?'Aeroporto':'Cidade'}</span></div>`).join('');
                }
                dd.classList.add('open');
                dd.querySelectorAll('.sf-dd-item').forEach(item => {
                    item.addEventListener('click', () => { input.value=item.dataset.full; hCode.value=item.dataset.code; hName.value=item.dataset.name; dd.classList.remove('open'); });
                });
            },300);
        });
        // Allow manual IATA entry (3 uppercase letters) even without autocomplete
        input.addEventListener('blur', () => {
            setTimeout(() => {
                const val = input.value.trim().toUpperCase();
                if (/^[A-Z]{3}$/.test(val) && !hCode.value) {
                    hCode.value = val;
                    hName.value = val;
                    console.log(`✏️ Manual IATA entry: ${val}`);
                }
            }, 300);
        });
        input.addEventListener('focus', () => { if(dd.children.length>0&&input.value.length>=2) dd.classList.add('open'); });
        document.addEventListener('click', e => { if(!input.contains(e.target)&&!dd.contains(e.target)) dd.classList.remove('open'); });
    },

    updatePaxSummary() {
        const a=parseInt(document.getElementById('pax-adults').value), c=parseInt(document.getElementById('pax-children').value), i=parseInt(document.getElementById('pax-infants').value);
        const parts=[`${a} adulto${a>1?'s':''}`];
        if(c>0)parts.push(`${c} criança${c>1?'s':''}`)
        if(i>0)parts.push(`${i} bebê${i>1?'s':''}`);
        document.getElementById('sf-pax-summary').textContent=parts.join(', ');
    },

    isoDate(d){return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},
    brDate(d){return d.toLocaleDateString('pt-BR')},

    // Calendário em modo range. Fechar com só a data de ida = voo só de ida.
    // O rodapé do calendário orienta e oferece o botão "Só ida".
    setupDatePicker() {
        const input = document.getElementById('sf-input-dates');
        const depEl = document.getElementById('sf-departure'), retEl = document.getElementById('sf-return');
        const parse = iso => new Date(iso+'T12:00:00');
        const fmtInput = () => {
            const d = depEl.value, r = retEl.value;
            input.value = !d ? '' : (r ? `${this.brDate(parse(d))} a ${this.brDate(parse(r))}` : `${this.brDate(parse(d))} · só ida`);
        };
        const sync = sel => {
            depEl.value = sel[0] ? this.isoDate(sel[0]) : '';
            retEl.value = sel[1] ? this.isoDate(sel[1]) : '';
        };
        const updateFooter = fp => {
            const f = fp.calendarContainer.querySelector('.fp-footer');
            if (!f) return;
            const n = fp.selectedDates.length;
            f.querySelector('.fp-footer-hint').textContent = n === 0 ? 'Escolha a data da ida' : n === 1 ? 'Escolha a volta ou fique só com a ida' : 'Ida e volta';
            f.querySelector('.fp-oneway').hidden = n === 0;
        };
        if (this._datePicker) this._datePicker.destroy();
        const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate()+1);
        const dep = depEl.value, ret = retEl.value;
        this._datePicker = flatpickr(input, {
            mode: 'range', minDate: tomorrow, dateFormat: 'Y-m-d', locale: 'pt',
            defaultDate: dep ? (ret ? [dep, ret] : [dep]) : undefined,
            onReady: (sel, str, fp) => {
                const f = document.createElement('div');
                f.className = 'fp-footer';
                f.innerHTML = '<span class="fp-footer-hint"></span><span class="fp-footer-btns"><button type="button" class="fp-oneway">Só ida</button></span>';
                f.querySelector('.fp-oneway').addEventListener('click', () => {
                    if (fp.selectedDates.length > 1) fp.setDate([fp.selectedDates[0]], true);
                    fp.close();
                });
                fp.calendarContainer.appendChild(f);
                updateFooter(fp);
            },
            onChange: (sel, str, fp) => { sync(sel); fmtInput(); updateFooter(fp); },
            onOpen: (sel, str, fp) => updateFooter(fp),
            onClose: (sel) => { sync(sel); fmtInput(); },
        });
        fmtInput();
    },

    // ================================================================
    // SUBMIT SEARCH
    // ================================================================
    submitSearch() {
        const oc=document.getElementById('sf-origin-code').value, dc=document.getElementById('sf-dest-code').value;
        const dep=document.getElementById('sf-departure').value, ret=document.getElementById('sf-return').value;
        if(!oc){alert('Selecione a cidade de origem');return;}
        if(!dc){alert('Selecione o destino');return;}
        if(!dep){alert('Selecione a data da ida');return;}
        this.state.params = {origin:oc,destination:dc,departure_date:dep,return_date:ret,
            adults:parseInt(document.getElementById('pax-adults').value),
            children:parseInt(document.getElementById('pax-children').value),
            infants:parseInt(document.getElementById('pax-infants').value),
            currency:document.getElementById('sf-currency').value,
            origin_name:document.getElementById('sf-origin-name').value||oc,
            destination_name:document.getElementById('sf-dest-name').value||dc};
        history.replaceState(null,'',`?${new URLSearchParams(this.state.params)}`);
        this.updateRouteBar(); this.hideSearchForm(); this.showPanel('loading');
        this.resetSearchState(); this.resetFilters(); this.startSearch();
    },

    // ================================================================
    // UI
    // ================================================================
    showSearchForm(){document.getElementById('search-section').style.display='block';document.getElementById('search-section').classList.remove('compact');document.getElementById('route-bar').style.display='none';this.hideAllPanels();window.scrollTo({top:0,behavior:'smooth'})},
    hideSearchForm(){document.getElementById('search-section').style.display='none';document.getElementById('route-bar').style.display='block'},
    showPanel(n){this.hideAllPanels();const el=document.getElementById(`state-${n}`);if(el)el.style.display='block'},
    hideAllPanels(){['loading','error','empty','results'].forEach(n=>{const el=document.getElementById(`state-${n}`);if(el)el.style.display='none'})},
    updateRouteBar(){
        const p=this.state.params;
        document.getElementById('rb-origin').textContent=p.origin_name||p.origin;
        document.getElementById('rb-dest').textContent=p.destination_name||p.destination;
        const fmt=iso=>iso?new Date(iso+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}):''
        document.getElementById('rb-dates').textContent=p.return_date?`${fmt(p.departure_date)} → ${fmt(p.return_date)}`:`${fmt(p.departure_date)} (só ida)`;
        const parts=[];if(p.adults)parts.push(`${p.adults} ad`);if(p.children)parts.push(`${p.children} cri`);if(p.infants)parts.push(`${p.infants} bb`);
        document.getElementById('rb-pax').textContent=parts.join(', ');
        document.getElementById('rb-currency').textContent=p.currency;
    },

    // ================================================================
    // SEARCH FLOW
    // ================================================================
    resetSearchState(){this.state.searchId=null;this.state.proposals=[];this.state.proposalStore=new Map();this.state.lastUpdateAt=null;this.state.searchComplete=false;this.state.searchStartedAt=Date.now();this.state.searchStatus='buscando';this.state.cicloAdicionadas=0;this.state.cicloAtualizadas=0;this.state.cicloDescartadas=0;this.state.cicloQuantidadeInicial=0;this.state.resultsShown=false;this.state.displayedCount=0;this.state.pollCount=0;this.state.allAirlines={};this.state.allAirports={};this.state.currencyRates={};this.state.previousBestPrice=Infinity;if(this.state.pollTimer)clearTimeout(this.state.pollTimer);if(this.state.tipInterval)clearInterval(this.state.tipInterval);if(this.state.renderDebounceTimer)clearTimeout(this.state.renderDebounceTimer)},

    async startSearch(){
        this.setProgress(10,'Iniciando busca...');this.startTips();
        try{
            const r=await fetch('/api/flight-search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(this.state.params)});
            if(!r.ok){const err=await r.json().catch(()=>({}));throw new Error(err.error||err.message||err.detail||`Erro ${r.status}`);}
            const data=await r.json();
            if(!data.search_id)throw new Error('Sem search_id');
            this.state.searchId=data.search_id;
            if(data.currency_rates) {
                this.state.currencyRates=data.currency_rates;
                console.log('💱 Initial currency_rates received:', Object.keys(data.currency_rates).join(', '));
            }
            this.setProgress(20,'Consultando companhias...');
            this.poll();
        }catch(err){console.error('❌',err);this.showError(err.message);}
    },

    async poll(){
        if(this.state.searchComplete||this.state.pollCount>=this.state.maxPolls){this.finishSearch();return;}
        this.state.pollCount++;
        try{
            let url = `/api/flight-results?uuid=${this.state.searchId}&currency=${this.state.params.currency}`;
            if (Object.keys(this.state.currencyRates).length > 0) {
                url += `&rates=${encodeURIComponent(JSON.stringify(this.state.currencyRates))}`;
            }
            const r=await fetch(url);
            if(!r.ok)throw new Error(`HTTP ${r.status}`);
            const data=await r.json();

            if (data.currency_rates) {
                this.state.currencyRates = { ...this.state.currencyRates, ...data.currency_rates };
            }

            if(data.proposals?.length>0){
                const prevCount = this.state.proposals.length;
                // CONSOLIDA em vez de substituir: cada polling traz o que as
                // agências responderam desde a consulta anterior. Substituir a
                // lista fazia a melhor tarifa sumir quando ela não vinha no
                // lote seguinte.
                const stats = BenetripProposals.mergeBatch(this.state.proposalStore, data.proposals, Date.now());
                if (this.state.cicloQuantidadeInicial === 0) this.state.cicloQuantidadeInicial = prevCount;
                this.state.cicloAdicionadas += stats.added;
                this.state.cicloAtualizadas += stats.updated;
                this.state.cicloDescartadas += stats.skipped;
                // Links do fornecedor expiram: a oferta continua na lista,
                // marcada, em vez de sumir sem explicação (regra em
                // benetrip-proposals.js).
                if (BenetripProposals.marcarLinksExpirados) {
                    BenetripProposals.marcarLinksExpirados(this.state.proposalStore, Date.now());
                }
                this.state.proposals = BenetripProposals.toList(this.state.proposalStore);
                this.state.lastUpdateAt = Date.now();
                this.setSearchStatus(stats.added > 0 || stats.updated > 0 ? 'lote_recebido' : 'buscando');
                console.log(`🧩 [Poll ${this.state.pollCount}] lote: +${stats.added} novas, ${stats.updated} atualizadas, ${stats.skipped} sem link | acumulado: ${this.state.proposals.length}`);

                this.updateFilterBounds();
                this.updateAirportsMap();

                const total = this.state.proposals.length;
                if(total >= 5 && !this.state.resultsShown){
                    this.state.resultsShown=true;
                    this.showResults();
                    this.showSearchingBanner(true);
                    console.log(`📋 [Poll ${this.state.pollCount}] First render with ${total} results`);
                } else if(this.state.resultsShown && total !== prevCount) {
                    // Debounced re-render to avoid jank on mobile
                    this.debouncedRender();
                    this.checkForBetterPrice(this.state.proposals);
                    console.log(`📋 [Poll ${this.state.pollCount}] Queued re-render: ${prevCount} → ${total} results`);
                }
            }

            const pct=Math.min(90,20+(this.state.pollCount/this.state.maxPolls)*70);
            const acumulado=this.state.proposals.length;
            this.setProgress(pct,acumulado>0?`${acumulado} ofertas encontradas...`:'Consultando agências...');
            if(data.completed){this.state.searchComplete=true;this.finishSearch();return;}
            this.state.pollTimer=setTimeout(()=>this.poll(),this.state.pollCount<5?2000:1500);
        }catch(e){console.warn('Poll:',e.message);this.state.pollTimer=setTimeout(()=>this.poll(),2000);}
    },

    /**
     * Debounced render: waits 500ms after last call before actually rendering.
     * Prevents rapid-fire re-renders during fast polling that cause mobile jank.
     */
    debouncedRender() {
        if (this.state.renderDebounceTimer) clearTimeout(this.state.renderDebounceTimer);
        this.state.renderDebounceTimer = setTimeout(() => {
            this.renderCards();
            this.state.renderDebounceTimer = null;
        }, 500);
    },

    finishSearch(){
        if(this.state.pollTimer)clearTimeout(this.state.pollTimer);
        if(this.state.tipInterval)clearInterval(this.state.tipInterval);
        if(this.state.renderDebounceTimer){clearTimeout(this.state.renderDebounceTimer);this.state.renderDebounceTimer=null;}
        // "Concluída" quando o fornecedor fechou a busca; "interrompida" quando
        // paramos por limite de polling e os resultados são parciais.
        const concluidaPeloFornecedor = this.state.searchComplete === true;
        this.setSearchStatus(concluidaPeloFornecedor ? 'concluida' : 'interrompida');
        this.setProgress(100, concluidaPeloFornecedor ? 'Busca concluída' : 'Busca interrompida, resultados parciais');

        const resumo = BenetripProposals.resumoDaBusca ? BenetripProposals.resumoDaBusca({
            quantidadeInicial: this.state.cicloQuantidadeInicial || 0,
            quantidadeFinal: this.state.proposals.length,
            adicionadas: this.state.cicloAdicionadas || 0,
            atualizadas: this.state.cicloAtualizadas || 0,
            descartadasSemLink: this.state.cicloDescartadas || 0,
            lotes: this.state.pollCount || 0,
            tempoTotalMs: this.state.searchStartedAt ? Date.now() - this.state.searchStartedAt : 0,
        }) : null;
        if (resumo) {
            console.log(`📈 Ciclo da busca: ${resumo.quantidadeInicial} → ${resumo.quantidadeFinal} ofertas | +${resumo.adicionadas} novas, ${resumo.atualizadas} atualizadas, ${resumo.descartadasSemLink} descartadas sem link | ${resumo.lotes} lotes em ${(resumo.tempoTotalMs / 1000).toFixed(1)}s`);
            this.state.resumoBusca = resumo;
        }

        if(this.state.proposals.length===0){this.showPanel('empty');return;}
        this.updateFilterBounds();this.populateAirlinesFilter();this.populateAirportsFilter();
        this.showSearchingBanner(false);
        if(!this.state.resultsShown) this.showResults();
        else this.renderCards();

        // ══ AUTO-SAVE ══
        if (typeof BenetripAutoSave !== 'undefined') {
            BenetripAutoSave.salvarBuscaVoos(this.state.params, this.state.proposals);
        }
    },

    fmtClock(ts) {
        if (!ts) return '';
        return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    },

    // Horário da última atualização: deixa claro que a lista só cresce
    // enquanto a busca roda, e quando ela parou de receber lotes.
    updateLastUpdateLabel() {
        const el = document.getElementById('last-update-label');
        if (!el) return;
        const hora = this.fmtClock(this.state.lastUpdateAt);
        el.textContent = hora ? `Atualizado às ${hora}` : '';
        el.style.display = hora ? 'inline' : 'none';
    },

    // ══════════════════════════════════════════════════════════
    // ESTADOS EXPLÍCITOS DA BUSCA
    // O usuário precisa saber se ainda estamos recebendo ofertas, quando
    // chegou o último lote e, principalmente, quando a busca terminou.
    // ══════════════════════════════════════════════════════════
    SEARCH_STATUS_TEXTO: {
        buscando: { texto: 'Buscando novas ofertas', classe: 'status-buscando', vivo: true },
        lote_recebido: { texto: 'Último lote recebido às {hora}', classe: 'status-lote', vivo: true },
        concluida: { texto: 'Busca concluída', classe: 'status-concluida', vivo: false },
        interrompida: { texto: 'Busca interrompida, resultados parciais', classe: 'status-interrompida', vivo: false },
    },

    setSearchStatus(status) {
        this.state.searchStatus = status;
        const info = this.SEARCH_STATUS_TEXTO[status] || this.SEARCH_STATUS_TEXTO.buscando;
        const el = document.getElementById('search-status-label');
        if (el) {
            el.textContent = info.texto.replace('{hora}', this.fmtClock(this.state.lastUpdateAt));
            el.className = `search-status ${info.classe}`;
        }
        // Ao final do polling a mensagem de "ainda buscando" sai da tela
        if (!info.vivo) this.showSearchingBanner(false);
        this.updateLastUpdateLabel();
    },

    showSearchingBanner(show) {
        let banner = document.getElementById('searching-banner');
        if (show) {
            if (!banner) {
                banner = document.createElement('div');
                banner.id = 'searching-banner';
                banner.className = 'searching-banner';
                banner.innerHTML = `<div class="searching-banner-inner" role="status" aria-live="polite"><div class="searching-banner-pulse"></div><span>🔍 Buscando novas ofertas. A lista só cresce, nada some daqui.</span> <span class="search-status status-buscando" id="search-status-label">Buscando novas ofertas</span></div>`;
                const resultsInfo = document.querySelector('.results-info');
                if (resultsInfo) resultsInfo.parentNode.insertBefore(banner, resultsInfo);
            }
            banner.style.display = 'block';
        } else {
            if (banner) {
                banner.style.transition = 'opacity 0.5s ease';
                banner.style.opacity = '0';
                setTimeout(() => { if (banner.parentNode) banner.parentNode.removeChild(banner); }, 500);
            }
        }
    },

    checkForBetterPrice(proposals) {
        if (!proposals.length) return;
        const sorted = [...proposals].sort((a, b) => a.price - b.price);
        const currentBest = this.pricePerPerson(sorted[0].price);
        if (currentBest < this.state.previousBestPrice && this.state.previousBestPrice !== Infinity) {
            console.log(`💰 Better price found: ${this.fmtPrice(this.state.previousBestPrice)} → ${this.fmtPrice(currentBest)}`);
            const cheapTab = document.querySelector('.sort-tab[data-sort="cheapest"] .sort-val');
            if (cheapTab) { cheapTab.classList.add('price-improved'); setTimeout(() => cheapTab.classList.remove('price-improved'), 2000); }
            const firstCard = document.querySelector('.flight-card');
            if (firstCard) { firstCard.classList.add('card-new-best'); setTimeout(() => firstCard.classList.remove('card-new-best'), 2500); }
        }
        this.state.previousBestPrice = currentBest;
    },

    retrySearch(){this.resetSearchState();this.showPanel('loading');this.startSearch()},
    showError(msg){document.getElementById('error-msg').textContent=msg;this.showPanel('error')},
    showResults(){this.showPanel('results');this.populateAirlinesFilter();this.populateAirportsFilter();this.updateTimeReturnVisibility();this.renderCards();window.scrollTo({top:0,behavior:'smooth'})},
    setProgress(pct,msg){const b=document.getElementById('progress-fill');if(b)b.style.width=`${pct}%`;const m=document.getElementById('loading-msg');if(m)m.textContent=msg},
    startTips(){const tips=[`💡 Preços por pessoa, ${this.state.params.return_date?'ida e volta':'só ida'}`,'✈️ Comparando dezenas de companhias','🔍 Buscando as melhores tarifas','💰 Preços na moeda escolhida','🐕 A Tripinha farejando ofertas!','⏰ Busca leva até 60 segundos'];let i=0;{const el0=document.getElementById('loading-tip');if(el0)el0.textContent=tips[0]}this.state.tipInterval=setInterval(()=>{i=(i+1)%tips.length;const el=document.getElementById('loading-tip');if(el)el.textContent=tips[i]},4000)},

    // ================================================================
    // FORMAT HELPERS
    // ================================================================
    fmtPrice(v){const c=this.CURRENCY[this.state.params.currency]||this.CURRENCY.BRL;return`${c.sym} ${Math.round(v).toLocaleString('pt-BR')}`},
    fmtDuration(min){if(!min||min<=0)return'--';const h=Math.floor(min/60),m=min%60;return h===0?`${m}min`:m===0?`${h}h`:`${h}h${String(m).padStart(2,'0')}`},
    fmtTime(t){return(t||'--:--').substring(0,5)},
    fmtMinToTime(m){return`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`},
    timeToMin(t){if(!t)return 0;const[h,m]=t.substring(0,5).split(':').map(Number);return(h||0)*60+(m||0)},
    stopsClass(s){return s===0?'s0':s===1?'s1':'s2'},
    stopsText(s){return s===0?'Direto':s===1?'1 parada':`${s} paradas`},
    airlineLogo(iata){return iata?`https://pics.avs.io/60/60/${iata}.png`:''},

    /**
     * Preço por pessoa: o total vem para todos os passageiros e é dividido
     * apenas pelos PAGANTES (adultos + crianças). Bebê de colo não entra na
     * divisão — incluí-lo reduzia artificialmente o valor exibido aqui e
     * fazia esta tela discordar do Comparar Voos para a mesma família.
     * Regra compartilhada em assets/js/benetrip-price.js.
     */
    pricePerPerson(total){
        const {adults, children} = this.state.params;
        if (typeof BenetripPrice !== 'undefined') {
            return BenetripPrice.porPessoa(total, { adultos: adults, criancas: children }) ?? total;
        }
        const pax = Math.max(1, (adults || 1) + (children || 0));
        return Math.round(total / pax);
    },

    /**
     * Detect if arrival is on a different day than departure.
     * Returns day difference like +1, +2, or 0 if same day.
     */
    getDayDiff(depDate, depTime, arrDate, arrTime) {
        if (!depDate || !arrDate) return 0;
        try {
            const dep = new Date(`${depDate}T${depTime || '00:00'}:00`);
            const arr = new Date(`${arrDate}T${arrTime || '00:00'}:00`);
            const diffMs = arr.setHours(0,0,0,0) - dep.setHours(0,0,0,0);
            return Math.round(diffMs / 86400000);
        } catch(e) { return 0; }
    },

    // ================================================================
    // AIRPORT MAP (NEW)
    // ================================================================
    updateAirportsMap() {
        const airports = {};
        for (const p of this.state.proposals) {
            for (const seg of (p.segments || [])) {
                const depCode = seg.departure_airport;
                const arrCode = seg.arrival_airport;
                if (depCode) {
                    if (!airports[depCode]) airports[depCode] = { name: depCode, count: 0, flights: new Set() };
                    airports[depCode].count++;
                    // Collect from individual flights for names
                    for (const f of (seg.flights || [])) {
                        if (f.departure_airport) airports[f.departure_airport] = airports[f.departure_airport] || { name: f.departure_airport, count: 0, flights: new Set() };
                        if (f.arrival_airport) airports[f.arrival_airport] = airports[f.arrival_airport] || { name: f.arrival_airport, count: 0, flights: new Set() };
                    }
                }
                if (arrCode) {
                    if (!airports[arrCode]) airports[arrCode] = { name: arrCode, count: 0, flights: new Set() };
                    airports[arrCode].count++;
                }
            }
        }
        this.state.allAirports = airports;
    },

    // ================================================================
    // FILTER BOUNDS
    // ================================================================
    updateFilterBounds(){
        const pp=this.state.proposals;if(!pp.length)return;
        const prices=pp.map(p=>this.pricePerPerson(p.price)).filter(v=>v>0&&isFinite(v));
        if(prices.length){this.state.priceBounds={min:Math.min(...prices),max:Math.max(...prices)};}
        const durs=pp.map(p=>p.segments?.[0]?.total_duration||p.total_duration).filter(v=>v>0);
        if(durs.length){this.state.durationBounds={min:Math.min(...durs),max:Math.max(...durs)};}
        const airlines={};
        for(const p of pp){const ppp=this.pricePerPerson(p.price);for(const seg of(p.segments||[]))for(const f of(seg.flights||[])){const c=f.airline;if(c&&(!airlines[c]||ppp<airlines[c].minPrice))airlines[c]={name:f.airline_name||c,minPrice:ppp};}}
        this.state.allAirlines=airlines;
        const ps=document.getElementById('fr-price-max');
        if(ps){ps.min=Math.floor(this.state.priceBounds.min);ps.max=Math.ceil(this.state.priceBounds.max);if(this.state.filters.priceMax===Infinity)ps.value=ps.max;document.getElementById('fv-price-min').textContent=this.fmtPrice(this.state.priceBounds.min);document.getElementById('fv-price-max').textContent=this.fmtPrice(this.state.filters.priceMax===Infinity?this.state.priceBounds.max:this.state.filters.priceMax);}
        const ds=document.getElementById('fr-duration-max');
        if(ds){ds.min=Math.floor(this.state.durationBounds.min);ds.max=Math.ceil(this.state.durationBounds.max);if(this.state.filters.durationMax===Infinity)ds.value=ds.max;document.getElementById('fv-dur-val').textContent=this.fmtDuration(this.state.filters.durationMax===Infinity?this.state.durationBounds.max:this.state.filters.durationMax);}
    },

    updateTimeReturnVisibility(){
        const has=!!this.state.params.return_date;
        document.querySelectorAll('#fp-times-return,#fp-times-return-arr').forEach(el=>{if(el)el.style.display=has?'block':'none'});
    },

    // ================================================================
    // AIRLINES FILTER
    // ================================================================
    populateAirlinesFilter(){
        const list=document.getElementById('fp-airline-list');
        const entries=Object.entries(this.state.allAirlines).sort((a,b)=>a[1].minPrice-b[1].minPrice);
        if(!entries.length){list.innerHTML='<p class="fp-empty">Nenhuma companhia</p>';return;}
        list.innerHTML=entries.map(([code,info])=>`<label class="fp-opt"><input type="checkbox" name="airline" value="${code}" checked><img class="fp-airline-logo" src="${this.airlineLogo(code)}" alt="${code}" onerror="this.style.display='none'"><span class="fp-airline-name">${this.esc(info.name)}</span><span class="fp-airline-price">a partir de ${this.fmtPrice(info.minPrice)}</span></label>`).join('');
        list.querySelectorAll('input[name="airline"]').forEach(cb=>cb.addEventListener('change',()=>this.onAirlineChange()));
    },

    onAirlineChange(){
        const checked=[...document.querySelectorAll('#fp-airline-list input:checked')].map(i=>i.value);
        const total=document.querySelectorAll('#fp-airline-list input').length;
        this.state.filters.airlines=checked.length===total?'all':new Set(checked);
        this.applyFilters();
    },

    // ================================================================
    // AIRPORTS FILTER (NEW)
    // ================================================================
    populateAirportsFilter(){
        const list=document.getElementById('fp-airport-list');
        if (!list) return;
        const airports = this.state.allAirports;
        const entries = Object.entries(airports).sort((a,b) => b[1].count - a[1].count);

        // Only show airport filter if there are multiple airports (meaning city code was used)
        const chipEl = document.getElementById('fc-airports');
        if (entries.length <= 2) {
            // Simple origin→dest, no need for airport filter
            if (chipEl) chipEl.style.display = 'none';
            return;
        }
        if (chipEl) chipEl.style.display = 'inline-flex';

        list.innerHTML = entries.map(([code, info]) =>
            `<label class="fp-opt"><input type="checkbox" name="airport" value="${code}" checked><span class="fp-airport-code">${code}</span><span class="fp-airport-name">${info.name}</span><span class="fp-airport-count">${info.count} voos</span></label>`
        ).join('');
        list.querySelectorAll('input[name="airport"]').forEach(cb => cb.addEventListener('change', () => this.onAirportChange()));
    },

    onAirportChange(){
        const checked = [...document.querySelectorAll('#fp-airport-list input:checked')].map(i => i.value);
        const total = document.querySelectorAll('#fp-airport-list input').length;
        this.state.filters.airports = checked.length === total ? 'all' : new Set(checked);
        this.applyFilters();
    },

    // ================================================================
    // SETUP SORT + FILTER UI
    // ================================================================
    setupSortTabs(){
        document.querySelectorAll('.sort-tab').forEach(tab=>{
            tab.addEventListener('click',()=>{
                document.querySelectorAll('.sort-tab').forEach(t=>t.classList.remove('active'));
                tab.classList.add('active');this.state.sortBy=tab.dataset.sort;this.state.displayedCount=0;this.renderCards();
            });
        });
    },

    setupFilterChips(){
        const map={'fc-stops':'fp-stops','fc-airlines':'fp-airlines','fc-airports':'fp-airports','fc-times':'fp-times','fc-price':'fp-price','fc-duration':'fp-duration'};
        for(const[cid,pid]of Object.entries(map)){
            const el = document.getElementById(cid);
            if(el) el.addEventListener('click',e=>{e.stopPropagation();this.togglePanel(pid);});
        }
        document.getElementById('fc-clear')?.addEventListener('click',()=>{this.resetFilters();this.populateAirlinesFilter();this.populateAirportsFilter();this.applyFilters();});
        document.addEventListener('click',e=>{if(this.state.activePanel){const p=document.getElementById(this.state.activePanel);if(p&&!p.contains(e.target)&&!e.target.closest('.filter-chip'))this.closePanel();}});
        document.getElementById('filter-overlay')?.addEventListener('click',()=>this.closePanel());
    },

    setupFilterPanels(){
        document.querySelectorAll('.fp-close').forEach(b=>b.addEventListener('click',()=>this.closePanel()));
        // Stops
        document.querySelectorAll('#fp-stops input[name="stops"]').forEach(cb=>{
            cb.addEventListener('change',()=>{
                if(cb.value==='all'){document.querySelectorAll('#fp-stops input').forEach(i=>i.checked=cb.checked);this.state.filters.stops='all';}
                else{document.querySelector('#fp-stops input[value="all"]').checked=false;const c=[...document.querySelectorAll('#fp-stops input:checked:not([value="all"])')].map(i=>parseInt(i.value));this.state.filters.stops=c.length===0||c.length===3?'all':c;if(this.state.filters.stops==='all')document.querySelector('#fp-stops input[value="all"]').checked=true;}
                this.applyFilters();
            });
        });
        // Airlines actions
        document.getElementById('fp-airlines-all')?.addEventListener('click',()=>{document.querySelectorAll('#fp-airline-list input').forEach(i=>i.checked=true);this.state.filters.airlines='all';this.applyFilters();});
        document.getElementById('fp-airlines-none')?.addEventListener('click',()=>{document.querySelectorAll('#fp-airline-list input').forEach(i=>i.checked=false);this.state.filters.airlines=new Set();this.applyFilters();});
        // Airports actions (NEW)
        document.getElementById('fp-airports-all')?.addEventListener('click',()=>{document.querySelectorAll('#fp-airport-list input').forEach(i=>i.checked=true);this.state.filters.airports='all';this.applyFilters();});
        document.getElementById('fp-airports-none')?.addEventListener('click',()=>{document.querySelectorAll('#fp-airport-list input').forEach(i=>i.checked=false);this.state.filters.airports=new Set();this.applyFilters();});

        // Time sliders
        const ts=[
            ['fr-dep-go-min','fr-dep-go-max','fv-dep-go-min','fv-dep-go-max','depGoMin','depGoMax'],
            ['fr-arr-go-min','fr-arr-go-max','fv-arr-go-min','fv-arr-go-max','arrGoMin','arrGoMax'],
            ['fr-dep-ret-min','fr-dep-ret-max','fv-dep-ret-min','fv-dep-ret-max','depRetMin','depRetMax'],
            ['fr-arr-ret-min','fr-arr-ret-max','fv-arr-ret-min','fv-arr-ret-max','arrRetMin','arrRetMax']
        ];
        for(const[minId,maxId,minL,maxL,minK,maxK]of ts){
            const mn=document.getElementById(minId),mx=document.getElementById(maxId);if(!mn||!mx)continue;
            const upd=()=>{
                const mnEl=document.getElementById(minL), mxEl=document.getElementById(maxL);
                if(mnEl) mnEl.textContent=this.fmtMinToTime(parseInt(mn.value));
                if(mxEl) mxEl.textContent=this.fmtMinToTime(parseInt(mx.value));
            };
            mn.addEventListener('input',()=>{if(parseInt(mn.value)>parseInt(mx.value))mn.value=mx.value;this.state.filters[minK]=parseInt(mn.value);upd();});
            mx.addEventListener('input',()=>{if(parseInt(mx.value)<parseInt(mn.value))mx.value=mn.value;this.state.filters[maxK]=parseInt(mx.value);upd();});
            mn.addEventListener('change',()=>this.applyFilters());
            mx.addEventListener('change',()=>this.applyFilters());
        }
        // Price slider
        const ps=document.getElementById('fr-price-max');
        if(ps){ps.addEventListener('input',()=>{this.state.filters.priceMax=parseInt(ps.value);document.getElementById('fv-price-max').textContent=this.fmtPrice(parseInt(ps.value));});ps.addEventListener('change',()=>this.applyFilters());}
        // Duration slider
        const ds=document.getElementById('fr-duration-max');
        if(ds){ds.addEventListener('input',()=>{this.state.filters.durationMax=parseInt(ds.value);document.getElementById('fv-dur-val').textContent=this.fmtDuration(parseInt(ds.value));});ds.addEventListener('change',()=>this.applyFilters());}
        // Load more
        document.getElementById('btn-load-more')?.addEventListener('click',()=>{this.state.displayedCount+=this.state.perPage;this.renderCards(true);});
    },

    togglePanel(pid){
        if(this.state.activePanel===pid){this.closePanel();return;}
        this.closePanel();
        const p=document.getElementById(pid);
        if(p){p.style.display='block';this.state.activePanel=pid;document.getElementById('filter-overlay').classList.add('open');
        const cm={'fp-stops':'fc-stops','fp-airlines':'fc-airlines','fp-airports':'fc-airports','fp-times':'fc-times','fp-price':'fc-price','fp-duration':'fc-duration'};
        document.getElementById(cm[pid])?.classList.add('active');}
    },

    closePanel(){
        if(this.state.activePanel){const el=document.getElementById(this.state.activePanel);if(el)el.style.display='none';}
        document.querySelectorAll('.filter-chip').forEach(c=>c.classList.remove('active'));
        this.updateChipStates();this.state.activePanel=null;
        document.getElementById('filter-overlay').classList.remove('open');
    },

    // ================================================================
    // FILTERS
    // ================================================================
    resetFilters(){
        this.state.filters={stops:'all',airlines:'all',airports:'all',depGoMin:0,depGoMax:1439,arrGoMin:0,arrGoMax:1439,depRetMin:0,depRetMax:1439,arrRetMin:0,arrRetMax:1439,priceMax:Infinity,durationMax:Infinity};
        document.querySelectorAll('#fp-stops input').forEach(i=>i.checked=true);
        document.querySelectorAll('#fp-airline-list input').forEach(i=>i.checked=true);
        document.querySelectorAll('#fp-airport-list input').forEach(i=>i.checked=true);
        ['fr-dep-go-min','fr-arr-go-min','fr-dep-ret-min','fr-arr-ret-min'].forEach(id=>{const el=document.getElementById(id);if(el)el.value=0;});
        ['fr-dep-go-max','fr-arr-go-max','fr-dep-ret-max','fr-arr-ret-max'].forEach(id=>{const el=document.getElementById(id);if(el)el.value=1439;});
        ['fv-dep-go-min','fv-arr-go-min','fv-dep-ret-min','fv-arr-ret-min'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent='00:00';});
        ['fv-dep-go-max','fv-arr-go-max','fv-dep-ret-max','fv-arr-ret-max'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent='23:59';});
        const ps=document.getElementById('fr-price-max');if(ps)ps.value=ps.max;
        const ds=document.getElementById('fr-duration-max');if(ds)ds.value=ds.max;
        this.updateChipStates();
        document.getElementById('active-filters').style.display='none';
        const fcClear = document.getElementById('fc-clear');
        if(fcClear) fcClear.style.display='none';
    },

    applyFilters(){this.state.displayedCount=0;this.updateChipStates();this.updateActiveTags();this.renderCards();},

    updateChipStates(){
        const f=this.state.filters;
        const s=(id,c)=>{const el=document.getElementById(id);if(el)el.classList.toggle('has-filter',c);};
        s('fc-stops',f.stops!=='all');
        s('fc-airlines',f.airlines!=='all');
        s('fc-airports',f.airports!=='all');
        s('fc-times',f.depGoMin>0||f.depGoMax<1439||f.arrGoMin>0||f.arrGoMax<1439||f.depRetMin>0||f.depRetMax<1439||f.arrRetMin>0||f.arrRetMax<1439);
        s('fc-price',f.priceMax!==Infinity&&f.priceMax<this.state.priceBounds.max);
        s('fc-duration',f.durationMax!==Infinity&&f.durationMax<this.state.durationBounds.max);
        const fcClear = document.getElementById('fc-clear');
        if(fcClear) fcClear.style.display=document.querySelector('.filter-chip.has-filter')?'inline-flex':'none';
    },

    updateActiveTags(){
        const f=this.state.filters, tags=[];
        if(f.stops!=='all')tags.push({label:`Paradas: ${f.stops.map(s=>s===0?'Direto':s===1?'1':'+2').join(', ')}`,clear:()=>{f.stops='all';document.querySelectorAll('#fp-stops input').forEach(i=>i.checked=true);}});
        if(f.airlines!=='all'){const n=f.airlines.size,t=Object.keys(this.state.allAirlines).length;tags.push({label:`${n}/${t} cias`,clear:()=>{f.airlines='all';document.querySelectorAll('#fp-airline-list input').forEach(i=>i.checked=true);}});}
        if(f.airports!=='all'){const n=f.airports.size,t=Object.keys(this.state.allAirports).length;tags.push({label:`${n}/${t} aeroportos`,clear:()=>{f.airports='all';document.querySelectorAll('#fp-airport-list input').forEach(i=>i.checked=true);}});}
        if(f.priceMax!==Infinity&&f.priceMax<this.state.priceBounds.max)tags.push({label:`Até ${this.fmtPrice(f.priceMax)}`,clear:()=>{f.priceMax=Infinity;const s=document.getElementById('fr-price-max');if(s)s.value=s.max;}});
        if(f.durationMax!==Infinity&&f.durationMax<this.state.durationBounds.max)tags.push({label:`Até ${this.fmtDuration(f.durationMax)}`,clear:()=>{f.durationMax=Infinity;const s=document.getElementById('fr-duration-max');if(s)s.value=s.max;}});
        if(f.depGoMin>0||f.depGoMax<1439)tags.push({label:`Partida ida: ${this.fmtMinToTime(f.depGoMin)}–${this.fmtMinToTime(f.depGoMax)}`,clear:()=>{f.depGoMin=0;f.depGoMax=1439;const mn=document.getElementById('fr-dep-go-min'),mx=document.getElementById('fr-dep-go-max');if(mn)mn.value=0;if(mx)mx.value=1439;}});
        if(f.arrGoMin>0||f.arrGoMax<1439)tags.push({label:`Chegada ida: ${this.fmtMinToTime(f.arrGoMin)}–${this.fmtMinToTime(f.arrGoMax)}`,clear:()=>{f.arrGoMin=0;f.arrGoMax=1439;const mn=document.getElementById('fr-arr-go-min'),mx=document.getElementById('fr-arr-go-max');if(mn)mn.value=0;if(mx)mx.value=1439;}});
        const c=document.getElementById('active-filters'),l=document.getElementById('active-filters-list');
        if(!tags.length){c.style.display='none';return;}
        c.style.display='block';
        l.innerHTML=tags.map((t,i)=>`<span class="af-tag">${t.label}<button data-i="${i}">✕</button></span>`).join('');
        l.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{tags[parseInt(b.dataset.i)].clear();this.applyFilters();}));
    },

    // ================================================================
    // GET FILTERED + SORTED
    // ================================================================
    getFiltered(){
        const f=this.state.filters;
        let list=[...this.state.proposals];

        // Stops filter
        if(f.stops!=='all'){const a=f.stops.map(Number);list=list.filter(p=>{const ms=p.max_stops||Math.max(...(p.segments||[]).map(s=>s.stops));return a.some(v=>v===2?ms>=2:ms===v);});}

        // Airlines filter
        if(f.airlines!=='all'&&f.airlines.size>0)list=list.filter(p=>(p.carriers||[]).some(c=>f.airlines.has(c)));
        else if(f.airlines!=='all'&&f.airlines.size===0)list=[];

        // Airports filter (NEW)
        if(f.airports!=='all'&&f.airports.size>0){
            list=list.filter(p=>{
                const segs=p.segments||[];
                return segs.every(seg=>{
                    const dep=seg.departure_airport;
                    const arr=seg.arrival_airport;
                    return (!dep||f.airports.has(dep))&&(!arr||f.airports.has(arr));
                });
            });
        } else if(f.airports!=='all'&&f.airports.size===0) list=[];

        // Time filters
        list=list.filter(p=>{
            const segs=p.segments||[];const ida=segs[0],volta=segs[1];
            if(ida){const d=this.timeToMin(ida.departure_time),a=this.timeToMin(ida.arrival_time);if(d<f.depGoMin||d>f.depGoMax||a<f.arrGoMin||a>f.arrGoMax)return false;}
            if(volta){const d=this.timeToMin(volta.departure_time),a=this.timeToMin(volta.arrival_time);if(d<f.depRetMin||d>f.depRetMax||a<f.arrRetMin||a>f.arrRetMax)return false;}
            return true;
        });

        // Price filter
        if(f.priceMax!==Infinity)list=list.filter(p=>this.pricePerPerson(p.price)<=f.priceMax);

        // Duration filter
        if(f.durationMax!==Infinity)list=list.filter(p=>{const d=p.segments?.[0]?.total_duration||p.total_duration;return d<=f.durationMax;});

        // Sort
        switch(this.state.sortBy){
            case'cheapest':list.sort((a,b)=>a.price-b.price);break;
            case'fastest':list.sort((a,b)=>(a.total_duration||Infinity)-(b.total_duration||Infinity));break;
            case'best':{
                // IMPROVED: Normalized score combining price and duration
                // Normalizes both to 0-1 range then weights: 60% price, 40% duration
                const {min:pMin,max:pMax}=this.state.priceBounds;
                const {min:dMin,max:dMax}=this.state.durationBounds;
                const pRange=Math.max(pMax-pMin,1);
                const dRange=Math.max(dMax-dMin,1);
                list.sort((a,b)=>{
                    const pA=(this.pricePerPerson(a.price)-pMin)/pRange;
                    const pB=(this.pricePerPerson(b.price)-pMin)/pRange;
                    const dA=((a.segments?.[0]?.total_duration||a.total_duration||dMax)-dMin)/dRange;
                    const dB=((b.segments?.[0]?.total_duration||b.total_duration||dMax)-dMin)/dRange;
                    // Also factor in stops: direct=0, 1 stop=0.1, 2+=0.2
                    const sA=Math.min((a.max_stops||0)*0.1, 0.2);
                    const sB=Math.min((b.max_stops||0)*0.1, 0.2);
                    return (0.55*pA + 0.30*dA + 0.15*sA) - (0.55*pB + 0.30*dB + 0.15*sB);
                });
                break;
            }
        }
        return list;
    },

    // ================================================================
    // RENDER
    // ================================================================
    renderCards(append=false){
        const sorted=this.getFiltered();
        if(sorted.length>0){
            const ch=[...sorted].sort((a,b)=>a.price-b.price)[0];
            const fa=[...sorted].sort((a,b)=>(a.total_duration||Infinity)-(b.total_duration||Infinity))[0];
            const be=[...sorted].sort((a,b)=>(a.price/1000+(a.total_duration||0)/60)-(b.price/1000+(b.total_duration||0)/60))[0];
            document.getElementById('sv-cheap').textContent=this.fmtPrice(this.pricePerPerson(ch.price));
            document.getElementById('sv-fast').textContent=this.fmtDuration(fa.total_duration);
            document.getElementById('sv-best').textContent=this.fmtPrice(this.pricePerPerson(be.price));
        }
        document.getElementById('r-count').textContent=`${sorted.length} resultado${sorted.length!==1?'s':''}`;
        this.updateLastUpdateLabel();
        const cur=this.CURRENCY[this.state.params.currency]||this.CURRENCY.BRL;
        document.getElementById('r-currency').textContent=`Preços por pessoa em ${cur.name} (${this.state.params.currency})`;
        const container=document.getElementById('results-list');
        if(!append){this.state.displayedCount=Math.min(this.state.perPage,sorted.length);container.innerHTML=sorted.slice(0,this.state.displayedCount).map(p=>this.cardHtml(p)).join('');}
        else{this.state.displayedCount=Math.min(this.state.displayedCount,sorted.length);container.insertAdjacentHTML('beforeend',sorted.slice(container.children.length,this.state.displayedCount).map(p=>this.cardHtml(p)).join(''));}
        const lm=document.getElementById('load-more-wrap');if(lm)lm.style.display=this.state.displayedCount<sorted.length?'block':'none';
    },

    // Nome de companhia, agência e códigos vêm do fornecedor: escapar antes
    // de qualquer innerHTML.
    esc(t) {
        if (window.BenetripSafe) return window.BenetripSafe.escapeHtml(t);
        return String(t === null || t === undefined ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    cardHtml(p){
        const pp=this.pricePerPerson(p.price);
        const isRet=p.segments?.length>1;
        const operatorCount = (p.all_terms || []).length;
        const userCurrency = this.state.params.currency;

        // Check if best gate sells in a different currency
        const bestTermCurrency = p.term_currency || null;
        const currencyMismatch = bestTermCurrency && bestTermCurrency.toUpperCase() !== userCurrency.toUpperCase();

        const segs=(p.segments||[]).map(seg=>{
            const al=seg.flights[0]?.airline||'',aln=seg.flights[0]?.airline_name||al;
            const via=seg.flights.length>1?seg.flights.slice(0,-1).map(f=>f.arrival_airport).join(', '):'';

            // +1 day detection
            const dayDiff = this.getDayDiff(seg.departure_date, seg.departure_time, seg.arrival_date, seg.arrival_time);
            const dayDiffHtml = dayDiff > 0 ? `<span class="fc-day-diff">+${dayDiff}</span>` : '';

            return`<div class="fc-seg"><div class="fc-seg-time"><div class="fc-time">${this.fmtTime(seg.departure_time)}</div><div class="fc-airport">${this.esc(seg.departure_airport)}</div></div><div class="fc-line"><span class="fc-dur">${this.fmtDuration(seg.total_duration)}</span><div class="fc-line-bar"></div><span class="fc-stops ${this.stopsClass(seg.stops)}">${this.stopsText(seg.stops)}</span>${via?`<span class="fc-stop-via">${this.esc(via)}</span>`:''}</div><div class="fc-seg-time"><div class="fc-time">${this.fmtTime(seg.arrival_time)}${dayDiffHtml}</div><div class="fc-airport">${this.esc(seg.arrival_airport)}</div></div><div class="fc-airline"><img class="fc-al-logo" src="${this.airlineLogo(al)}" alt="${this.esc(aln)}" onerror="this.style.display='none'"><span class="fc-al-name">${this.esc(aln)}</span></div></div>`;
        }).join('');

        // Baggage info
        let baggageHtml = '';
        if (p.baggage) {
            const items = [];
            if (p.baggage.handbags !== null && p.baggage.handbags !== undefined) {
                // handbags is typically an object like {0: "1PC"} per segment
                const hasHandbag = typeof p.baggage.handbags === 'object'
                    ? Object.values(p.baggage.handbags).some(v => v && v !== '0PC' && v !== '0')
                    : !!p.baggage.handbags;
                items.push(`<span class="fc-bag-item"><span class="fc-bag-icon">${hasHandbag ? '👜' : ''}</span><span class="${hasHandbag?'fc-bag-yes':'fc-bag-no'}">${hasHandbag?'Mão':'Sem mão'}</span></span>`);
            }
            if (p.baggage.baggage !== null && p.baggage.baggage !== undefined) {
                const hasBag = typeof p.baggage.baggage === 'object'
                    ? Object.values(p.baggage.baggage).some(v => v && v !== '0PC' && v !== '0' && v !== 0)
                    : !!p.baggage.baggage;
                items.push(`<span class="fc-bag-item"><span class="fc-bag-icon">${hasBag ? '🧳' : ''}</span><span class="${hasBag?'fc-bag-yes':'fc-bag-no'}">${hasBag?'Despachada':'Sem despachar'}</span></span>`);
            }
            if (items.length > 0) {
                baggageHtml = `<div class="fc-baggage">${items.join('')}</div>`;
            }
        }

        // Currency warning
        let currencyWarnHtml = '';
        if (currencyMismatch) {
            currencyWarnHtml = `<div class="fc-currency-warn"><span class="fc-currency-warn-icon">💱</span> Preço convertido, a agência vende em ${this.esc(bestTermCurrency.toUpperCase())}</div>`;
        }

        // More offers with currency info
        const others=(p.all_terms||[]).slice(1,8);
        const more=others.length>0?`<div class="fc-more-toggle"><button class="fc-more-btn" onclick="BenetripVoos.toggleMore(this)">+${others.length} oferta${others.length>1?'s':''} de outr${others.length>1?'as agências':'a agência'}</button></div><div class="fc-more-list">${others.map(t=>{
            const termMismatch = t.original_currency && t.original_currency.toUpperCase() !== userCurrency.toUpperCase();
            const curWarn = termMismatch ? `<span class="fc-mo-cur-warn">(${t.original_currency})</span>` : '';
            return `<div class="fc-mo-row"><span class="fc-mo-gate">${this.esc(t.gate_name)}${curWarn}</span><span class="fc-mo-price">${this.fmtPrice(this.pricePerPerson(t.price))}</span><button class="fc-mo-book" onclick="BenetripVoos.book('${this.state.searchId}','${t.url}',this)">Reservar</button></div>`;
        }).join('')}</div>`:'';

        return`<div class="flight-card"><div class="fc-main"><div class="fc-segments">${segs}${baggageHtml}${currencyWarnHtml}</div><div class="fc-price-panel"><div><div class="fc-price">${this.fmtPrice(pp)}</div><div class="fc-price-lbl">por pessoa · ${isRet?'ida e volta':'só ida'}${(this.state.params.infants||0)>0?' · bebê de colo não entra na divisão':''}</div><div class="fc-gate">${this.esc(p.gate_name)}${operatorCount>1?` <span class="fc-gate-more">+${operatorCount-1}</span>`:''}</div></div><button class="fc-book" onclick="BenetripVoos.book('${this.state.searchId}','${p.terms_url}',this)">Reservar →</button>${p._linkExpirado?'<div class="fc-link-expirado">Oferta vista há mais de 15 minutos: o preço pode ter mudado no parceiro.</div>':''}</div></div>${more}</div>`;
    },

    toggleMore(btn){const l=btn.closest('.flight-card').querySelector('.fc-more-list');if(l){l.classList.toggle('open');btn.textContent=l.classList.contains('open')?'Menos ofertas':btn.textContent;}},

    // ================================================================
    // BOOKING
    // ================================================================
    async book(searchId,termsUrl,btn){
        if(!searchId||!termsUrl){alert('Dados indisponíveis. Busque novamente.');return;}
        const orig=btn.textContent;btn.textContent='Abrindo...';btn.classList.add('loading');
        try{
            const r=await fetch('/api/flight-click',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({search_id:searchId,terms_url:termsUrl})});
            if(!r.ok)throw new Error(`Erro ${r.status}`);
            const data=await r.json();
            if(data.method==='POST'&&data.params&&Object.keys(data.params).length>0)this.postRedirect(data.url,data.params);
            else window.open(data.url,'_blank');
        }catch(e){console.error('❌',e);alert('Link indisponível. Resultados expiram em 15 min.');}
        finally{btn.textContent=orig;btn.classList.remove('loading');}
    },

    postRedirect(url,params){
        const form=document.getElementById('redirect-form');form.action=url;form.target='_blank';form.innerHTML='';
        for(const[k,v]of Object.entries(params)){const i=document.createElement('input');i.type='hidden';i.name=k;i.value=v;form.appendChild(i);}
        form.submit();
    },
};

document.addEventListener('DOMContentLoaded',()=>BenetripVoos.init());
