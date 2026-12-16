import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estilosConhecidos, aplicarEstilosConhecidos } from '../api/_lib/destination-styles.js';
import { selecionarEFormatarDestinos } from '../api/_lib/escapadas-shared.js';

test('Rio, Salvador e Ilhéus entram como praia', () => {
    for (const nome of ['Rio de Janeiro', 'Salvador', 'Ilhéus']) {
        const estilos = estilosConhecidos({ nome, pais: 'Brasil', internacional: false });
        assert.ok(estilos.includes('praia'), nome);
    }
});

test('capitais litorâneas continuam também como cidade', () => {
    assert.deepEqual(estilosConhecidos({ nome: 'Rio de Janeiro', pais: 'Brasil' }), ['praia', 'cidade', 'romantico']);
    assert.ok(estilosConhecidos({ nome: 'Recife', pais: 'Brasil' }).includes('cidade'));
});

test('cidades de interior não viram praia', () => {
    for (const nome of ['Sinop', 'Uberlândia', 'Ribeirão Preto', 'Teresina', 'Boa Vista']) {
        assert.deepEqual(estilosConhecidos({ nome, pais: 'Brasil' }), ['cidade'], nome);
    }
});

test('destino fora do mapa ou internacional mantém o estilo original', () => {
    assert.equal(estilosConhecidos({ nome: 'Praia', pais: 'Cabo Verde', internacional: true }), null);
    assert.equal(estilosConhecidos({ nome: 'Lugar Novo', pais: 'Brasil' }), null);
    const [d] = aplicarEstilosConhecidos([{ nome: 'Lima', pais: 'Peru', internacional: true, estilos: ['cidade'] }]);
    assert.deepEqual(d.estilos, ['cidade']);
});

test('nome sem acento ou com caixa diferente também casa', () => {
    assert.ok(estilosConhecidos({ nome: 'ILHEUS', pais: 'Brasil' }).includes('praia'));
});

test('snapshot antigo é corrigido na leitura', () => {
    const antigos = [{ nome: 'Salvador', pais: 'Brasil', internacional: false, estilos: ['cidade'] }];
    assert.deepEqual(aplicarEstilosConhecidos(antigos)[0].estilos, ['praia', 'cidade']);
});

test('escapadas gravam o estilo do mapa', () => {
    const janela = { id: 'fds-2026-12-18', ida: '2026-12-18', volta: '2026-12-20', noites: 2 };
    const [d] = selecionarEFormatarDestinos([{
        name: 'Ilhéus', country: 'Brasil',
        flight: { price: 900, airport_code: 'IOS', stops: 0, flight_duration_minutes: 130 },
    }], janela);
    assert.ok(d.estilos.includes('praia'));
});
