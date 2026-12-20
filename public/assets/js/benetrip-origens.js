/**
 * BENETRIP ORIGENS v1.2 — origem escolhida na busca de cidade das páginas de
 * preço (/destinos-baratos e /escapadas)
 *
 * v1.2: combinarDestinos() aceita `prioridade` (menor vence antes do preço),
 *       usada nas escapadas para pôr à frente o voo que cabe na janela.
 * v1.1: combinarDestinos() para o seletor de aeroportos (São Paulo, Rio,
 *       Campinas): mesmo resultado do servidor (api/_lib/discovery-shared.js).
 * v1.0: decide o que fazer com o lugar escolhido no autocomplete
 *       (benetrip-places.js): página com preços diários, aeroporto extra do
 *       cron (Congonhas, Santos Dumont) ou busca em tempo real. O campo só
 *       aceita itens da lista; texto livre não vira busca.
 *
 * Funções puras, sem DOM. Exposto em window.BenetripOrigens (browser) e
 * module.exports (testes).
 */
(function (root, factory) {
    const mod = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = mod;
    if (root) root.BenetripOrigens = mod;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    // Códigos de cidade com vários aeroportos -> aeroporto da página diária
    const AGREGADORES = { SAO: 'GRU', RIO: 'GIG', BHZ: 'CNF' };

    function normalizar(t) {
        return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    }

    // Cidades com preços diários que batem com o texto (nome ou código).
    // Os aeroportos extras entram pelo nome do aeroporto ("congonhas").
    function sugestoesLocais(texto, { cidades = [], extras = [] } = {}, limite = 6) {
        const q = normalizar(texto);
        if (q.length < 2) return [];
        const bate = (...campos) => campos.some((c) => normalizar(c).includes(q));
        const daCidade = cidades
            .filter((c) => bate(c.nome, c.codigo))
            .map((c) => ({ tipo: 'diario', codigo: c.codigo, nome: c.nome, estado: c.estado || '', slug: c.slug }));
        const dosExtras = extras
            .filter((a) => bate(a.nome, a.aeroporto, a.codigo))
            .map((a) => ({ tipo: 'extra', codigo: a.codigo, nome: a.nome, estado: a.estado || '', cidade: a.cidade }));
        return [...daCidade, ...dosExtras].slice(0, limite);
    }

    /**
     * Lugar do autocomplete -> destino da escolha.
     * place: resultado unificado do BenetripPlaces ({ code, name, label,
     *        isAggregate, country, countryCode, airportName, state }).
     * opts.soBrasil: escapadas só saem de aeroportos no Brasil.
     * opts.codigoBusca: código que a busca ao vivo usa (kgmid de agregador
     *        conhecido, vindo de BenetripPlaces.toLegacy); padrão: place.code.
     * Retorna { tipo: 'diario' | 'extra' | 'ao-vivo' | 'fora-do-brasil', ... }.
     */
    function resolverLugar(place, { cidades = [], extras = [], soBrasil = false, codigoBusca = null } = {}) {
        if (!place || !/^[A-Z]{3}$/.test(String(place.code || ''))) return null;
        const pais = String(place.countryCode || '').toUpperCase();
        if (soBrasil && pais !== 'BR') return { tipo: 'fora-do-brasil', codigo: place.code, nome: place.name || place.code };

        // Agregador só vira página diária dentro do Brasil (SAO etc.)
        const codigo = (pais === 'BR' || !pais) && AGREGADORES[place.code] ? AGREGADORES[place.code] : place.code;
        const cidade = cidades.find((c) => c.codigo === codigo);
        if (cidade) return { tipo: 'diario', codigo: cidade.codigo, nome: cidade.nome, estado: cidade.estado || '', slug: cidade.slug };
        const extra = extras.find((a) => a.codigo === codigo);
        if (extra) return { tipo: 'extra', codigo: extra.codigo, nome: extra.nome, estado: extra.estado || '', cidade: extra.cidade };

        return {
            tipo: 'ao-vivo',
            codigo: place.code,
            codigoBusca: codigoBusca || place.code,
            nome: place.name || place.code,
            rotulo: place.label || place.name || place.code,
            pais: place.country || '',
            codigoPais: pais,
            estado: place.state || '',
        };
    }

    // Junta as sugestões locais com as do autocomplete, sem repetir destino.
    // Retorna { diarios: [...], aoVivo: [...], foraDoBrasil: n }.
    function montarSugestoes(locais, lugares, opts) {
        const diarios = [...locais];
        const aoVivo = [];
        const vistos = new Set(diarios.map((s) => s.codigo));
        let foraDoBrasil = 0;
        for (const place of lugares || []) {
            const r = resolverLugar(place, { ...opts, codigoBusca: opts?.codigoBuscaDe ? opts.codigoBuscaDe(place) : null });
            if (!r) continue;
            if (r.tipo === 'fora-do-brasil') { foraDoBrasil++; continue; }
            const chave = r.tipo === 'ao-vivo' ? r.codigoBusca : r.codigo;
            if (vistos.has(chave)) continue;
            vistos.add(chave);
            (r.tipo === 'ao-vivo' ? aoVivo : diarios).push(r);
        }
        return { diarios, aoVivo, foraDoBrasil };
    }

    // Junta os destinos dos aeroportos marcados: cada lugar fica com o preço
    // mais barato entre eles e guarda de onde sai (origem/saida). Espelha
    // combinarDestinos de api/_lib/discovery-shared.js.
    function combinarDestinos(porAeroporto, marcados, nomes = {}, limite = 50, prioridade = null) {
        const preco = (d) => (Number(d.preco) > 0 ? Number(d.preco) : Infinity);
        const prio = typeof prioridade === 'function' ? prioridade : () => 0;
        const compara = (a, b) => (prio(a) - prio(b)) || (preco(a) - preco(b));
        const chave = (d) => `${String(d.nome || '').toLowerCase()}_${String(d.pais || '').toLowerCase()}`;
        const melhor = new Map();
        for (const codigo of marcados || []) {
            for (const d of (porAeroporto && porAeroporto[codigo]) || []) {
                const k = chave(d);
                const atual = melhor.get(k);
                if (!atual || compara(d, atual) < 0) {
                    melhor.set(k, Object.assign({}, d, { origem: codigo, saida: nomes[codigo] || codigo }));
                }
            }
        }
        return Array.from(melhor.values())
            .sort(compara)
            .slice(0, limite)
            .map((d, i) => Object.assign({}, d, { posicao: i + 1 }));
    }

    return { AGREGADORES, normalizar, sugestoesLocais, resolverLugar, montarSugestoes, combinarDestinos };
});
