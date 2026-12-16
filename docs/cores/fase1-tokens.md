# Sistema de cores: Fase 1, tokens e contraste

Arquivo criado: `public/assets/css/tokens.css` v1.0 (servido em `/assets/css/tokens.css`). Nesta fase ele só existe: nenhuma página o carrega ainda e nenhuma cor do site mudou. A aplicação é a Fase 2.

Contraste calculado pela fórmula do WCAG 2.1 (luminância relativa). Texto comum precisa de 4,5:1. Bordas, contornos de foco e limites de componente precisam de 3:1 (critério 1.4.11).

## 1. Tokens

| Token | Valor | Uso |
|---|---|---|
| `--cor-marca-laranja` | #E87722 | faixa do header, ícones, ilustração, bordas de destaque, borda do selecionado e do secundário |
| `--cor-marca-azul` | #00A3E0 | logo, ícones, ilustração, borda tracejada; nunca texto |
| `--cor-acao` | #E87722 | fundo do botão primário |
| `--cor-acao-texto` | #21272A | texto do botão primário |
| `--cor-acao-hover` | **#EE8A3F** | hover do primário (decisão 1) |
| `--cor-texto` | #21272A | texto, títulos, preços |
| `--cor-texto-secundario` | **#5F6672** | texto auxiliar (decisão 2) |
| `--cor-laranja-texto` | #B4530E | laranja como texto em fundo claro |
| `--cor-link` | #0077A8 | links e textos informativos azuis |
| `--cor-fundo-pagina` | #F5F6F8 | fundo da página |
| `--cor-fundo-card` | #FFFFFF | cards |
| `--cor-destaque-fundo` | #FDF1E7 | balão da Tripinha e item selecionado |
| `--cor-info-fundo` | #E6F6FC | caixas de dica |
| `--cor-borda` | #E5E7EB | divisórias e contorno de card |
| `--cor-queda` | #15803D | preço caiu, opção barata |
| `--cor-alta` | **#5F6672** | preço subiu, opção cara (decisão 2) |
| `--cor-aviso-fundo` | **#FEF3C7** | avisos de cautela (decisão 12) |
| `--cor-aviso-texto` | **#92400E** | texto e borda esquerda do aviso (decisão 12) |
| `--cor-erro` | #B91C1C | só erro de formulário |
| `--cor-rodape-link` | **#D1D5DB** | links do rodapé (decisão 3) |

### Tokens que acrescentei sem pedido explícito

Nenhum traz cor nova: são valores da paleta com nome de função, ou o cinza escuro da marca com transparência. Servem para que nenhuma página precise de hex ou rgba soltos.

| Token | Valor | Por quê |
|---|---|---|
| `--cor-texto-inverso` | #FFFFFF | texto branco sobre fundo escuro ou sobre `--cor-queda` (selo de queda, aviso flutuante) |
| `--cor-rodape-fundo` | #21272A | fundo do rodapé (regra 12) |
| `--cor-rodape-texto` | #FFFFFF | texto do rodapé (regra 12) |
| `--cor-foco` | #0077A8 | contorno de foco (regra 13); mesmo valor de `--cor-link` |
| `--sombra-card` | 0 2px 8px rgba(33,39,42,.08) | substitui as 82 sombras diferentes escritas à mão hoje |
| `--sombra-elevada` | 0 8px 24px rgba(33,39,42,.14) | menus, autocomplete, hover de card |
| `--cor-sobreposicao` | rgba(33,39,42,.5) | fundo atrás de modal, filtros no celular e menu (hoje `rgba(0,0,0,.3)` a `.5`) |
| `--cor-legenda-foto` | rgba(33,39,42,.75) | faixa de legenda sobre foto no descobrir-destinos (hoje `rgba(0,0,0,.55)`, que dá 4,74:1 no pior caso) |

## 2. Pares texto/fundo que vão existir

| Texto | Fundo | Contraste | Resultado | Onde aparece |
|---|---|---|---|---|
| `--cor-texto` #21272A | `--cor-fundo-card` #FFFFFF | 15,13:1 | passa | Texto geral, títulos, preços e nomes de destino nos cards; texto do botão secundário; título de seção no Quem Somos e FAQ |
| `--cor-texto` #21272A | `--cor-fundo-pagina` #F5F6F8 | 13,99:1 | passa | Títulos e texto fora de card; título de seção |
| `--cor-texto` #21272A | `--cor-destaque-fundo` #FDF1E7 | 13,62:1 | passa | Item selecionado (chips, dias, meses, moeda, filtros, cidade e feriado ativos, início e fim no calendário); balão da Tripinha; tags do Roteiro |
| `--cor-texto` #21272A | `--cor-info-fundo` #E6F6FC | 13,65:1 | passa | Caixas de dica e informação neutra |
| `--cor-texto` #21272A | `--cor-aviso-fundo` #FEF3C7 | 13,58:1 | passa | Corpo do texto dentro de um aviso de cautela |
| `--cor-acao-texto` #21272A | `--cor-acao` #E87722 | 5,11:1 | passa | Botão primário |
| `--cor-acao-texto` #21272A | `--cor-acao-hover` #EE8A3F | 6,01:1 | passa | Botão primário em hover |
| `--cor-texto-secundario` #5F6672 | `--cor-fundo-card` #FFFFFF | 5,78:1 | passa | Legendas, datas, rótulos "ida e volta", texto auxiliar em card |
| `--cor-texto-secundario` #5F6672 | `--cor-fundo-pagina` #F5F6F8 | 5,35:1 | passa | "Atualizado hoje", notas de rodapé de seção, legenda de gráfico fora de card |
| `--cor-texto-secundario` #5F6672 | `--cor-destaque-fundo` #FDF1E7 | 5,21:1 | passa | Texto auxiliar dentro do item selecionado e do balão (datas do chip de feriado) |
| `--cor-texto-secundario` #5F6672 | `--cor-info-fundo` #E6F6FC | 5,22:1 | passa | Texto auxiliar em caixa de dica |
| `--cor-texto-secundario` #5F6672 | `--cor-aviso-fundo` #FEF3C7 | 5,20:1 | passa | Texto auxiliar dentro de aviso |
| `--cor-laranja-texto` #B4530E | `--cor-fundo-card` #FFFFFF | 5,02:1 | passa | "7 dias" no Voos Baratos; selos "até 3 datas" e "até 4 datas"; títulos laranja do FAQ e Quem Somos que continuarem laranja |
| `--cor-laranja-texto` #B4530E | `--cor-fundo-pagina` #F5F6F8 | 4,64:1 | passa | Os mesmos textos quando estão fora de card |
| `--cor-link` #0077A8 | `--cor-fundo-card` #FFFFFF | 5,00:1 | passa | Links do FAQ, "Adicionar outro destino", número do dia no Roteiro, textos informativos azuis |
| `--cor-link` #0077A8 | `--cor-fundo-pagina` #F5F6F8 | 4,62:1 | passa | Links fora de card |
| `--cor-link` #0077A8 | `--cor-destaque-fundo` #FDF1E7 | 4,498:1 | **reprova** | Link dentro do balão da Tripinha ("Ver no Google Flights") |
| `--cor-link` #0077A8 | `--cor-info-fundo` #E6F6FC | 4,51:1 | passa | Link dentro de caixa de dica |
| `--cor-queda` #15803D | `--cor-fundo-card` #FFFFFF | 5,02:1 | passa | Queda de preço ↓, opção barata (matriz, selo, barra do gráfico), selo de queda branco sobre foto |
| `--cor-queda` #15803D | `--cor-fundo-pagina` #F5F6F8 | 4,64:1 | passa | Queda ↓ fora de card |
| `--cor-texto-inverso` #FFFFFF | `--cor-queda` #15803D | 5,02:1 | passa | Selo de % de queda sobre foto (fundo verde, texto branco) |
| `--cor-alta` #5F6672 | `--cor-fundo-card` #FFFFFF | 5,78:1 | passa | Alta de preço ↑, opção cara |
| `--cor-alta` #5F6672 | `--cor-fundo-pagina` #F5F6F8 | 5,35:1 | passa | Alta ↑ fora de card |
| `--cor-erro` #B91C1C | `--cor-fundo-card` #FFFFFF | 6,47:1 | passa | Mensagem de erro de formulário |
| `--cor-erro` #B91C1C | `--cor-fundo-pagina` #F5F6F8 | 5,98:1 | passa | Erro de formulário fora de card |
| `--cor-aviso-texto` #92400E | `--cor-aviso-fundo` #FEF3C7 | 6,37:1 | passa | Título e destaque do aviso de cautela (viabilidade, não recomendado, bilhetes separados, conversão de moeda, fonte não verificada) |
| `--cor-rodape-texto` #FFFFFF | `--cor-rodape-fundo` #21272A | 15,13:1 | passa | Texto do rodapé (home e páginas internas) |
| `--cor-rodape-link` #D1D5DB | `--cor-rodape-fundo` #21272A | 10,27:1 | passa | Links do rodapé |
| `--cor-texto-inverso` #FFFFFF | `--cor-legenda-foto (pior caso, sobre foto branca)` #585D5F | 6,68:1 | passa | Legenda sobre foto (crédito, nome do lugar) |
| `--cor-texto-inverso` #FFFFFF | `--cor-legenda-foto (sobre foto preta)` #191D20 | 16,96:1 | passa | Legenda sobre foto escura |
| `--cor-texto-inverso` #FFFFFF | `--cor-rodape-fundo` #21272A | 15,13:1 | passa | Aviso flutuante ("Link copiado"), fundo --cor-texto |
| `--cor-texto-secundario` #5F6672 | `--cor-borda (botão desabilitado)` #E5E7EB | 4,67:1 | passa | Botão desabilitado (isento pelo WCAG; conferido mesmo assim) |

Um par reprova: `--cor-link` sobre `--cor-destaque-fundo` dá 4,498:1, que arredonda para 4,50 mas fica abaixo do mínimo. A home já resolve o link do balão com texto `--cor-texto` e sublinhado laranja (`.home-balao-cta`). Proponho fazer isso em todo link dentro do balão ou do item selecionado: texto `--cor-texto`, sublinhado `--cor-marca-laranja`. Assim nenhum par usado fica abaixo de 4,5:1.

O par de 4,51:1 (`--cor-link` sobre `--cor-info-fundo`) passa, mas sem folga. Se um dia mudar o fundo da dica, vale reconferir.

## 3. Contrastes que não são de texto (mínimo 3:1)

| Elemento | Contraste (mínimo 3:1) |
|---|---|
| --cor-foco #0077A8 | card 5,00; página 4,62; destaque 4,50; info 4,51; aviso 4,49; botão primário 1,69 ✗; rodapé 3,03 |
| --cor-marca-laranja #E87722 (borda do selecionado e do secundário) | card 2,96 ✗; página 2,74 ✗ |
| --cor-borda #E5E7EB (contorno de campo de formulário, hoje) | card 1,24 ✗; página 1,14 ✗ |
| proposta --cor-borda-campo #80868F | card 3,67; página 3,39 |
| --cor-laranja-texto #B4530E (alternativa para borda do selecionado) | card 5,02; página 4,64 |

O contorno de foco fica a 2px do elemento, então o que conta é o fundo em volta, não o botão. Sobre o botão primário ele nunca encosta. Nos demais fundos passa, inclusive no rodapé (3,03:1).

Dois pontos reprovam e dependem de você (ver seção 5).

## 4. Matriz completa (todo token de texto contra todo fundo)

Para consulta: mostra quais combinações não podem ser usadas. ✗ = abaixo de 4,5:1.

| Texto \ Fundo | `fundo-card` | `fundo-pagina` | `destaque-fundo` | `info-fundo` | `aviso-fundo` | `acao` | `acao-hover` | `queda` | `rodape-fundo` | `legenda-foto` (pior caso, sobre foto branca) | `legenda-foto` (sobre foto preta) | `borda` (botão desabilitado) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `--cor-texto` #21272A | 15,13 | 13,99 | 13,62 | 13,65 | 13,58 | 5,11 | 6,01 | 3,02 ✗ | 1,00 ✗ | 2,27 ✗ | 1,12 ✗ | 12,22 |
| `--cor-texto-secundario` #5F6672 | 5,78 | 5,35 | 5,21 | 5,22 | 5,20 | 1,95 ✗ | 2,30 ✗ | 1,15 ✗ | 2,61 ✗ | 1,15 ✗ | 2,93 ✗ | 4,67 |
| `--cor-laranja-texto` #B4530E | 5,02 | 4,64 | 4,52 | 4,53 | 4,51 | 1,70 ✗ | 1,99 ✗ | 1,00 ✗ | 3,01 ✗ | 1,33 ✗ | 3,38 ✗ | 4,05 ✗ |
| `--cor-link` #0077A8 | 5,00 | 4,62 | 4,50 ✗ | 4,51 | 4,49 ✗ | 1,69 ✗ | 1,98 ✗ | 1,00 ✗ | 3,03 ✗ | 1,34 ✗ | 3,40 ✗ | 4,03 ✗ |
| `--cor-queda` #15803D | 5,02 | 4,64 | 4,52 | 4,53 | 4,50 | 1,69 ✗ | 1,99 ✗ | 1,00 ✗ | 3,02 ✗ | 1,33 ✗ | 3,38 ✗ | 4,05 ✗ |
| `--cor-alta` #5F6672 | 5,78 | 5,35 | 5,21 | 5,22 | 5,20 | 1,95 ✗ | 2,30 ✗ | 1,15 ✗ | 2,61 ✗ | 1,15 ✗ | 2,93 ✗ | 4,67 |
| `--cor-erro` #B91C1C | 6,47 | 5,98 | 5,83 | 5,84 | 5,81 | 2,19 ✗ | 2,57 ✗ | 1,29 ✗ | 2,34 ✗ | 1,03 ✗ | 2,62 ✗ | 5,23 |
| `--cor-aviso-texto` #92400E | 7,09 | 6,56 | 6,39 | 6,40 | 6,37 | 2,39 ✗ | 2,82 ✗ | 1,41 ✗ | 2,13 ✗ | 1,06 ✗ | 2,39 ✗ | 5,73 |
| `--cor-acao-texto` #21272A | 15,13 | 13,99 | 13,62 | 13,65 | 13,58 | 5,11 | 6,01 | 3,02 ✗ | 1,00 ✗ | 2,27 ✗ | 1,12 ✗ | 12,22 |
| `--cor-texto-inverso` #FFFFFF | 1,00 ✗ | 1,08 ✗ | 1,11 ✗ | 1,11 ✗ | 1,11 ✗ | 2,96 ✗ | 2,52 ✗ | 5,02 | 15,13 | 6,68 | 16,96 | 1,24 ✗ |
| `--cor-rodape-texto` #FFFFFF | 1,00 ✗ | 1,08 ✗ | 1,11 ✗ | 1,11 ✗ | 1,11 ✗ | 2,96 ✗ | 2,52 ✗ | 5,02 | 15,13 | 6,68 | 16,96 | 1,24 ✗ |
| `--cor-rodape-link` #D1D5DB | 1,47 ✗ | 1,36 ✗ | 1,33 ✗ | 1,33 ✗ | 1,32 ✗ | 2,01 ✗ | 1,71 ✗ | 3,40 ✗ | 10,27 | 4,53 | 11,51 | 1,19 ✗ |
| `--cor-marca-laranja` #E87722 (proibido como texto) | 2,96 ✗ | 2,74 ✗ | 2,67 ✗ | 2,67 ✗ | 2,66 ✗ | 1,00 ✗ | 1,18 ✗ | 1,69 ✗ | 5,11 | 2,25 ✗ | 5,73 | 2,39 ✗ |
| `--cor-marca-azul` #00A3E0 (proibido como texto) | 2,87 ✗ | 2,65 ✗ | 2,59 ✗ | 2,59 ✗ | 2,58 ✗ | 1,03 ✗ | 1,14 ✗ | 1,75 ✗ | 5,27 | 2,33 ✗ | 5,91 | 2,32 ✗ |

## 5. Decisões pendentes antes da Fase 2

1. **Borda do selecionado.** `--cor-marca-laranja` contra o branco dá 2,96:1 e não chega aos 3:1 do critério 1.4.11. O estado continua identificável pelo negrito e pelo `aria-pressed`, então dá para defender que passa. Se quiser folga, a borda de 2px do selecionado pode usar `--cor-laranja-texto` #B4530E (5,02:1). Visualmente fica um laranja mais queimado. Minha recomendação é #B4530E na borda do selecionado e manter #E87722 na borda do botão secundário, que é decorativa (o texto do botão já identifica o controle).

2. **Contorno de campo de formulário.** Hoje os campos (origem, datas, orçamento, busca) têm borda entre #E0E0E0 e #E5E7EB, de 1,1:1 a 1,3:1. Isso reprova no 1.4.11 em todas as páginas, e a regra de foco sozinha não resolve, porque o campo precisa ser visível antes de receber foco. Proponho um token a mais, `--cor-borda-campo: #80868F` (3,67:1 no card, 3,39:1 na página), só para o contorno de input, select e textarea. Cards e divisórias continuam em `--cor-borda`. Muda a aparência de todos os formulários (borda mais visível). Sem a sua autorização, não aplico.

3. **Mensagem de sucesso.** Existem estados verdes que não são preço: "Copiado!" nos botões de compartilhar (comparar-voos, voos-baratos), "dentro do orçamento" no todos-destinos, mensagem de sucesso e barra de força de senha no modal de login. Proposta, sem token novo:
   - "Copiado!" e "dentro do orçamento": ✓ + texto `--cor-texto`, sem verde;
   - barra de força de senha: barras preenchidas em `--cor-marca-laranja` e vazias em `--cor-borda`, com o rótulo em texto (fraca, média, forte) como sinal principal;
   - mensagem de sucesso do login: caixa de informação (`--cor-info-fundo` + `--cor-texto`).

## 6. Observações para a Fase 2

- A home lê `home-page.css` do disco com `process.cwd()` e o arquivo entra no bundle via `includeFiles` do `vercel.json` da função. `tokens.css` precisa entrar na mesma lista, senão a home cai no `<link>`.
- `confirmation.html` usa o `styles.css` legado (4.383 linhas) e `mobile-optimizations.css`. Para tirar o hex dela sem mexer em arquivo legado, ela vai precisar de estilos próprios. Nenhum link do site aponta para ela, e o conteúdo é "Reserva Confirmada!", que a Benetrip não faz. O mesmo vale para `api-error.html`: nenhum link aponta para ela. Mantive as duas no escopo, como você pediu, mas talvez sejam candidatas à lista de legadas.
