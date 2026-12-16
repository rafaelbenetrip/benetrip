# Roteiro de teste das telas de resultado (preview da Fase 2)

Uma busca por ferramenta, em 375 px e em 1366 px. Cada busca é uma chamada paga, então a ideia é fazer uma só por ferramenta e olhar tudo na mesma tela.

Nenhuma busca tem resultado garantido. Escolhi rotas que aparecem hoje (16/12/2026) no snapshot de destinos baratos saindo de São Paulo, com preço coletado: Rio de Janeiro, Salvador e Recife. As datas caem em março de 2027, fora do Carnaval (6 a 9/02) e dentro da janela de todas as ferramentas. Se alguma voltar vazia, troque só as datas por uma semana antes ou depois.

## Em todas as telas

- **Botão principal:** um só por tela, laranja com texto escuro e cantos de 12 px. No hover, laranja mais claro.
- **Botões secundários:** brancos com borda laranja e texto escuro.
- **Selecionado:** fundo bege-claro, borda de 2 px marrom-alaranjada (#B4530E) e texto em negrito. Nada de azul ou laranja sólido.
- **Preço:** sempre em texto escuro e negrito, nunca laranja nem verde.
- **Variação:** queda em verde com ↓, alta em cinza com ↑. Vermelho só em mensagem de erro.
- **Foco:** navegando com Tab, todo clicável ganha um contorno azul de 2 px afastado do elemento.
- **Cores proibidas:** nenhum roxo e nenhum degradê laranja-azul.
- **Rodapé:** escuro.

## 1. Descobrir destinos (`/descobrir-destinos`)

**Busca:**
- Origem: São Paulo (GRU).
- Companhia: Casal.
- O que busca: Relax total.
- Destino: Tanto faz, surpreenda-me!
- Datas: 10/03/2027 a 17/03/2027.
- Orçamento: R$ 2.000.

**Antes de buscar:**
- As opções escolhidas ficam no estado de selecionado.
- No calendário, ida e volta ficam com o estado de selecionado. Os dias do meio ficam só com fundo bege-claro.

**No resultado:**
- O destino principal é card branco com faixa laranja no topo. O botão "Ver voos" dele é o único primário da tela.
- Os outros cards e o card surpresa usam botão secundário. A faixa do card surpresa é azul.
- Preços em texto escuro.
- Os selos "Internacional" e de confiança da fonte são secundários: brancos com borda. A confiança média aparece em amarelo de aviso.
- Caixas de informação em azul-claro com borda azul à esquerda. Avisos em amarelo com texto marrom e borda à esquerda.
- "Buscar novamente" é secundário.

## 2. Comparar voos (`/comparar-voos`)

**Busca:**
- Origem: São Paulo (GRU). Destino: Recife (REC).
- Datas de ida: 05/03, 06/03 e 07/03/2027.
- Datas de volta: 12/03, 13/03 e 14/03/2027.
- 1 adulto, em R$.

**Na matriz:**
- A combinação mais barata tem texto e borda verdes, com ↓.
- A mais cara tem texto cinza, com ↑.
- As demais são brancas com texto escuro.
- Embaixo aparece a legenda "↓ Mais barata / ↑ Mais cara".
- Clicando numa célula, ela fica no estado de selecionado.

**No resto da tela:**
- O card vencedor é branco com faixa laranja no topo, sem verde. O selo dele é secundário.
- A dica de economia vem no balão da Tripinha: fundo bege-claro com borda laranja à esquerda, e o valor em negrito escuro.
- Nos filtros (horário, paradas, ordenação), o ativo fica no estado de selecionado.
- No voo destacado, a borda é laranja.
- Avisos de escala longa e de pernoite em amarelo.
- Os botões do Google Flights e de compartilhar são secundários, com o ícone do WhatsApp em verde.

## 3. Voos baratos (`/voos-baratos`)

**Busca:**
- Origem: São Paulo (GRU). Destino: Salvador (SSA).
- Duração: 7 dias, em R$.

**No gráfico:**
- O mês mais barato fica em verde, com ↓ no valor.
- O mais caro fica em cinza-escuro, com ↑.
- Os demais ficam em cinza-médio.
- Embaixo aparece a legenda nova: "↓ Mês mais barato / Demais meses / ↑ Mês mais caro".

**No resto da tela:**
- O card vencedor é branco com faixa laranja.
- Insights: preço baixo em verde com ↓, típico neutro, alto em cinza com ↑.
- No top de datas, o 1º lugar tem borda verde e preço escuro.
- O chip de filtro ativo fica no estado de selecionado.
- O slider de duração preenche em laranja.

## 4. Vai e Vem (`/vai-e-vem`)

**Busca:**
- Origem: São Paulo. Destino: Rio de Janeiro.
- Dia de ir: sexta. Dia de voltar: domingo.
- 3 meses, em R$.

**Antes de buscar:**
- Dias, meses e moeda escolhidos ficam no estado de selecionado (antes eram laranja e azul sólidos).

**Nas semanas:**
- O selo barato é verde com ↓. O normal é neutro, com ●. O caro é cinza, com ↑.
- A legenda está acima das semanas.
- A borda do card caro é cinza-escura.
- O preço é escuro.
- O link de cada opção é um círculo branco com borda.
- Os avisos são amarelos.

## 5. Todos os destinos (`/todos-destinos`)

**Busca:**
- Origem: São Paulo (GRU).
- Ida: 10/03/2027. Volta: 17/03/2027.
- Onde buscar: Todos.
- Moeda: R$. Orçamento: R$ 2.000.

**No resultado:**
- O status dentro do orçamento aparece como "✓ No orçamento", em texto escuro com borda, sem verde.
- Os selos "Nacional" e "Internacional" são secundários.
- Preços e o selo de melhores datas em texto escuro.
- "Aplicar filtros" é primário. "Carregar mais", "Google Flights" e "Voltar ao topo" são secundários.
- O contador de filtros tem texto escuro sobre laranja.
- Chips ativos no estado de selecionado.
- O aviso de destino via outro aeroporto é amarelo.

## 6. Voos (`/voos`)

**Busca:**
- De: São Paulo (GRU). Para: Rio de Janeiro (GIG).
- Datas: 12/03/2027 a 15/03/2027.
- 1 adulto, em R$.

**No resultado:**
- A aba de ordenação ativa e os chips de filtro ativos ficam no estado de selecionado. O hover do chip não é selecionado.
- Nos cards, "Reservar" é secundário. Paradas e bagagem em texto escuro, sem verde e sem vermelho.
- Enquanto busca, o banner aparece em azul-claro de informação.
- "Editar rota" é secundário.

## 7. Roteiro de viagem (`/roteiro-viagem`)

**Busca:**
- Destino: Lisboa, Portugal.
- Chegada: 10/03/2027. Partida: 14/03/2027.
- Companhia: Casal. Experiência: Cultura.
- Ritmo: moderado. Orçamento: médio.

**No resultado:**
- O cabeçalho de cada dia tem fundo cinza-claro e texto escuro.
- As tags das atividades são todas iguais: brancas, com borda cinza e texto escuro, sem cor por tipo.
- A dica de cada atividade vem no balão da Tripinha: fundo bege-claro e borda laranja à esquerda.
- WhatsApp (ícone verde), Copiar e Ajustar são secundários.
- O selo do card do destino tem texto escuro sobre azul.
- No celular, a barra do navegador fica laranja.

## Sem busca (vale conferir no mesmo preview)

- **Login (botão "Entrar"):**
  - A barra de força da senha fica sempre laranja, com o rótulo "Força da senha: …" em texto.
  - O sucesso aparece em caixa azul-clara.
  - O logo do Google fica nas cores originais.
- **Minha conta (logado):**
  - Aba ativa no estado de selecionado.
  - "Excluir", "Limpar" e "Sair" sem vermelho.
  - A confirmação de exclusão é escura com texto branco.
- **Home, destinos baratos e escapadas:** comparar com as capturas em `docs/cores/capturas-fase2/`.
