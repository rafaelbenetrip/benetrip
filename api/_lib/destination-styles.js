// api/_lib/destination-styles.js - BENETRIP ESTILOS DE DESTINO v1.0
// Fonte da verdade da categoria (estilos) dos destinos NACIONAIS.
//
// v1.0: mapa fixo revisado à mão. Substitui, para os destinos listados aqui,
//       a classificação por LLM (Destinos Baratos) e a por palavras-chave
//       (Escapadas). Motivo: o LLM marcava Sinop e Uberlândia como "praia" e o
//       fallback de palavras-chave marcava Rio, Salvador e Ilhéus como "cidade",
//       o que escondia os destinos de praia mais procurados do filtro Praia.
//
// Como é usado:
//   - na GRAVAÇÃO: api/cron/update-discovery.js e api/_lib/escapadas-shared.js
//     aplicam o mapa antes de salvar o snapshot;
//   - na LEITURA: api/_lib/discovery-shared.js e api/_lib/escapadas-shared.js
//     reaplicam o mapa nos snapshots já gravados, para que os dados antigos saiam
//     corretos sem nenhuma busca nova.
// Destino fora do mapa (quase sempre internacional) mantém o estilo que veio
// da fonte original.
//
// A chave é o NOME do destino normalizado (sem acento, minúsculo), não o
// aeroporto: o mesmo aeroporto atende lugares diferentes (GIG aparece como
// Rio de Janeiro, Angra dos Reis e Cabo Frio; CGR como Campo Grande e Bonito).
//
// Estilos válidos: praia, natureza, cidade, romantico, aventura, familia.

export const ESTILOS_VALIDOS = ['praia', 'natureza', 'cidade', 'romantico', 'aventura', 'familia'];

const MAPA = {
    // ---- Litoral (capitais e cidades com praia urbana entram também como cidade)
    'rio de janeiro': ['praia', 'cidade', 'romantico'],
    'salvador': ['praia', 'cidade'],
    'recife': ['praia', 'cidade'],
    'fortaleza': ['praia', 'cidade', 'familia'],
    'natal': ['praia', 'familia'],
    'maceio': ['praia', 'familia'],
    'joao pessoa': ['praia', 'cidade'],
    'aracaju': ['praia', 'familia'],
    'sao luis': ['praia', 'cidade', 'natureza'],
    'vitoria': ['praia', 'cidade'],
    'florianopolis': ['praia', 'natureza'],
    'ilheus': ['praia'],
    'porto seguro': ['praia', 'familia'],
    'navegantes': ['praia', 'familia'],
    'balneario camboriu': ['praia', 'familia'],
    'itajai': ['praia'],
    'cabo frio': ['praia'],
    'armacao dos buzios': ['praia', 'romantico'],
    'buzios': ['praia', 'romantico'],
    'angra dos reis': ['praia', 'natureza'],
    'paraty': ['praia', 'romantico'],
    'ubatuba': ['praia', 'natureza'],
    'ilhabela': ['praia', 'natureza'],
    'guaruja': ['praia'],
    'fernando de noronha': ['praia', 'natureza', 'romantico', 'aventura'],
    'jericoacoara': ['praia', 'aventura'],
    'jijoca de jericoacoara': ['praia', 'aventura'],
    'parnaiba': ['praia', 'natureza'],
    'maragogi': ['praia', 'romantico'],
    'porto de galinhas': ['praia', 'familia'],
    'una': ['praia'],
    'caravelas': ['praia', 'natureza'],
    'santarem': ['praia', 'natureza'],

    // ---- Natureza (serra, parques, Pantanal, Amazônia, cachoeiras)
    'bonito': ['natureza', 'aventura', 'familia'],
    'foz do iguacu': ['natureza', 'familia'],
    'manaus': ['natureza', 'cidade'],
    'corumba': ['natureza'],
    'lencois': ['natureza', 'aventura'],
    'barreirinhas': ['natureza', 'praia'],
    'alta floresta': ['natureza'],
    'tabatinga': ['natureza'],
    'gramado': ['natureza', 'romantico', 'familia'],
    'canela': ['natureza', 'romantico', 'familia'],
    'campos do jordao': ['natureza', 'romantico'],
    'caldas novas': ['familia', 'natureza'],
    'cuiaba': ['cidade', 'natureza'],
    'palmas': ['cidade', 'natureza'],
    'caxias do sul': ['cidade', 'natureza'],
    'diamantina': ['cidade', 'natureza'],

    // ---- Cidades (capitais do interior, polos de negócio e regionais)
    'sao paulo': ['cidade'],
    'campinas': ['cidade'],
    'belo horizonte': ['cidade'],
    'brasilia': ['cidade'],
    'curitiba': ['cidade'],
    'porto alegre': ['cidade'],
    'goiania': ['cidade'],
    'belem': ['cidade'],
    'teresina': ['cidade'],
    'campo grande': ['cidade'],
    'ribeirao preto': ['cidade'],
    'uberlandia': ['cidade'],
    'londrina': ['cidade'],
    'maringa': ['cidade'],
    'cascavel': ['cidade'],
    'chapeco': ['cidade'],
    'passo fundo': ['cidade'],
    'santo angelo': ['cidade'],
    'pelotas': ['cidade'],
    'joinville': ['cidade'],
    'juiz de fora': ['cidade'],
    'montes claros': ['cidade'],
    'sao jose dos campos': ['cidade'],
    'sinop': ['cidade'],
    'rondonopolis': ['cidade'],
    'ji-parana': ['cidade'],
    'porto velho': ['cidade'],
    'rio branco': ['cidade'],
    'cruzeiro do sul': ['cidade'],
    'boa vista': ['cidade'],
    'macapa': ['cidade'],
    'imperatriz': ['cidade'],
    'araguaina': ['cidade'],
    'maraba': ['cidade'],
    'petrolina': ['cidade'],
    'campina grande': ['cidade'],
};

export function normalizarNome(nome) {
    return String(nome || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

// Estilos do mapa para um destino, ou null se o destino não estiver no mapa.
// Só vale para destinos nacionais: "Praia" em Cabo Verde não é a cidade
// brasileira, e nomes estrangeiros podem colidir com os nacionais.
export function estilosConhecidos(destino) {
    if (!destino || destino.internacional) return null;
    const pais = normalizarNome(destino.pais);
    if (pais && pais !== 'brasil' && pais !== 'brazil') return null;
    const estilos = MAPA[normalizarNome(destino.nome)];
    return estilos ? [...estilos] : null;
}

// Devolve o destino com os estilos do mapa, quando houver; senão, intacto.
export function aplicarEstiloConhecido(destino) {
    const estilos = estilosConhecidos(destino);
    return estilos ? { ...destino, estilos } : destino;
}

export function aplicarEstilosConhecidos(destinos) {
    if (!Array.isArray(destinos)) return destinos;
    return destinos.map(aplicarEstiloConhecido);
}

export function estaNoMapa(destino) {
    return estilosConhecidos(destino) !== null;
}
