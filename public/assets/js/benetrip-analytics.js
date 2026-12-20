/**
 * BENETRIP ANALYTICS v1.3 — eventos das ferramentas
 *
 * v1.3: aeroportos_saida { aeroportos, pagina }: aeroportos marcados no
 *       seletor de São Paulo, Rio e Campinas (ex.: "GRU,CGH").
 * v1.2: busca_ao_vivo { origem, pagina }: origem pesquisada em tempo real nas
 *       páginas de preço (só o código de 3 letras; texto digitado não sai).
 *       Mostra quais cidades fora da lista diária as pessoas procuram.
 * v1.1: CORREÇÃO do formato: as propriedades vão em `data`, como o script da
 *       Vercel lê (va('event', { name, data })). Antes iam soltas no objeto e
 *       chegavam ao painel só com o nome do evento.
 *       Plano Pro da Vercel: no máximo 2 propriedades por evento; o que passa
 *       disso é cortado aqui, na ordem em que as chaves foram passadas.
 *       Eventos novos de navegação (fase 4): saída para o Google Flights por
 *       página (gf_home, gf_destinos_baratos, gf_escapadas, com rota e
 *       posição), card de feriado da home e os links "Montar roteiro" e
 *       "Ver semana mais barata" (com rota e página).
 *
 * Envia para o Vercel Analytics (window.va), já presente nas páginas. Sem
 * ferramenta configurada, os eventos só aparecem no console em modo debug —
 * nada quebra.
 *
 * REGRA: nenhum dado pessoal. Observações livres do usuário, e-mail, nome e
 * texto de busca NUNCA são enviados; do texto livre vai apenas o comprimento
 * e se ele existia, o que basta para medir uso sem expor conteúdo.
 *
 * Exposto em window.BenetripAnalytics (browser) e module.exports (testes).
 */
(function (root, factory) {
    const mod = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = mod;
    if (root) root.BenetripAnalytics = mod;
})(typeof window !== 'undefined' ? window : globalThis, function () {

    const EVENTOS = [
        'tool_viewed',
        'search_submitted',
        'search_completed',
        'search_failed',
        'empty_result',
        'filters_applied',
        'result_clicked',
        'external_flight_clicked',
        'alert_requested',
        'itinerary_generated',
        'itinerary_constraint_violation',
        // v1.1 — navegação entre as páginas de preço e as ferramentas
        'gf_home',
        'gf_destinos_baratos',
        'gf_escapadas',
        'feriado_home',
        'montar_roteiro',
        'semana_mais_barata',
        // v1.2
        'busca_ao_vivo',
        // v1.3
        'aeroportos_saida',
    ];

    // Plano Pro da Vercel Web Analytics: 2 propriedades por evento
    const MAX_PROPRIEDADES = 2;

    // Página -> evento de saída para o Google Flights (a página vai no nome
    // do evento para sobrar espaço para rota e posição)
    const EVENTO_GF = {
        home: 'gf_home',
        destinos_baratos: 'gf_destinos_baratos',
        escapadas: 'gf_escapadas',
    };

    // Campos que jamais podem sair daqui, mesmo que alguém os passe por engano
    const CAMPOS_PROIBIDOS = [
        'observacoes', 'observacao', 'query', 'texto', 'email', 'nome', 'name',
        'user', 'usuario', 'telefone', 'cpf', 'token', 'password', 'senha',
    ];

    function sanitizar(props) {
        const saida = {};
        for (const [chave, valor] of Object.entries(props || {})) {
            if (CAMPOS_PROIBIDOS.includes(chave.toLowerCase())) continue;
            if (valor === null || valor === undefined) continue;
            // Só tipos primitivos curtos viram propriedade de evento
            if (typeof valor === 'number' || typeof valor === 'boolean') {
                saida[chave] = valor;
            } else if (typeof valor === 'string') {
                saida[chave] = valor.slice(0, 60);
            }
        }
        return saida;
    }

    // Mantém as primeiras MAX_PROPRIEDADES chaves, na ordem recebida
    function limitar(payload) {
        return Object.fromEntries(Object.entries(payload).slice(0, MAX_PROPRIEDADES));
    }

    // "GRU" + "rec" -> "GRU-REC"; só códigos de 3 letras (nada de texto livre)
    function rota(origem, destino) {
        const o = String(origem || '').toUpperCase();
        const d = String(destino || '').toUpperCase();
        const iata = /^[A-Z]{3}$/;
        if (iata.test(o) && iata.test(d)) return `${o}-${d}`;
        if (iata.test(o)) return o;
        return iata.test(d) ? d : null;
    }

    function track(evento, props = {}) {
        if (!EVENTOS.includes(evento)) {
            console.warn(`[Analytics] Evento desconhecido: ${evento}`);
            return null;
        }
        const payload = limitar(sanitizar(props));
        try {
            if (typeof window !== 'undefined' && typeof window.va === 'function') {
                window.va('event', { name: evento, data: payload });
            }
        } catch (err) {
            // Analytics nunca pode derrubar a página
            console.warn('[Analytics] Falha ao enviar evento:', err.message);
        }
        return { evento, props: payload };
    }

    // Atalhos com os campos que a auditoria pediu por evento
    return {
        EVENTOS,
        sanitizar,
        track,
        toolViewed: (ferramenta) => track('tool_viewed', { ferramenta }),
        searchSubmitted: (ferramenta, dados) => track('search_submitted', { ferramenta, ...dados }),
        // Com o limite de 2 propriedades, a segunda é a mais útil de cada evento
        searchCompleted: (ferramenta, { duracaoMs, resultados, escopo, flexivel } = {}) =>
            track('search_completed', { ferramenta, resultados, duracao_ms: duracaoMs, escopo, flexivel }),
        searchFailed: (ferramenta, { duracaoMs, motivo } = {}) =>
            track('search_failed', { ferramenta, duracao_ms: duracaoMs, motivo }),
        emptyResult: (ferramenta, dados) => track('empty_result', { ferramenta, ...dados }),
        filtersApplied: (ferramenta, { filtro, valor } = {}) =>
            track('filters_applied', { ferramenta, filtro, valor }),
        resultClicked: (ferramenta, { posicao, tipo } = {}) =>
            track('result_clicked', { ferramenta, posicao, tipo }),
        externalFlightClicked: (ferramenta, { destino, aeroporto } = {}) =>
            track('external_flight_clicked', { ferramenta, destino, aeroporto }),
        alertRequested: (ferramenta, dados) => track('alert_requested', { ferramenta, ...dados }),
        itineraryGenerated: (dados) => track('itinerary_generated', dados),
        itineraryConstraintViolation: (dados) => track('itinerary_constraint_violation', dados),

        // v1.1 — navegação
        MAX_PROPRIEDADES,
        rota,
        // pagina: 'home' | 'destinos_baratos' | 'escapadas'
        // posicao: número do card na lista, ou um rótulo curto ('balao', 'escolha', 'queda 2')
        saidaGoogleFlights: (pagina, { origem, destino, posicao } = {}) =>
            EVENTO_GF[pagina] ? track(EVENTO_GF[pagina], { rota: rota(origem, destino), posicao }) : null,
        feriadoHome: ({ origem, janela } = {}) => track('feriado_home', { origem: rota(origem), janela }),
        montarRoteiro: (pagina, { origem, destino } = {}) =>
            track('montar_roteiro', { rota: rota(origem, destino), pagina }),
        semanaMaisBarata: (pagina, { origem, destino } = {}) =>
            track('semana_mais_barata', { rota: rota(origem, destino), pagina }),
        // pagina: 'destinos_baratos' | 'escapadas'
        buscaAoVivo: (pagina, { origem } = {}) =>
            track('busca_ao_vivo', { origem: rota(origem), pagina }),
        // aeroportos: códigos de 3 letras marcados, na ordem do seletor
        aeroportosSaida: (pagina, { aeroportos = [] } = {}) =>
            track('aeroportos_saida', {
                aeroportos: (aeroportos || []).map((c) => String(c).toUpperCase()).filter((c) => /^[A-Z]{3}$/.test(c)).join(','),
                pagina,
            }),
    };
});
