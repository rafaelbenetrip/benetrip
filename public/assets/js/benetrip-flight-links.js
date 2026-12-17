/**
 * BENETRIP FLIGHT LINKS v1.2 — módulo compartilhado
 *
 * v1.2: CORREÇÃO — cidade agrupada (São Paulo, Rio, BH...) vai pelo código de
 *       cidade do Google (/m/022pfm, tipo 3), como o próprio Google Voos faz
 *       ao escolher "todos os aeroportos". Antes iam os aeroportos repetidos
 *       no mesmo trecho (GRU, CGH, VCP), e o link abria o Google Voos sem
 *       origem nem destino. Destinos Baratos e Escapadas, que mandam um
 *       aeroporto só, continuavam funcionando.
 * v1.1: passageiros dentro do tfs (campo 8, um registro por pessoa) e tfu
 *       zerado, igual à URL que o próprio Google Voos gera (dez/2026).
 *
 * Regra transversal da auditoria: o link externo deve usar o aeroporto REAL
 * da tarifa encontrada. Quando a busca foi feita por cidade agregada (SAO,
 * RIO...) e o aeroporto da tarifa é conhecido (ex.: menor preço saiu de VCP),
 * o CTA abre exatamente esse aeroporto — nunca "o primeiro da lista" (GRU).
 * Quando o aeroporto real NÃO é conhecido, o link usa o código de cidade do
 * Google, que cobre todos os aeroportos dela e preserva a busca agregada.
 *
 * Exposto em window.BenetripFlightLinks (browser) e module.exports (testes).
 */
(function (root, factory) {
    const mod = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = mod;
    if (root) root.BenetripFlightLinks = mod;
})(typeof window !== 'undefined' ? window : globalThis, function () {

    // ── Protobuf helpers (mesmo encoding tfs/tfu já usado nas páginas) ──
    function varint(n) {
        const bytes = [];
        let v = n >>> 0;
        while (v > 127) { bytes.push((v & 0x7f) | 0x80); v >>>= 7; }
        bytes.push(v & 0x7f);
        return bytes;
    }
    function tag(field, wire) { return varint((field << 3) | wire); }
    function varintField(field, value) { return [...tag(field, 0), ...varint(value)]; }
    function stringField(field, str) {
        const enc = typeof TextEncoder !== 'undefined'
            ? new TextEncoder().encode(str)
            : Uint8Array.from(Buffer.from(str, 'utf-8'));
        return [...tag(field, 2), ...varint(enc.length), ...enc];
    }
    function messageField(field, bytes) { return [...tag(field, 2), ...varint(bytes.length), ...bytes]; }
    function toBase64Url(bytes) {
        const bin = String.fromCharCode(...bytes);
        const b64 = typeof btoa !== 'undefined' ? btoa(bin) : Buffer.from(bin, 'binary').toString('base64');
        return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    // Tipo 1 = aeroporto (IATA); tipo 3 = cidade pelo código do Google (/m/...)
    function airportMsg(code) {
        return [...varintField(1, isCidadeGoogle(code) ? 3 : 1), ...stringField(2, code)];
    }

    // Um trecho com 1..N aeroportos de origem e 1..N de destino
    function legMsg(date, originIatas, destIatas) {
        const bytes = [...stringField(2, date)];
        for (const o of originIatas) bytes.push(...messageField(13, airportMsg(o)));
        for (const d of destIatas) bytes.push(...messageField(14, airportMsg(d)));
        return bytes;
    }

    function isIata(v) { return typeof v === 'string' && /^[A-Z]{3}$/i.test(v.trim()); }
    // Código de entidade do Google (kgmid). Diferencia maiúsculas: não mexer.
    function isCidadeGoogle(v) { return typeof v === 'string' && /^\/[mg]\/[0-9a-z_]+$/i.test(v.trim()); }

    function normList(value) {
        const arr = Array.isArray(value) ? value : [value];
        return arr
            .filter(v => isIata(v) || isCidadeGoogle(v))
            .map(v => (isIata(v) ? v.trim().toUpperCase() : v.trim()));
    }

    /**
     * Resolve os aeroportos a usar no link.
     * @param {object|string} lugar  objeto de cidade do autocomplete
     *        ({code, isCityCode, aeroportosIncluidos}) ou IATA string
     * @param {string|null} aeroportoReal  aeroporto efetivo da tarifa, se conhecido
     * @returns {{codes: string[], resolvido: 'tarifa'|'grupo'|'unico'|null}}
     */
    function resolveAirports(lugar, aeroportoReal) {
        if (aeroportoReal && /^[A-Z]{3}$/i.test(aeroportoReal)) {
            return { codes: [aeroportoReal.toUpperCase()], resolvido: 'tarifa' };
        }
        if (typeof lugar === 'string') {
            const codes = normList(lugar.split(','));
            return { codes, resolvido: codes.length > 1 ? 'grupo' : 'unico' };
        }
        if (lugar && lugar.isCityCode && isCidadeGoogle(lugar.code)) {
            return { codes: [lugar.code.trim()], resolvido: 'grupo' };
        }
        if (lugar && lugar.isCityCode && Array.isArray(lugar.aeroportosIncluidos) && lugar.aeroportosIncluidos.length > 0) {
            return { codes: normList(lugar.aeroportosIncluidos), resolvido: 'grupo' };
        }
        if (lugar && lugar.code && /^[A-Z]{3}$/i.test(lugar.code)) {
            return { codes: [lugar.code.toUpperCase()], resolvido: 'unico' };
        }
        return { codes: [], resolvido: null };
    }

    // Passageiros no tfs, um registro por pessoa (enum do Google Voos):
    // 1 = adulto, 2 = criança, 3 = bebê com assento, 4 = bebê de colo.
    // Os bebês da Benetrip são "de colo, até 2 anos" → 4.
    const PAX_ADULTO = 1;
    const PAX_CRIANCA = 2;
    const PAX_BEBE_COLO = 4;

    // Campo 16 da URL do Google: {1: 2^64 - 1} (sem limite de preço). Varint
    // de 64 bits não cabe no helper de 32 bits, por isso vai em bytes.
    const SEM_LIMITE_PRECO = [0x08, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x01];

    // tfu como o Google gera hoje: {2: {1:0, 2:0, 3:0}}
    const TFU_ZERADO = toBase64Url(messageField(2, [
        ...varintField(1, 0), ...varintField(2, 0), ...varintField(3, 0),
    ]));

    /**
     * Monta a URL do Google Flights.
     * origins/destinations aceitam IATA, código de cidade do Google (/m/...)
     * ou array deles. Para cidade agrupada, prefira o código de cidade: o
     * Google Voos deixou de abrir a busca com aeroportos repetidos no trecho.
     */
    function buildUrl({ origins, destinations, departDate, returnDate, adults = 1, children = 0, infants = 0, currency = 'BRL' }) {
        const o = normList(origins);
        const d = normList(destinations);
        if (o.length === 0 || d.length === 0 || !departDate) return null;

        const tfsBytes = [
            ...varintField(1, 28),
            ...varintField(2, returnDate ? 2 : 1),
            ...messageField(3, legMsg(departDate, o, d)),
        ];
        if (returnDate) tfsBytes.push(...messageField(3, legMsg(returnDate, d, o)));

        const nAdultos = Math.max(1, adults | 0);
        const nCriancas = Math.max(0, children | 0);
        const nBebes = Math.max(0, infants | 0);
        for (let i = 0; i < nAdultos; i++) tfsBytes.push(...varintField(8, PAX_ADULTO));
        for (let i = 0; i < nCriancas; i++) tfsBytes.push(...varintField(8, PAX_CRIANCA));
        for (let i = 0; i < nBebes; i++) tfsBytes.push(...varintField(8, PAX_BEBE_COLO));

        tfsBytes.push(
            ...varintField(9, 1),                       // classe econômica
            ...varintField(14, 1),
            ...messageField(16, SEM_LIMITE_PRECO),
            ...varintField(19, returnDate ? 1 : 2),     // 1 = ida e volta, 2 = só ida
        );

        const currMap = { BRL: 'BRL', USD: 'USD', EUR: 'EUR' };
        const hlMap = { BRL: 'pt-BR', USD: 'en', EUR: 'en' };
        const glMap = { BRL: 'br', USD: 'us', EUR: 'de' };
        const params = new URLSearchParams();
        params.set('tfs', toBase64Url(tfsBytes));
        params.set('tfu', TFU_ZERADO);
        params.set('curr', currMap[currency] || 'BRL');
        params.set('hl', hlMap[currency] || 'pt-BR');
        params.set('gl', glMap[currency] || 'br');
        return `https://www.google.com/travel/flights/search?${params.toString()}`;
    }

    return { resolveAirports, buildUrl, _internals: { varint, legMsg, toBase64Url } };
});
