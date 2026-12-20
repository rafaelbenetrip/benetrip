// api/_lib/origem-detectada.js - BENETRIP ORIGEM DETECTADA v1.2
// v1.2: AEROPORTOS_EXTRAS (Congonhas e Santos Dumont) para a busca de origem
//       da home, também espelho testado do JSON. Não viram origem detectada.
// v1.1: saem Boa Vista e Macapá (deixaram de ter snapshot diário); a lista
//       segue as 28 cidades com página.
// v1.0: associa a cidade do visitante (header x-vercel-ip-city) a uma das 30
//       origens que têm snapshot diário. Sem correspondência exata, não chuta:
//       devolve null e quem chama decide o padrão (a home usa São Paulo).
//
// Módulo puro (sem fs, sem fetch): roda no middleware Edge e nas funções
// Node. A lista espelha api/data/brazilian-airports.json; o teste
// tests/home.test.mjs falha se as duas se separarem.

export const ORIGEM_PADRAO = 'GRU';

export const ORIGENS = [
    { codigo: 'GRU', nome: 'São Paulo', estado: 'SP', slug: 'sao-paulo' },
    { codigo: 'GIG', nome: 'Rio de Janeiro', estado: 'RJ', slug: 'rio-de-janeiro' },
    { codigo: 'BSB', nome: 'Brasília', estado: 'DF', slug: 'brasilia' },
    { codigo: 'CNF', nome: 'Belo Horizonte', estado: 'MG', slug: 'belo-horizonte' },
    { codigo: 'SSA', nome: 'Salvador', estado: 'BA', slug: 'salvador' },
    { codigo: 'REC', nome: 'Recife', estado: 'PE', slug: 'recife' },
    { codigo: 'POA', nome: 'Porto Alegre', estado: 'RS', slug: 'porto-alegre' },
    { codigo: 'CWB', nome: 'Curitiba', estado: 'PR', slug: 'curitiba' },
    { codigo: 'FOR', nome: 'Fortaleza', estado: 'CE', slug: 'fortaleza' },
    { codigo: 'VCP', nome: 'Campinas', estado: 'SP', slug: 'campinas' },
    { codigo: 'BEL', nome: 'Belém', estado: 'PA', slug: 'belem' },
    { codigo: 'MAO', nome: 'Manaus', estado: 'AM', slug: 'manaus' },
    { codigo: 'FLN', nome: 'Florianópolis', estado: 'SC', slug: 'florianopolis' },
    { codigo: 'NAT', nome: 'Natal', estado: 'RN', slug: 'natal' },
    { codigo: 'MCZ', nome: 'Maceió', estado: 'AL', slug: 'maceio' },
    { codigo: 'AJU', nome: 'Aracaju', estado: 'SE', slug: 'aracaju' },
    { codigo: 'SLZ', nome: 'São Luís', estado: 'MA', slug: 'sao-luis' },
    { codigo: 'THE', nome: 'Teresina', estado: 'PI', slug: 'teresina' },
    { codigo: 'JPA', nome: 'João Pessoa', estado: 'PB', slug: 'joao-pessoa' },
    { codigo: 'GYN', nome: 'Goiânia', estado: 'GO', slug: 'goiania' },
    { codigo: 'CGB', nome: 'Cuiabá', estado: 'MT', slug: 'cuiaba' },
    { codigo: 'CGR', nome: 'Campo Grande', estado: 'MS', slug: 'campo-grande' },
    { codigo: 'VIX', nome: 'Vitória', estado: 'ES', slug: 'vitoria' },
    { codigo: 'NVT', nome: 'Navegantes', estado: 'SC', slug: 'navegantes' },
    { codigo: 'IGU', nome: 'Foz do Iguaçu', estado: 'PR', slug: 'foz-do-iguacu' },
    { codigo: 'PVH', nome: 'Porto Velho', estado: 'RO', slug: 'porto-velho' },
    { codigo: 'PMW', nome: 'Palmas', estado: 'TO', slug: 'palmas' },
    { codigo: 'RBR', nome: 'Rio Branco', estado: 'AC', slug: 'rio-branco' },
];

// Aeroportos que o cron pesquisa sem página própria: aparecem na página da
// cidade indicada em `cidade`. Espelho de aeroportos_extras do JSON.
export const AEROPORTOS_EXTRAS = [
    { codigo: 'CGH', nome: 'São Paulo (Congonhas)', aeroporto: 'Congonhas', cidade: 'GRU', estado: 'SP' },
    { codigo: 'SDU', nome: 'Rio de Janeiro (Santos Dumont)', aeroporto: 'Santos Dumont', cidade: 'GIG', estado: 'RJ' },
];

// "S%C3%A3o%20Paulo" / "Sao Paulo" / "SÃO PAULO" -> "sao paulo"
export function normalizarCidade(texto) {
    let t = String(texto || '');
    try { t = decodeURIComponent(t); } catch { /* já veio decodificado */ }
    return t
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

const POR_NOME = new Map(ORIGENS.map((o) => [normalizarCidade(o.nome), o]));
const POR_CODIGO = new Map(ORIGENS.map((o) => [o.codigo, o]));

// Cidade do header -> origem com snapshot, ou null
export function origemPorCidade(cidadeHeader) {
    if (!cidadeHeader) return null;
    return POR_NOME.get(normalizarCidade(cidadeHeader)) || null;
}

export function origemPorCodigo(codigo) {
    if (!codigo) return null;
    return POR_CODIGO.get(String(codigo).toUpperCase()) || null;
}

// Só aceita cidade de origem dentro do Brasil: um "Natal" ou "Palmas" fora do
// país não vira origem brasileira por coincidência de nome.
export function origemDoVisitante({ cidade, pais }) {
    if (pais && String(pais).toUpperCase() !== 'BR') return null;
    return origemPorCidade(cidade);
}
