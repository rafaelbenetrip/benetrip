# Fase 0: inventário completo de cores, linha a linha

Gerado a partir do código do commit 3d89217 (igual ao main e à produção em 16/12/2026). Uma linha por declaração com cor (literal, `var()` de cor ou degradê). Inclui CSS dos arquivos, `<style>` embutido no HTML, CSS montado em JS (header, modal de login, promo do Vai e Vem) e estilos inline/JS.


## `public/assets/css/benetrip-base.css` (9 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 30 | body .hero-section, body .discovery-hero, body .profile-hero, body .bt-topo | background | `#FFFFFF` | #ffffff | fundo · header/topo |
| 31 | body .hero-section, body .discovery-hero, body .profile-hero, body .bt-topo | color | `#21272A` | #21272a | texto · header/topo |
| 32 | body .hero-section, body .discovery-hero, body .profile-hero, body .bt-topo | border-top | `6px solid #E87722` | #e87722 | borda · header/topo |
| 33 | body .hero-section, body .discovery-hero, body .profile-hero, body .bt-topo | border-bottom | `1px solid rgba(33, 39, 42, 0.12)` | rgba(33,39,42,0.12) | borda · header/topo |
| 69 | body .hero-section h1, body .discovery-hero h1, body .bt-topo h1 | color | `#21272A` | #21272a | texto · header/topo, título |
| 83 | body .hero-section p, body .discovery-hero p, body .discovery-hero .hero-subtitle, body .b | color | `#21272A` | #21272a | texto · header/topo, título |
| 91 | body .hero-section strong, body .discovery-hero strong, body .bt-topo strong | color | `#21272A` | #21272a | texto · header/topo |
| 99 | body .hero-avatar, body .bt-topo-tripinha | border | `4px solid #E87722` | #e87722 | borda · header/topo, Tripinha |
| 100 | body .hero-avatar, body .bt-topo-tripinha | background | `#FFFFFF` | #ffffff | fundo · header/topo, Tripinha |

## `public/assets/js/benetrip-header.js` (56 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 249 | :root | --bh-orange | `#E87722` | #e87722 | variável |
| 250 | :root | --bh-blue | `#00A3E0` | #00a3e0 | variável |
| 251 | :root | --bh-white | `#FFFFFF` | #ffffff | variável |
| 252 | :root | --bh-dark | `#21272A` | #21272a | variável |
| 253 | :root | --bh-line | `rgba(33,39,42,0.10)` | rgba(33,39,42,0.10) | variável |
| 254 | :root | --bh-soft | `rgba(33,39,42,0.05)` | rgba(33,39,42,0.05) | variável |
| 255 | :root | --bh-muted | `rgba(33,39,42,0.72)` | rgba(33,39,42,0.72) | variável |
| 263 | .bh-overlay | background | `rgba(33,39,42,0.45)` | rgba(33,39,42,0.45) | fundo |
| 278 | .bh-sidenav | background | `var(--bh-white)` | --bh-white=#ffffff | fundo · header/topo |
| 279 | .bh-sidenav | box-shadow | `5px 0 30px rgba(33,39,42,0.12)` | rgba(33,39,42,0.12) | sombra · header/topo |
| 293 | .bh-sidenav-header | border-bottom | `3px solid var(--bh-orange)` | --bh-orange=#e87722 | borda · header/topo |
| 299 | .bh-sidenav-title | color | `var(--bh-dark)` | --bh-dark=#21272a | texto · header/topo, título |
| 302 | .bh-sidenav-sub | color | `var(--bh-muted)` | --bh-muted=rgba(33,39,42,0.72) | texto · header/topo |
| 304 | .bh-nav-group | border-bottom | `1px solid var(--bh-line)` | --bh-line=rgba(33,39,42,0.10) | borda · header/topo |
| 310 | .bh-nav-group-title | color | `var(--bh-dark)` | --bh-dark=#21272a | texto · header/topo, título |
| 321 | .bh-nav-item | color | `var(--bh-dark)` | --bh-dark=#21272a | texto · header/topo |
| 329 | .bh-nav-item:hover, .bh-nav-item:focus-visible | background | `var(--bh-soft)` | --bh-soft=rgba(33,39,42,0.05) | fundo · header/topo, hover, foco |
| 330 | .bh-nav-item:hover, .bh-nav-item:focus-visible | border-left-color | `var(--bh-orange)` | --bh-orange=#e87722 | borda · header/topo, hover, foco |
| 333 | .bh-nav-item.active | border-left-color | `var(--bh-orange)` | --bh-orange=#e87722 | borda · selecionado, header/topo |
| 337 | .bh-header | background | `var(--bh-white)` | --bh-white=#ffffff | fundo · header/topo |
| 341 | .bh-header | border-bottom | `1px solid var(--bh-line)` | --bh-line=rgba(33,39,42,0.10) | borda · header/topo |
| 344 | .bh-header.bh-scrolled | box-shadow | `0 4px 20px rgba(33,39,42,0.08)` | rgba(33,39,42,0.08) | sombra · header/topo |
| 360 | .bh-menu-btn | background | `var(--bh-white)` | --bh-white=#ffffff | fundo · botão, header/topo |
| 361 | .bh-menu-btn | border | `1.5px solid var(--bh-line)` | --bh-line=rgba(33,39,42,0.10) | borda · botão, header/topo |
| 365 | .bh-menu-btn | color | `var(--bh-dark)` | --bh-dark=#21272a | texto · botão, header/topo |
| 372 | .bh-menu-btn:hover, .bh-menu-btn:focus-visible | border-color | `var(--bh-orange)` | --bh-orange=#e87722 | borda · botão, header/topo, hover, foco |
| 383 | .bh-logo.bh-logo-fallback | color | `var(--bh-dark)` | --bh-dark=#21272a | texto |
| 394 | .bh-breadcrumb | color | `var(--bh-dark)` | --bh-dark=#21272a | texto |
| 397 | .bh-breadcrumb-sep | color | `var(--bh-orange)` | --bh-orange=#e87722 | texto |
| 403 | .bh-nav-link | color | `var(--bh-dark)` | --bh-dark=#21272a | texto · link, header/topo |
| 412 | .bh-nav-link:hover, .bh-nav-link:focus-visible | border-bottom-color | `var(--bh-orange)` | --bh-orange=#e87722 | borda · link, header/topo, hover, foco |
| 413 | .bh-nav-link.active | border-bottom-color | `var(--bh-orange)` | --bh-orange=#e87722 | borda · selecionado, link, header/topo |
| 422 | .bh-login-btn | background | `var(--bh-white)` | --bh-white=#ffffff | fundo · botão |
| 423 | .bh-login-btn | color | `var(--bh-dark)` | --bh-dark=#21272a | texto · botão |
| 424 | .bh-login-btn | border | `1.5px solid var(--bh-orange)` | --bh-orange=#e87722 | borda · botão |
| 432 | .bh-login-btn:hover, .bh-login-btn:focus-visible | background | `var(--bh-soft)` | --bh-soft=rgba(33,39,42,0.05) | fundo · botão, hover, foco |
| 440 | .bh-user-name | color | `var(--bh-dark)` | --bh-dark=#21272a | texto |
| 449 | .bh-user-avatar | border | `2px solid var(--bh-orange)` | --bh-orange=#e87722 | borda |
| 454 | .bh-user-initials | background | `var(--bh-dark)` | --bh-dark=#21272a | fundo |
| 455 | .bh-user-initials | color | `var(--bh-white)` | --bh-white=#ffffff | texto |
| 466 | .bh-notification-badge | background | `var(--bh-dark)` | --bh-dark=#21272a | fundo · selo/chip |
| 467 | .bh-notification-badge | color | `var(--bh-white)` | --bh-white=#ffffff | texto · selo/chip |
| 475 | .bh-notification-badge | border | `2px solid var(--bh-white)` | --bh-white=#ffffff | borda · selo/chip |
| 484 | .bh-dropdown | background | `var(--bh-white)` | --bh-white=#ffffff | fundo · formulário |
| 486 | .bh-dropdown | box-shadow | `0 12px 40px rgba(33,39,42,0.2)` | rgba(33,39,42,0.2) | sombra · formulário |
| 498 | .bh-dropdown-profile | background | `var(--bh-soft)` | --bh-soft=rgba(33,39,42,0.05) | fundo · formulário |
| 505 | .bh-dropdown-initials | background | `var(--bh-dark)` | --bh-dark=#21272a | fundo · formulário |
| 506 | .bh-dropdown-initials | color | `var(--bh-white)` | --bh-white=#ffffff | texto · formulário |
| 516 | .bh-dropdown-name | color | `var(--bh-dark)` | --bh-dark=#21272a | texto · formulário |
| 522 | .bh-dropdown-email | color | `var(--bh-muted)` | --bh-muted=rgba(33,39,42,0.72) | texto · formulário |
| 530 | .bh-dropdown-stats | border-bottom | `1px solid var(--bh-line)` | --bh-line=rgba(33,39,42,0.10) | borda · formulário |
| 533 | .bh-stat-value | color | `var(--bh-dark)` | --bh-dark=#21272a | texto |
| 537 | .bh-stat-label | color | `var(--bh-muted)` | --bh-muted=rgba(33,39,42,0.72) | texto · selo/chip |
| 549 | .bh-dropdown-item, .bh-dropdown button | color | `var(--bh-dark)` | --bh-dark=#21272a | texto · botão, formulário |
| 554 | .bh-dropdown-item:hover, .bh-dropdown button:hover | background | `var(--bh-soft)` | --bh-soft=rgba(33,39,42,0.05) | fundo · botão, formulário, hover |
| 555 | .bh-dropdown-divider | background | `var(--bh-line)` | --bh-line=rgba(33,39,42,0.10) | fundo · formulário |

## `api/home-page.js` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 166 | function renderPage( | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |

## `public/assets/css/home-page.css` (79 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 19 | :root | --h-laranja | `#E87722` | #e87722 | variável |
| 20 | :root | --h-azul | `#00A3E0` | #00a3e0 | variável |
| 21 | :root | --h-branco | `#FFFFFF` | #ffffff | variável |
| 22 | :root | --h-escuro | `#21272A` | #21272a | variável |
| 23 | :root | --h-cinza-texto | `rgba(33, 39, 42, 0.78)` | rgba(33,39,42,0.78) | variável |
| 24 | :root | --h-linha | `rgba(33, 39, 42, 0.12)` | rgba(33,39,42,0.12) | variável |
| 25 | :root | --h-fundo-suave | `rgba(33, 39, 42, 0.04)` | rgba(33,39,42,0.04) | variável |
| 34 | body | color | `var(--h-escuro)` | --h-escuro=#21272a | texto |
| 35 | body | background | `var(--h-branco)` | --h-branco=#ffffff | fundo |
| 42 | a:focus-visible, button:focus-visible, input:focus-visible | outline | `3px solid var(--h-azul)` | --h-azul=#00a3e0 | contorno/foco · botão, link, formulário, foco |
| 50 | .home-topo | background | `var(--h-branco)` | --h-branco=#ffffff | fundo · header/topo |
| 51 | .home-topo | color | `var(--h-escuro)` | --h-escuro=#21272a | texto · header/topo |
| 52 | .home-topo | border-top | `6px solid var(--h-laranja)` | --h-laranja=#e87722 | borda · header/topo |
| 53 | .home-topo | border-bottom | `1px solid var(--h-linha)` | --h-linha=rgba(33,39,42,0.12) | borda · header/topo |
| 74 | .home-titulo | color | `var(--h-escuro)` | --h-escuro=#21272a | texto · título |
| 80 | .home-titulo-cidade | text-decoration-color | `var(--h-laranja)` | --h-laranja=#e87722 | text-decoration-color · título |
| 98 | .home-tripinha-img | border | `4px solid var(--h-laranja)` | --h-laranja=#e87722 | borda · Tripinha |
| 99 | .home-tripinha-img | background | `var(--h-branco)` | --h-branco=#ffffff | fundo · Tripinha |
| 109 | .home-balao | background | `var(--h-branco)` | --h-branco=#ffffff | fundo · Tripinha |
| 110 | .home-balao | color | `var(--h-escuro)` | --h-escuro=#21272a | texto · Tripinha |
| 112 | .home-balao | border | `2px solid var(--h-laranja)` | --h-laranja=#e87722 | borda · Tripinha |
| 125 | .home-balao::before | border-color | `transparent var(--h-laranja) transparent transparent` | --h-laranja=#e87722 | borda · Tripinha |
| 134 | .home-balao-foto | background | `var(--h-fundo-suave)` | --h-fundo-suave=rgba(33,39,42,0.04) | fundo · Tripinha |
| 150 | .home-balao-cta | text-decoration-color | `var(--h-laranja)` | --h-laranja=#e87722 | text-decoration-color · botão, Tripinha |
| 155 | .home-balao:hover .home-balao-cta | text-decoration-color | `var(--h-azul)` | --h-azul=#00a3e0 | text-decoration-color · botão, Tripinha, hover |
| 178 | .home-origem-campo | background | `var(--h-branco)` | --h-branco=#ffffff | fundo · formulário |
| 182 | .home-origem-campo | border | `2px solid rgba(33, 39, 42, 0.22)` | rgba(33,39,42,0.22) | borda · formulário |
| 185 | .home-origem-campo svg | color | `var(--h-escuro)` | --h-escuro=#21272a | texto · formulário |
| 194 | .home-origem-campo input | color | `var(--h-escuro)` | --h-escuro=#21272a | texto · formulário |
| 198 | .home-origem-campo input::placeholder | color | `var(--h-cinza-texto)` | --h-cinza-texto=rgba(33,39,42,0.78) | texto · formulário |
| 200 | .home-origem-campo:focus-within | outline | `3px solid var(--h-azul)` | --h-azul=#00a3e0 | contorno/foco · formulário, foco |
| 211 | .home-origem-lista | background | `var(--h-branco)` | --h-branco=#ffffff | fundo |
| 213 | .home-origem-lista | box-shadow | `0 10px 30px rgba(33, 39, 42, 0.2)` | rgba(33,39,42,0.2) | sombra |
| 225 | .home-origem-lista li a, .home-origem-lista li span | color | `var(--h-escuro)` | --h-escuro=#21272a | texto · link |
| 231 | .home-origem-lista li a[aria-selected="true"], .home-origem-lista li a:hover | background | `var(--h-fundo-suave)` | --h-fundo-suave=rgba(33,39,42,0.04) | fundo · selecionado, link, formulário, hover |
| 233 | .home-origem-lista small | color | `var(--h-cinza-texto)` | --h-cinza-texto=rgba(33,39,42,0.78) | texto |
| 257 | .home-cta-primario | background | `var(--h-escuro)` | --h-escuro=#21272a | fundo · botão |
| 258 | .home-cta-primario | color | `var(--h-branco)` | --h-branco=#ffffff | texto · botão |
| 261 | .home-cta-primario:hover | background | `rgba(33, 39, 42, 0.88)` | rgba(33,39,42,0.88) | fundo · botão, hover |
| 264 | .home-cta-secundario | background | `var(--h-branco)` | --h-branco=#ffffff | fundo · botão |
| 265 | .home-cta-secundario | color | `var(--h-escuro)` | --h-escuro=#21272a | texto · botão |
| 266 | .home-cta-secundario | box-shadow | `inset 0 0 0 2px var(--h-laranja)` | --h-laranja=#e87722 | sombra · botão |
| 269 | .home-cta-secundario:hover | box-shadow | `inset 0 0 0 2px var(--h-escuro)` | --h-escuro=#21272a | sombra · botão, hover |
| 273 | .home-continuar a | background | `var(--h-branco)` | --h-branco=#ffffff | fundo · link |
| 274 | .home-continuar a | color | `var(--h-escuro)` | --h-escuro=#21272a | texto · link |
| 287 | .home-secao:nth-of-type(even) | background | `var(--h-fundo-suave)` | --h-fundo-suave=rgba(33,39,42,0.04) | fundo |
| 306 | .home-credito | color | `var(--h-cinza-texto)` | --h-cinza-texto=rgba(33,39,42,0.78) | texto |
| 334 | .hc-card | background | `var(--h-branco)` | --h-branco=#ffffff | fundo · card |
| 335 | .hc-card | color | `var(--h-escuro)` | --h-escuro=#21272a | texto · card |
| 339 | .hc-card | border | `1px solid var(--h-linha)` | --h-linha=rgba(33,39,42,0.12) | borda · card |
| 343 | .hc-card:hover | box-shadow | `0 10px 24px rgba(33, 39, 42, 0.12)` | rgba(33,39,42,0.12) | sombra · card, hover |
| 349 | .hc-foto | background | `var(--h-fundo-suave)` | --h-fundo-suave=rgba(33,39,42,0.04) | fundo |
| 363 | .hc-queda | background | `var(--h-escuro)` | --h-escuro=#21272a | fundo · variação |
| 364 | .hc-queda | color | `var(--h-branco)` | --h-branco=#ffffff | texto · variação |
| 376 | .hc-info | border-top | `3px solid var(--h-laranja)` | --h-laranja=#e87722 | borda · dica/info |
| 387 | .hc-pais, .hc-datas | color | `var(--h-cinza-texto)` | --h-cinza-texto=rgba(33,39,42,0.78) | texto |
| 401 | .hc-preco-rotulo | color | `var(--h-cinza-texto)` | --h-cinza-texto=rgba(33,39,42,0.78) | texto · preço |
| 406 | .home-ver-todos, .he-links a | color | `var(--h-escuro)` | --h-escuro=#21272a | texto · link |
| 409 | .home-ver-todos, .he-links a | text-decoration-color | `var(--h-laranja)` | --h-laranja=#e87722 | text-decoration-color · link |
| 414 | .home-nota | color | `var(--h-cinza-texto)` | --h-cinza-texto=rgba(33,39,42,0.78) | texto · dica/info |
| 416 | .home-ver-todos:hover, .he-links a:hover | text-decoration-color | `var(--h-azul)` | --h-azul=#00a3e0 | text-decoration-color · link, hover |
| 435 | .hf-card | background | `var(--h-branco)` | --h-branco=#ffffff | fundo · card |
| 436 | .hf-card | color | `var(--h-escuro)` | --h-escuro=#21272a | texto · card |
| 439 | .hf-card | border | `1px solid var(--h-linha)` | --h-linha=rgba(33,39,42,0.12) | borda · card |
| 440 | .hf-card | border-left | `5px solid var(--h-laranja)` | --h-laranja=#e87722 | borda · card |
| 444 | .hf-card:hover | box-shadow | `0 8px 20px rgba(33, 39, 42, 0.1)` | rgba(33,39,42,0.1) | sombra · card, hover |
| 446 | .hf-quando | color | `var(--h-cinza-texto)` | --h-cinza-texto=rgba(33,39,42,0.78) | texto |
| 448 | .hf-datas | color | `var(--h-cinza-texto)` | --h-cinza-texto=rgba(33,39,42,0.78) | texto |
| 457 | .hf-cta | text-decoration-color | `var(--h-laranja)` | --h-laranja=#e87722 | text-decoration-color · botão |
| 475 | .he-card | background | `var(--h-branco)` | --h-branco=#ffffff | fundo · card |
| 477 | .he-card | border | `1px solid var(--h-linha)` | --h-linha=rgba(33,39,42,0.12) | borda · card |
| 478 | .he-card | border-top | `4px solid var(--h-azul)` | --h-azul=#00a3e0 | borda · card |
| 483 | .he-card p | color | `var(--h-cinza-texto)` | --h-cinza-texto=rgba(33,39,42,0.78) | texto · card |
| 500 | .home-rodape | background | `var(--h-escuro)` | --h-escuro=#21272a | fundo · rodapé |
| 501 | .home-rodape | color | `var(--h-branco)` | --h-branco=#ffffff | texto · rodapé |
| 526 | .home-rodape li a | color | `var(--h-branco)` | --h-branco=#ffffff | texto · link, rodapé |
| 531 | .home-rodape li a:hover | text-decoration-color | `var(--h-laranja)` | --h-laranja=#e87722 | text-decoration-color · link, rodapé, hover |
| 543 | .home-rodape-base | border-top | `1px solid rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | borda · rodapé |
| 586 | @media (min-width: 900px) » .home-balao::before | border-color | `transparent transparent var(--h-laranja) transparent` | --h-laranja=#e87722 | borda · Tripinha |

## `public/descobrir-destinos.html` (11 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 9 |  | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |
| 56 | .btn-voltar-topo | background | `#fff` | #ffffff | fundo · botão, header/topo |
| 57 | .btn-voltar-topo | color | `#E87722` | #e87722 | texto · botão, header/topo |
| 58 | .btn-voltar-topo | border | `2px solid #E87722` | #e87722 | borda · botão, header/topo |
| 68 | .btn-voltar-topo:hover | background | `#E87722` | #e87722 | fundo · botão, header/topo, hover |
| 69 | .btn-voltar-topo:hover | color | `#fff` | #ffffff | texto · botão, header/topo, hover |
| 84 | #observacoes | border | `2px solid #E0E0E0` | #e0e0e0 | borda |
| 95 | #observacoes:focus | border-color | `#E87722` | #e87722 | borda · foco |
| 98 | #observacoes::placeholder | color | `#aaa` | #aaaaaa | texto |
| 105 | .observacoes-counter | color | `#999` | #999999 | texto |
| 350 | (style inline / JS) | color | `<label for="observacoes">Quer dar uma dica extra pra Tripinha? <small style="font-weight:400; color:#999;">(opcional)</s` | #999999 | texto · selo/chip, Tripinha, dica/info |

## `public/assets/css/descobrir-destinos.css` (226 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 10 | :root | --orange-primary | `#E87722` | #e87722 | variável |
| 11 | :root | --blue-secondary | `#00A3E0` | #00a3e0 | variável |
| 12 | :root | --gray-dark | `#21272A` | #21272a | variável |
| 13 | :root | --gray-light | `#F5F5F5` | #f5f5f5 | variável |
| 14 | :root | --white | `#FFFFFF` | #ffffff | variável |
| 18 | :root | --shadow | `0 2px 8px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra |
| 19 | :root | --shadow-hover | `0 4px 16px rgba(0, 0, 0, 0.15)` | rgba(0,0,0,0.15) | sombra |
| 31 | body | background-color | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo |
| 32 | body | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 47 | .header | background | `var(--white)` | --white=#ffffff | fundo · header/topo |
| 62 | .tagline | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip |
| 77 | .descobrir-form | background | `var(--white)` | --white=#ffffff | fundo |
| 92 | .form-group label | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 98 | .hint | color | `#666` | #666666 | texto · dica/info |
| 112 | #origem | border | `2px solid #E0E0E0` | #e0e0e0 | borda |
| 121 | #origem:focus | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · foco |
| 129 | .autocomplete-results | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 130 | .autocomplete-results | border | `2px solid var(--orange-primary)` | --orange-primary=#e87722 | borda · formulário |
| 149 | .autocomplete-item:hover | background-color | `#FFF8F3` | #fff8f3 | fundo · formulário, hover |
| 153 | .item-code | background-color | `var(--orange-primary)` | --orange-primary=#e87722 | fundo |
| 154 | .item-code | color | `var(--white)` | --white=#ffffff | texto |
| 170 | .item-name | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 175 | .item-country | color | `#666` | #666666 | texto |
| 192 | .btn-option | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 193 | .btn-option | border | `2px solid #E0E0E0` | #e0e0e0 | borda · botão |
| 213 | .btn-option .text | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão |
| 217 | .btn-option:hover | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · botão, hover |
| 218 | .btn-option:hover | background-color | `#FFF8F3` | #fff8f3 | fundo · botão, hover |
| 224 | .btn-option.active | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · botão, selecionado |
| 225 | .btn-option.active | background-color | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão, selecionado |
| 229 | .btn-option.active .text | color | `var(--white)` | --white=#ffffff | texto · botão, selecionado |
| 234 | .btn-option.active small | color | `rgba(255, 255, 255, 0.85)` | rgba(255,255,255,0.85) | texto · botão, selecionado |
| 247 | .multi-select .btn-option.active | background-color | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão, selecionado, formulário |
| 248 | .multi-select .btn-option.active | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · botão, selecionado, formulário |
| 259 | .multi-select .btn-option.active::after | color | `var(--white)` | --white=#ffffff | texto · botão, selecionado, formulário |
| 260 | .multi-select .btn-option.active::after | background | `rgba(0, 0, 0, 0.15)` | rgba(0,0,0,0.15) | fundo · botão, selecionado, formulário |
| 277 | .number-input | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo · formulário |
| 287 | .btn-number | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão |
| 288 | .btn-number | color | `var(--white)` | --white=#ffffff | texto · botão |
| 299 | .btn-number:hover | background | `#D66A1A` | #d66a1a | fundo · botão, hover |
| 315 | #num-pessoas | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 331 | .familia-item | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo |
| 350 | .familia-label strong | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 356 | .familia-label small | color | `#888` | #888888 | texto · selo/chip |
| 371 | .btn-number-sm | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão |
| 372 | .btn-number-sm | color | `var(--white)` | --white=#ffffff | texto · botão |
| 383 | .btn-number-sm:hover | background | `#D66A1A` | #d66a1a | fundo · botão, hover |
| 399 | .number-input-compact input | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · formulário |
| 405 | .familia-hint | color | `var(--orange-primary) !important` | --orange-primary=#e87722 | texto · dica/info |
| 415 | #datas | border | `2px solid #E0E0E0` | #e0e0e0 | borda |
| 419 | #datas | background | `var(--white)` | --white=#ffffff | fundo |
| 426 | #datas:focus | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · foco |
| 432 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | background | `var(--orange-primary) !important` | --orange-primary=#e87722 | fundo · selecionado, formulário |
| 433 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | border-color | `var(--orange-primary) !important` | --orange-primary=#e87722 | borda · selecionado, formulário |
| 434 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | color | `var(--white) !important` | --white=#ffffff | texto · selecionado, formulário |
| 438 | .flatpickr-day.inRange | background | `rgba(232, 119, 34, 0.1) !important` | rgba(232,119,34,0.1) | fundo · formulário |
| 439 | .flatpickr-day.inRange | border-color | `rgba(232, 119, 34, 0.1) !important` | rgba(232,119,34,0.1) | borda · formulário |
| 456 | .currency-symbol | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 463 | #orcamento | border | `2px solid #E0E0E0` | #e0e0e0 | borda |
| 473 | #orcamento:focus | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · foco |
| 481 | .slider-container | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo |
| 489 | #distancia | background | `#E0E0E0` | #e0e0e0 | fundo |
| 501 | #distancia::-webkit-slider-thumb | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo |
| 503 | #distancia::-webkit-slider-thumb | box-shadow | `0 2px 6px rgba(0, 0, 0, 0.2)` | rgba(0,0,0,0.2) | sombra |
| 515 | #distancia::-moz-range-thumb | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo |
| 518 | #distancia::-moz-range-thumb | box-shadow | `0 2px 6px rgba(0, 0, 0, 0.2)` | rgba(0,0,0,0.2) | sombra |
| 525 | .slider-labels | color | `#666` | #666666 | texto · selo/chip |
| 534 | .slider-value | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 538 | .slider-value strong | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto |
| 548 | .btn-submit | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão |
| 549 | .btn-submit | color | `var(--white)` | --white=#ffffff | texto · botão |
| 562 | .btn-submit:hover | background | `#D66A1A` | #d66a1a | fundo · botão, hover |
| 580 | .loading-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 601 | .loading-card h2 | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · título, card |
| 609 | .progress-bar | background | `#E0E0E0` | #e0e0e0 | fundo |
| 617 | .progress-fill | background | `linear-gradient(90deg, var(--orange-primary), var(--blue-secondary))` | --orange-primary=#e87722, --blue-secondary=#00a3e0 | fundo |
| 624 | #loading-message | color | `#666` | #666666 | texto |
| 635 | .resultado-header | background | `var(--white)` | --white=#ffffff | fundo · header/topo |
| 646 | .resultado-header h1 | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · header/topo, título |
| 651 | .resultado-header p | color | `#666` | #666666 | texto · header/topo |
| 657 | .top-destino | background | `linear-gradient(135deg, var(--orange-primary), #FF9A56)` | #ff9a56, --orange-primary=#e87722 | fundo |
| 661 | .top-destino | color | `var(--white)` | --white=#ffffff | texto |
| 667 | .top-destino .badge | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · selo/chip |
| 696 | .btn-ver-voos | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 697 | .btn-ver-voos | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · botão |
| 705 | .btn-ver-voos | box-shadow | `0 4px 12px rgba(0, 0, 0, 0.15)` | rgba(0,0,0,0.15) | sombra · botão |
| 710 | .btn-ver-voos:hover | box-shadow | `0 6px 16px rgba(0, 0, 0, 0.2)` | rgba(0,0,0,0.2) | sombra · botão, hover |
| 721 | .alternativas-section h3 | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 732 | .destino-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 747 | .destino-card h4 | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · card |
| 754 | .destino-card .preco | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · preço, card |
| 760 | .destino-card .descricao | color | `#666` | #666666 | texto · card |
| 766 | .destino-card .btn-ver-voos | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão, card |
| 767 | .destino-card .btn-ver-voos | color | `var(--white)` | --white=#ffffff | texto · botão, card |
| 774 | .surpresa-card | background | `linear-gradient(135deg, var(--blue-secondary), #33B5E5)` | #33b5e5, --blue-secondary=#00a3e0 | fundo · card |
| 777 | .surpresa-card | color | `var(--white)` | --white=#ffffff | texto · card |
| 784 | .surpresa-card .badge | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · selo/chip, card |
| 815 | .footer | background | `var(--white)` | --white=#ffffff | fundo · rodapé |
| 818 | .footer | border-top | `1px solid #E0E0E0` | #e0e0e0 | borda · rodapé |
| 823 | .footer p | color | `#666` | #666666 | texto · rodapé |
| 891 | .banner-info | background | `#E8F4FD` | #e8f4fd | fundo · dica/info |
| 892 | .banner-info | border-left | `4px solid #00A3E0` | #00a3e0 | borda · dica/info |
| 893 | .banner-info | color | `#1a5276` | #1a5276 | texto · dica/info |
| 897 | .banner-aviso | background | `#FFF3E0` | #fff3e0 | fundo · erro/aviso |
| 898 | .banner-aviso | border-left | `4px solid #E87722` | #e87722 | borda · erro/aviso |
| 899 | .banner-aviso | color | `#7d4e00` | #7d4e00 | texto · erro/aviso |
| 921 | .sem-resultados h2 | color | `#21272A` | #21272a | texto · título |
| 928 | .sem-resultados-msg | color | `#555` | #555555 | texto |
| 934 | .sem-resultados-dicas | background | `#F8F9FA` | #f8f9fa | fundo · dica/info |
| 945 | .sem-resultados-dicas h3 | color | `#21272A` | #21272a | texto · título, dica/info |
| 952 | .sem-resultados-dicas .dica | color | `#444` | #444444 | texto · dica/info |
| 955 | .sem-resultados-dicas .dica | border-bottom | `1px solid #eee` | #eeeeee | borda · dica/info |
| 973 | .criterios-resumo | background | `var(--white)` | --white=#ffffff | fundo |
| 978 | .criterios-resumo | border-left | `4px solid var(--orange-primary)` | --orange-primary=#e87722 | borda |
| 988 | .criterios-titulo | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 1006 | .criterio-item | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo |
| 1015 | .criterio-label | color | `#999` | #999999 | texto · selo/chip |
| 1021 | .criterio-valor | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · preço |
| 1029 | .criterio-item-ressalva | background | `#FFF6E9` | #fff6e9 | fundo |
| 1030 | .criterio-item-ressalva | border | `1px solid #F0D3A8` | #f0d3a8 | borda |
| 1038 | .criterio-ressalva | color | `#8A5A12` | #8a5a12 | texto |
| 1053 | .resultado-subtitulo | color | `#999` | #999999 | texto · título |
| 1062 | .destino-comentario | color | `rgba(255, 255, 255, 0.92)` | rgba(255,255,255,0.92) | texto |
| 1065 | .destino-comentario | background | `rgba(255, 255, 255, 0.12)` | rgba(255,255,255,0.12) | fundo |
| 1067 | .destino-comentario | border-left | `3px solid rgba(255, 255, 255, 0.4)` | rgba(255,255,255,0.4) | borda |
| 1071 | .destino-card .destino-comentario | color | `#444` | #444444 | texto · card |
| 1072 | .destino-card .destino-comentario | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo · card |
| 1073 | .destino-card .destino-comentario | border-left-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · card |
| 1081 | .destino-dica | color | `rgba(255, 255, 255, 0.88)` | rgba(255,255,255,0.88) | texto · dica/info |
| 1084 | .destino-dica | background | `rgba(255, 255, 255, 0.08)` | rgba(255,255,255,0.08) | fundo · dica/info |
| 1097 | .destino-card .destino-dica | color | `#555` | #555555 | texto · card, dica/info |
| 1098 | .destino-card .destino-dica | background | `#FFF8F0` | #fff8f0 | fundo · card, dica/info |
| 1099 | .destino-card .destino-dica | border | `1px solid #FFE8D0` | #ffe8d0 | borda · card, dica/info |
| 1110 | .custo-estimado | background | `rgba(255, 255, 255, 0.15)` | rgba(255,255,255,0.15) | fundo |
| 1130 | .destino-card .custo-estimado | background | `#F0F7FF` | #f0f7ff | fundo · card |
| 1131 | .destino-card .custo-estimado | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · card |
| 1132 | .destino-card .custo-estimado | border | `1px solid #D0E8FF` | #d0e8ff | borda · card |
| 1136 | .destino-card .custo-label | color | `#666` | #666666 | texto · selo/chip, card |
| 1140 | .destino-card .custo-valor | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · preço, card |
| 1144 | .destino-card .custo-detalhe | color | `#888` | #888888 | texto · card |
| 1158 | .fonte-alta | background | `rgba(255, 215, 0, 0.25)` | rgba(255,215,0,0.25) | fundo · variação |
| 1159 | .fonte-alta | color | `#FFF` | #ffffff | texto · variação |
| 1163 | .fonte-media | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo |
| 1164 | .fonte-media | color | `rgba(255, 255, 255, 0.9)` | rgba(255,255,255,0.9) | texto |
| 1168 | .destino-card .fonte-alta | background | `#FFF8E1` | #fff8e1 | fundo · variação, card |
| 1169 | .destino-card .fonte-alta | color | `#B8860B` | #b8860b | texto · variação, card |
| 1173 | .destino-card .fonte-media | background | `#E8F5E9` | #e8f5e9 | fundo · card |
| 1174 | .destino-card .fonte-media | color | `#2E7D32` | #2e7d32 | texto · card |
| 1186 | .destino-card .preco-label | color | `#888` | #888888 | texto · selo/chip, preço, card |
| 1197 | .destino-card .flight-info | color | `#666` | #666666 | texto · card, dica/info |
| 1205 | .buscar-novamente-section | background | `var(--white)` | --white=#ffffff | fundo |
| 1213 | .buscar-novamente-texto | color | `#666` | #666666 | texto |
| 1221 | .btn-buscar-novamente | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · botão |
| 1222 | .btn-buscar-novamente | border | `2px solid var(--orange-primary)` | --orange-primary=#e87722 | borda · botão |
| 1232 | .btn-buscar-novamente:hover | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão, hover |
| 1233 | .btn-buscar-novamente:hover | color | `var(--white)` | --white=#ffffff | texto · botão, hover |
| 1292 | .banner-poucos-resultados | background | `linear-gradient(135deg, #FFF3E0 0%, #FFF8E1 100%)` | #fff3e0, #fff8e1 | fundo |
| 1293 | .banner-poucos-resultados | border | `1px solid #FFB74D` | #ffb74d | borda |
| 1294 | .banner-poucos-resultados | border-left | `4px solid #E87722` | #e87722 | borda |
| 1301 | .banner-poucos-resultados p | color | `#4E342E` | #4e342e | texto |
| 1311 | .hero-section | background | `linear-gradient(135deg, var(--orange-primary) 0%, #F59E42 100%)` | #f59e42, --orange-primary=#e87722 | fundo · header/topo |
| 1325 | .hero-section::before | background | `rgba(255, 255, 255, 0.08)` | rgba(255,255,255,0.08) | fundo · header/topo |
| 1338 | .hero-avatar | filter | `drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))` | rgba(0,0,0,0.2) | filter · header/topo |
| 1345 | .hero-section h1 | color | `var(--white)` | --white=#ffffff | texto · header/topo, título |
| 1351 | .hero-section p | color | `rgba(255, 255, 255, 0.9)` | rgba(255,255,255,0.9) | texto · header/topo |
| 1369 | .autocomplete-city-group | background | `#FFF8F0` | #fff8f0 | fundo · formulário |
| 1370 | .autocomplete-city-group | border-left | `3px solid #E87722` | #e87722 | borda · formulário |
| 1401 | .destino-epoca | background | `rgba(0, 163, 224, 0.08)` | rgba(0,163,224,0.08) | fundo |
| 1402 | .destino-epoca | color | `#01475c` | #01475c | texto |
| 1405 | .destino-ponto-negativo | background | `rgba(232, 119, 34, 0.09)` | rgba(232,119,34,0.09) | fundo |
| 1406 | .destino-ponto-negativo | color | `#7a3c0d` | #7a3c0d | texto |
| 1415 | .acima-orcamento-section | border-top | `2px dashed #e0e0e0` | #e0e0e0 | borda |
| 1419 | .acima-orcamento-aviso | color | `#666` | #666666 | texto · erro/aviso |
| 1423 | .destino-card-acima | border | `1px dashed #e87722` | #e87722 | borda · card |
| 1430 | .acima-diferenca | color | `#b3541e` | #b3541e | texto |
| 1431 | .acima-diferenca | background | `rgba(232, 119, 34, 0.12)` | rgba(232,119,34,0.12) | fundo |
| 1440 | .erro-busca | background | `#fff4ec` | #fff4ec | fundo · erro/aviso |
| 1441 | .erro-busca | border | `1.5px solid #e87722` | #e87722 | borda · erro/aviso |
| 1448 | .erro-busca-titulo | color | `#7a3c0d` | #7a3c0d | texto · erro/aviso, título |
| 1453 | .erro-busca-msg | color | `#5a3a22` | #5a3a22 | texto · erro/aviso |
| 1459 | .erro-busca-dica | color | `#7a6a5c` | #7a6a5c | texto · erro/aviso, dica/info |
| 1467 | .aviso-escopo | background | `#fff9ec` | #fff9ec | fundo · erro/aviso |
| 1468 | .aviso-escopo | border | `1.5px solid #e0a63c` | #e0a63c | borda · erro/aviso |
| 1475 | .aviso-escopo-titulo | color | `#6b4a10` | #6b4a10 | texto · erro/aviso, título |
| 1480 | .aviso-escopo-msg | color | `#5a4526` | #5a4526 | texto · erro/aviso |
| 1486 | .aviso-escopo-dica | color | `#7a6a5c` | #7a6a5c | texto · erro/aviso, dica/info |
| 1505 | .btn-ajustar-escopo | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão |
| 1506 | .btn-ajustar-escopo | border | `1.5px solid var(--orange-primary)` | --orange-primary=#e87722 | borda · botão |
| 1507 | .btn-ajustar-escopo | color | `var(--white)` | --white=#ffffff | texto · botão |
| 1511 | .btn-buscar-assim | border | `1.5px solid #c9a86a` | #c9a86a | borda · botão |
| 1512 | .btn-buscar-assim | color | `#6b4a10` | #6b4a10 | texto · botão |
| 1525 | .criterio-sem-destino | color | `#8A5A12` | #8a5a12 | texto |
| 1535 | .destino-epoca-verificada | border-left | `3px solid #4CAF50` | #4caf50 | borda |
| 1541 | .destino-epoca-conflito, .destino-epoca-nao-verificada | border-left | `3px solid #9ca3af` | #9ca3af | borda |
| 1547 | .epoca-alerta | background | `#fef3c7` | #fef3c7 | fundo · erro/aviso |
| 1548 | .epoca-alerta | border | `1px solid #fcd34d` | #fcd34d | borda · erro/aviso |
| 1549 | .epoca-alerta | color | `#92400e` | #92400e | texto · erro/aviso |
| 1561 | .destino-epoca .source-attribution | color | `#E87722` | #e87722 | texto |
| 1582 | .top-destino .destino-epoca, .surpresa-card .destino-epoca, .top-destino .destino-ponto-ne | background | `rgba(255, 255, 255, 0.16)` | rgba(255,255,255,0.16) | fundo · card |
| 1583 | .top-destino .destino-epoca, .surpresa-card .destino-epoca, .top-destino .destino-ponto-ne | color | `var(--white)` | --white=#ffffff | texto · card |
| 1588 | .top-destino .destino-epoca-verificada, .surpresa-card .destino-epoca-verificada | border-left-color | `#A5F3B0` | #a5f3b0 | borda · card |
| 1595 | .top-destino .destino-epoca-conflito, .surpresa-card .destino-epoca-conflito, .top-destino | border-left-color | `rgba(255, 255, 255, 0.55)` | rgba(255,255,255,0.55) | borda · card |
| 1600 | .top-destino .destino-epoca .source-attribution, .surpresa-card .destino-epoca .source-att | color | `var(--white)` | --white=#ffffff | texto · card |
| 1624 | .destino-card .airport-disclosure | color | `#6b7280` | #6b7280 | texto · card |
| 1628 | .destino-card .airport-disclosure .ad-trecho | color | `#4b5563` | #4b5563 | texto · card |
| 1633 | .destino-card .airport-disclosure .ad-compartilhado, .destino-card .airport-disclosure .ad | color | `#7a3c0d` | #7a3c0d | texto · card, compartilhar |
| 1638 | .top-destino .airport-disclosure, .surpresa-card .airport-disclosure | color | `rgba(255, 255, 255, 0.9)` | rgba(255,255,255,0.9) | texto · card |
| 1657 | .destino-imagem-wrapper | background | `#E4E4E4` | #e4e4e4 | fundo |
| 1665 | .destino-imagem-top, .destino-imagem-surpresa | box-shadow | `0 4px 12px rgba(0, 0, 0, 0.18)` | rgba(0,0,0,0.18) | sombra |
| 1680 | .destino-imagem-fallback | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo |
| 1701 | .destino-imagem-legenda | color | `#FFF` | #ffffff | texto |
| 1702 | .destino-imagem-legenda | background | `rgba(0, 0, 0, 0.55)` | rgba(0,0,0,0.55) | fundo |
| 1725 | .destino-card .destino-mapa | color | `#666` | #666666 | texto · card |
| 1740 | .destino-outro-pais | background | `rgba(255, 255, 255, 0.16)` | rgba(255,255,255,0.16) | fundo |
| 1744 | .destino-card .destino-outro-pais | background | `#FFF7E6` | #fff7e6 | fundo · card |
| 1745 | .destino-card .destino-outro-pais | border | `1px solid #F2DCA8` | #f2dca8 | borda · card |
| 1746 | .destino-card .destino-outro-pais | color | `#7A5A12` | #7a5a12 | texto · card |
| 1759 | .destino-economia | background | `rgba(255, 255, 255, 0.16)` | rgba(255,255,255,0.16) | fundo |
| 1768 | .destino-card .destino-economia | background | `#EDF9F0` | #edf9f0 | fundo · card |
| 1769 | .destino-card .destino-economia | border | `1px solid #C6EBD1` | #c6ebd1 | borda · card |
| 1770 | .destino-card .destino-economia | color | `#1B6B3A` | #1b6b3a | texto · card |
| 1781 | .destino-card .destino-cia | color | `#666` | #666666 | texto · card |
| 1791 | .moeda-resumo | color | `#21272A` | #21272a | texto |
| 1800 | .link-trocar-moeda | color | `#21272A` | #21272a | texto · link |
| 1802 | .link-trocar-moeda | text-decoration-color | `#E87722` | #e87722 | text-decoration-color · link |
| 1808 | .link-trocar-moeda:focus-visible | outline | `2px solid #00A3E0` | #00a3e0 | contorno/foco · link, foco |

## `public/assets/js/descobrir-destinos.js` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 368 | (style inline / JS) | color | `results.innerHTML = '<div style="padding: 12px; color: #666;">Nenhuma cidade encontrada</div>';` | #666666 | texto |

## `public/todos-destinos.html` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 8 |  | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |

## `public/assets/css/todos-destinos.css` (239 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 8 | :root | --orange-primary | `#E87722` | #e87722 | variável |
| 9 | :root | --blue-secondary | `#00A3E0` | #00a3e0 | variável |
| 10 | :root | --green-success | `#4CAF50` | #4caf50 | variável |
| 11 | :root | --red-alert | `#F44336` | #f44336 | variável |
| 12 | :root | --gray-dark | `#21272A` | #21272a | variável |
| 13 | :root | --gray-medium | `#666` | #666666 | variável |
| 14 | :root | --gray-light | `#F5F5F5` | #f5f5f5 | variável |
| 15 | :root | --white | `#FFFFFF` | #ffffff | variável |
| 18 | :root | --shadow | `0 2px 8px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra |
| 19 | :root | --shadow-hover | `0 4px 16px rgba(0, 0, 0, 0.15)` | rgba(0,0,0,0.15) | sombra |
| 27 | body | background-color | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo |
| 28 | body | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 40 | .header | background | `var(--white)` | --white=#ffffff | fundo · header/topo |
| 42 | .tagline | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip |
| 52 | .intro-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 54 | .intro-card h1 | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título, card |
| 55 | .intro-card p | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · card |
| 60 | .busca-form | background | `var(--white)` | --white=#ffffff | fundo |
| 62 | .form-group label | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 63 | .hint | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · dica/info |
| 69 | #origem | border | `2px solid #E0E0E0` | #e0e0e0 | borda |
| 70 | #origem:focus | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · foco |
| 71 | .autocomplete-results | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 71 | .autocomplete-results | border | `2px solid var(--orange-primary)` | --orange-primary=#e87722 | borda · formulário |
| 73 | .autocomplete-item:hover | background-color | `#FFF8F3` | #fff8f3 | fundo · formulário, hover |
| 74 | .item-code | background-color | `var(--orange-primary)` | --orange-primary=#e87722 | fundo |
| 74 | .item-code | color | `var(--white)` | --white=#ffffff | texto |
| 76 | .item-name | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 77 | .item-country | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 84 | #datas-ida-flex, #datas-volta-flex | border | `2px solid #E0E0E0` | #e0e0e0 | borda |
| 85 | #datas-ida-flex, #datas-volta-flex | background | `var(--white)` | --white=#ffffff | fundo |
| 88 | #datas-ida-flex:focus, #datas-volta-flex:focus | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · foco |
| 92 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | background | `var(--orange-primary) !important` | --orange-primary=#e87722 | fundo · selecionado, formulário |
| 92 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | border-color | `var(--orange-primary) !important` | --orange-primary=#e87722 | borda · selecionado, formulário |
| 92 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | color | `var(--white) !important` | --white=#ffffff | texto · selecionado, formulário |
| 93 | .flatpickr-day.inRange | background | `rgba(232, 119, 34, 0.1) !important` | rgba(232,119,34,0.1) | fundo · formulário |
| 93 | .flatpickr-day.inRange | border-color | `rgba(232, 119, 34, 0.1) !important` | rgba(232,119,34,0.1) | borda · formulário |
| 101 | .btn-option | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 101 | .btn-option | border | `2px solid #E0E0E0` | #e0e0e0 | borda · botão |
| 102 | .btn-option .text | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão |
| 103 | .btn-option:hover | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · botão, hover |
| 103 | .btn-option:hover | background-color | `#FFF8F3` | #fff8f3 | fundo · botão, hover |
| 104 | .btn-option.active | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · botão, selecionado |
| 104 | .btn-option.active | background-color | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão, selecionado |
| 105 | .btn-option.active .text | color | `var(--white)` | --white=#ffffff | texto · botão, selecionado |
| 115 | .badge-info | background | `rgba(232,119,34,.12)` | rgba(232,119,34,.12) | fundo · selo/chip, dica/info |
| 115 | .badge-info | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip, dica/info |
| 117 | .date-chip | background | `linear-gradient(135deg, #FFF8F3, #FFF3E0)` | #fff8f3, #fff3e0 | fundo · selo/chip |
| 117 | .date-chip | border | `1px solid var(--orange-primary)` | --orange-primary=#e87722 | borda · selo/chip |
| 117 | .date-chip | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 119 | .date-chip .remove-date | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip |
| 121 | .combinacoes-info | background | `linear-gradient(135deg, #E3F2FD, #F0F8FF)` | #e3f2fd, #f0f8ff | fundo · dica/info |
| 121 | .combinacoes-info | border | `1px solid var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · dica/info |
| 121 | .combinacoes-info | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · dica/info |
| 130 | .currency-symbol | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 131 | #orcamento | border | `2px solid #E0E0E0` | #e0e0e0 | borda |
| 132 | #orcamento:focus | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · foco |
| 137 | .btn-submit | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão |
| 137 | .btn-submit | color | `var(--white)` | --white=#ffffff | texto · botão |
| 138 | .btn-submit:hover | background | `#D66A1A` | #d66a1a | fundo · botão, hover |
| 140 | .btn-submit:disabled | background | `#CCC` | #cccccc | fundo · botão |
| 145 | .loading-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 148 | .loading-card h2 | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · título, card |
| 149 | .progress-bar | background | `#E0E0E0` | #e0e0e0 | fundo |
| 150 | .progress-fill | background | `linear-gradient(90deg, var(--orange-primary), var(--blue-secondary))` | --orange-primary=#e87722, --blue-secondary=#00a3e0 | fundo |
| 151 | #loading-message | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 152 | .loading-sub | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto |
| 157 | .btn-voltar-topo | background | `var(--white)` | --white=#ffffff | fundo · botão, header/topo |
| 157 | .btn-voltar-topo | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · botão, header/topo |
| 157 | .btn-voltar-topo | border | `2px solid var(--orange-primary)` | --orange-primary=#e87722 | borda · botão, header/topo |
| 158 | .btn-voltar-topo:hover | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão, header/topo, hover |
| 158 | .btn-voltar-topo:hover | color | `var(--white)` | --white=#ffffff | texto · botão, header/topo, hover |
| 165 | .resultados-header | background | `var(--white)` | --white=#ffffff | fundo · header/topo |
| 166 | .resultados-header h1 | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · header/topo, título |
| 167 | .resultados-stats | border-top | `2px solid var(--gray-light)` | --gray-light=#f5f5f5 | borda |
| 169 | .stat-label | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 170 | .stat-value | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 171 | .stat-value.green | color | `var(--green-success)` | --green-success=#4caf50 | texto |
| 172 | .stat-value.orange | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto |
| 173 | .stat-value.blue | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto |
| 176 | .tripinha-message | background | `linear-gradient(135deg, #FFF8F3, #FFF3E0)` | #fff8f3, #fff3e0 | fundo · Tripinha |
| 176 | .tripinha-message | border-left | `4px solid var(--orange-primary)` | --orange-primary=#e87722 | borda · Tripinha |
| 179 | .tripinha-message-content h3 | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · Tripinha, título |
| 180 | .tripinha-message-content p | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · Tripinha |
| 187 | .btn-toggle-filtros | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 187 | .btn-toggle-filtros | border | `2px solid #E0E0E0` | #e0e0e0 | borda · botão |
| 188 | .btn-toggle-filtros | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão |
| 191 | .btn-toggle-filtros:hover | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · botão, hover |
| 191 | .btn-toggle-filtros:hover | background | `#FFF8F3` | #fff8f3 | fundo · botão, hover |
| 196 | .filtro-count | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo |
| 196 | .filtro-count | color | `var(--white)` | --white=#ffffff | texto |
| 204 | .filtros-painel | background | `var(--white)` | --white=#ffffff | fundo |
| 227 | @media (max-width: 768px) » .filtros-header-mobile | border-bottom | `1px solid #E0E0E0` | #e0e0e0 | borda · header/topo |
| 228 | @media (max-width: 768px) » .filtros-header-mobile | background | `var(--white)` | --white=#ffffff | fundo · header/topo |
| 231 | @media (max-width: 768px) » .btn-fechar-filtros | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão |
| 234 | @media (max-width: 768px) » .filtro-aplicar-mobile | background | `var(--white)` | --white=#ffffff | fundo |
| 235 | @media (max-width: 768px) » .filtro-aplicar-mobile | border-top | `1px solid #E0E0E0` | #e0e0e0 | borda |
| 238 | @media (max-width: 768px) » .btn-aplicar-filtros | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão |
| 238 | @media (max-width: 768px) » .btn-aplicar-filtros | color | `var(--white)` | --white=#ffffff | texto · botão |
| 253 | .filtros-overlay | background | `rgba(0,0,0,.5)` | rgba(0,0,0,.5) | fundo |
| 263 | .filtro-grupo | border-bottom | `1px solid #F0F0F0` | #f0f0f0 | borda |
| 269 | .filtro-titulo | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 281 | .chip | border | `2px solid #E0E0E0` | #e0e0e0 | borda · selo/chip |
| 281 | .chip | background | `var(--white)` | --white=#ffffff | fundo · selo/chip |
| 283 | .chip | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 286 | .chip:hover | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · selo/chip, hover |
| 286 | .chip:hover | background | `#FFF8F3` | #fff8f3 | fundo · selo/chip, hover |
| 287 | .chip.active | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · selecionado, selo/chip |
| 287 | .chip.active | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · selecionado, selo/chip |
| 287 | .chip.active | color | `var(--white)` | --white=#ffffff | texto · selecionado, selo/chip |
| 296 | .range-field label | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip, formulário |
| 298 | .range-field input | border | `2px solid #E0E0E0` | #e0e0e0 | borda · formulário |
| 302 | .range-field input:focus | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · formulário, foco |
| 303 | .range-separator | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 304 | .range-hint | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · dica/info |
| 311 | .btn-limpar-filtros | border | `2px solid #E0E0E0` | #e0e0e0 | borda · botão |
| 313 | .btn-limpar-filtros | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · botão |
| 315 | .btn-limpar-filtros:hover | border-color | `var(--red-alert)` | --red-alert=#f44336 | borda · botão, hover |
| 315 | .btn-limpar-filtros:hover | color | `var(--red-alert)` | --red-alert=#f44336 | texto · botão, hover |
| 322 | .resultados-count | background | `var(--white)` | --white=#ffffff | fundo |
| 324 | .resultados-count | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 327 | .btn-limpar-inline | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · botão |
| 330 | .btn-limpar-inline:hover | color | `#D66A1A` | #d66a1a | texto · botão, hover |
| 338 | .destino-item | background | `var(--white)` | --white=#ffffff | fundo |
| 342 | .destino-item.dentro-orcamento | border-left-color | `var(--green-success)` | --green-success=#4caf50 | borda |
| 343 | .destino-item.fora-orcamento | border-left-color | `#E0E0E0` | #e0e0e0 | borda |
| 352 | .status-badge.dentro | background | `rgba(76, 175, 80, .1)` | rgba(76,175,80,.1) | fundo · selo/chip |
| 352 | .status-badge.dentro | color | `var(--green-success)` | --green-success=#4caf50 | texto · selo/chip |
| 353 | .status-badge.fora | background | `rgba(0,0,0,.05)` | rgba(0,0,0,.05) | fundo · selo/chip |
| 353 | .status-badge.fora | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 359 | .tipo-badge.nacional | background | `rgba(0, 163, 224, .1)` | rgba(0,163,224,.1) | fundo · selo/chip, dica/info |
| 359 | .tipo-badge.nacional | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · selo/chip, dica/info |
| 360 | .tipo-badge.internacional | background | `rgba(232, 119, 34, .1)` | rgba(232,119,34,.1) | fundo · selo/chip, dica/info |
| 360 | .tipo-badge.internacional | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip, dica/info |
| 365 | .destino-nome | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 366 | .destino-pais | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 368 | .destino-preco | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · preço |
| 369 | .destino-item.dentro-orcamento .destino-preco | color | `var(--green-success)` | --green-success=#4caf50 | texto · preço |
| 370 | .destino-preco-label | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip, preço |
| 374 | .best-dates-badge | background | `linear-gradient(135deg, #E3F2FD, #F0F8FF)` | #e3f2fd, #f0f8ff | fundo · selo/chip |
| 374 | .best-dates-badge | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · selo/chip |
| 382 | .destino-detalhes | border-top | `1px solid var(--gray-light)` | --gray-light=#f5f5f5 | borda |
| 382 | .destino-detalhes | border-bottom | `1px solid var(--gray-light)` | --gray-light=#f5f5f5 | borda |
| 384 | .detalhe-item | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 389 | .custo-estimado-mini | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 390 | .custo-estimado-mini strong | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto |
| 394 | .btn-google-flights | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · botão |
| 394 | .btn-google-flights | color | `var(--white)` | --white=#ffffff | texto · botão |
| 398 | .btn-google-flights:hover | background | `#0091CC` | #0091cc | fundo · botão, hover |
| 398 | .btn-google-flights:hover | box-shadow | `0 4px 12px rgba(0,163,224,.3)` | rgba(0,163,224,.3) | sombra · botão, hover |
| 403 | .sem-resultados-filtro | background | `var(--white)` | --white=#ffffff | fundo |
| 406 | .sem-resultados-filtro p | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 408 | .btn-limpar-filtros-mini | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão |
| 409 | .btn-limpar-filtros-mini | color | `var(--white)` | --white=#ffffff | texto · botão |
| 412 | .btn-limpar-filtros-mini:hover | background | `#D66A1A` | #d66a1a | fundo · botão, hover |
| 415 | .sem-resultados | background | `var(--white)` | --white=#ffffff | fundo |
| 417 | .sem-resultados h2 | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 418 | .sem-resultados p | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 419 | .btn-tentar-novamente | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão |
| 419 | .btn-tentar-novamente | color | `var(--white)` | --white=#ffffff | texto · botão |
| 420 | .btn-tentar-novamente:hover | background | `#D66A1A` | #d66a1a | fundo · botão, hover |
| 425 | .footer | background | `var(--white)` | --white=#ffffff | fundo · rodapé |
| 425 | .footer | border-top | `1px solid #E0E0E0` | #e0e0e0 | borda · rodapé |
| 426 | .footer p | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · rodapé |
| 449 | .hero-section | background | `linear-gradient(135deg, var(--orange-primary) 0%, #F59E42 100%)` | #f59e42, --orange-primary=#e87722 | fundo · header/topo |
| 463 | .hero-section::before | background | `rgba(255, 255, 255, 0.08)` | rgba(255,255,255,0.08) | fundo · header/topo |
| 476 | .hero-avatar | filter | `drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))` | rgba(0,0,0,0.2) | filter · header/topo |
| 483 | .hero-section h1 | color | `var(--white)` | --white=#ffffff | texto · header/topo, título |
| 489 | .hero-section p | color | `rgba(255, 255, 255, 0.9)` | rgba(255,255,255,0.9) | texto · header/topo |
| 507 | .autocomplete-city-group | background | `#FFF8F0` | #fff8f0 | fundo · formulário |
| 508 | .autocomplete-city-group | border-left | `3px solid #E87722` | #e87722 | borda · formulário |
| 542 | @media (max-width: 768px) » .filtros-painel | background | `#fff` | #ffffff | fundo |
| 550 | @media (max-width: 768px) » .filtros-painel | box-shadow | `-4px 0 20px rgba(0,0,0,0.15)` | rgba(0,0,0,0.15) | sombra |
| 567 | @media (max-width: 768px) » .filtros-header-mobile | border-bottom | `1px solid #E0E0E0` | #e0e0e0 | borda · header/topo |
| 569 | @media (max-width: 768px) » .filtros-header-mobile | background | `#fff` | #ffffff | fundo · header/topo |
| 579 | @media (max-width: 768px) » .filtros-header-mobile h3 | color | `#21272A` | #21272a | texto · header/topo, título |
| 586 | @media (max-width: 768px) » .btn-fechar-filtros | background | `#F5F5F5` | #f5f5f5 | fundo · botão |
| 593 | @media (max-width: 768px) » .btn-fechar-filtros | color | `#666` | #666666 | texto · botão |
| 614 | @media (max-width: 768px) » .filtro-aplicar-mobile | background | `#fff` | #ffffff | fundo |
| 615 | @media (max-width: 768px) » .filtro-aplicar-mobile | border-top | `1px solid #E0E0E0` | #e0e0e0 | borda |
| 623 | @media (max-width: 768px) » .btn-aplicar-filtros | background | `#E87722` | #e87722 | fundo · botão |
| 624 | @media (max-width: 768px) » .btn-aplicar-filtros | color | `#fff` | #ffffff | texto · botão |
| 640 | @media (max-width: 768px) » .filtros-overlay | background | `rgba(0,0,0,0.5)` | rgba(0,0,0,0.5) | fundo |
| 668 | @media (min-width: 769px) » .filtros-scroll-area | scrollbar-color | `#E87722 #F5F5F5` | #e87722, #f5f5f5 | scrollbar-color |
| 675 | @media (min-width: 769px) » .filtros-scroll-area::-webkit-scrollbar-track | background | `#F5F5F5` | #f5f5f5 | fundo |
| 679 | @media (min-width: 769px) » .filtros-scroll-area::-webkit-scrollbar-thumb | background | `#E87722` | #e87722 | fundo |
| 692 | @media (min-width: 769px) » .filtros-painel.aberto | border | `1px solid #E0E0E0` | #e0e0e0 | borda |
| 721 | .destino-rota | border-top | `1px dashed #E0E0E0` | #e0e0e0 | borda |
| 722 | .destino-rota | border-bottom | `1px dashed #E0E0E0` | #e0e0e0 | borda |
| 731 | .rota-aeroportos | color | `#555` | #555555 | texto |
| 741 | .rota-item strong | color | `#21272A` | #21272a | texto |
| 748 | .rota-seta | color | `#00A3E0` | #00a3e0 | texto |
| 754 | .rota-ida strong | color | `#E87722` | #e87722 | texto |
| 758 | .rota-volta strong | color | `#00A3E0` | #00a3e0 | texto |
| 766 | .custo-hotel-info | background | `#F8FDF8` | #f8fdf8 | fundo · dica/info |
| 767 | .custo-hotel-info | border | `1px solid #D4EDDA` | #d4edda | borda · dica/info |
| 774 | .custo-hotel-info.sem-hotel | background | `#FFF9F0` | #fff9f0 | fundo · dica/info |
| 775 | .custo-hotel-info.sem-hotel | border-color | `#FFE0B2` | #ffe0b2 | borda · dica/info |
| 780 | .custo-hotel-total | color | `#21272A` | #21272a | texto |
| 785 | .custo-hotel-total strong | color | `#2E7D32` | #2e7d32 | texto |
| 791 | .custo-hotel-detalhe | color | `#777` | #777777 | texto |
| 798 | .custo-hotel-indisponivel | color | `#A67C52` | #a67c52 | texto |
| 814 | .destino-pais | color | `#777` | #777777 | texto |
| 825 | .filtro-grupo | border-bottom | `1px solid #F0F0F0` | #f0f0f0 | borda |
| 835 | .filtro-titulo | color | `#21272A` | #21272a | texto · título |
| 847 | .chip | border | `1.5px solid #E0E0E0` | #e0e0e0 | borda · selo/chip |
| 849 | .chip | background | `#fff` | #ffffff | fundo · selo/chip |
| 854 | .chip | color | `#555` | #555555 | texto · selo/chip |
| 859 | .chip:hover | border-color | `#E87722` | #e87722 | borda · selo/chip, hover |
| 860 | .chip:hover | color | `#E87722` | #e87722 | texto · selo/chip, hover |
| 864 | .chip.active | background | `#E87722` | #e87722 | fundo · selecionado, selo/chip |
| 865 | .chip.active | color | `#fff` | #ffffff | texto · selecionado, selo/chip |
| 866 | .chip.active | border-color | `#E87722` | #e87722 | borda · selecionado, selo/chip |
| 896 | .range-field label | color | `#999` | #999999 | texto · selo/chip, formulário |
| 903 | .range-field input | border | `1.5px solid #E0E0E0` | #e0e0e0 | borda · formulário |
| 911 | .range-field input:focus | border-color | `#E87722` | #e87722 | borda · formulário, foco |
| 916 | .range-separator | color | `#ccc` | #cccccc | texto |
| 923 | .range-hint | color | `#999` | #999999 | texto · dica/info |
| 939 | .btn-limpar-filtros | border | `1.5px solid #E0E0E0` | #e0e0e0 | borda · botão |
| 944 | .btn-limpar-filtros | color | `#777` | #777777 | texto · botão |
| 950 | .btn-limpar-filtros:hover | border-color | `#E87722` | #e87722 | borda · botão, hover |
| 951 | .btn-limpar-filtros:hover | color | `#E87722` | #e87722 | texto · botão, hover |
| 965 | .btn-toggle-filtros | background | `#fff` | #ffffff | fundo · botão |
| 966 | .btn-toggle-filtros | border | `1.5px solid #E0E0E0` | #e0e0e0 | borda · botão |
| 970 | .btn-toggle-filtros | color | `#21272A` | #21272a | texto · botão |
| 978 | .btn-toggle-filtros:hover | border-color | `#E87722` | #e87722 | borda · botão, hover |
| 979 | .btn-toggle-filtros:hover | color | `#E87722` | #e87722 | texto · botão, hover |
| 983 | .filtro-count | background | `#E87722` | #e87722 | fundo |
| 984 | .filtro-count | color | `#fff` | #ffffff | texto |
| 1001 | .contagem-explicacao | color | `#666` | #666666 | texto · selo/chip |
| 1009 | .destino-via-aeroporto | color | `#7a3c0d` | #7a3c0d | texto |
| 1010 | .destino-via-aeroporto | background | `rgba(232, 119, 34, 0.09)` | rgba(232,119,34,0.09) | fundo |
| 1027 | .btn-carregar-mais | color | `#E87722` | #e87722 | texto · botão |
| 1028 | .btn-carregar-mais | background | `#fff` | #ffffff | fundo · botão |
| 1029 | .btn-carregar-mais | border | `2px solid #E87722` | #e87722 | borda · botão |
| 1037 | .btn-carregar-mais:hover | background | `#FFF4EC` | #fff4ec | fundo · botão, hover |
| 1040 | .btn-carregar-mais:focus-visible | outline | `3px solid #E87722` | #e87722 | contorno/foco · botão, foco |
| 1054 | .carregar-mais-fim, .cobertura-aviso | color | `#6b7280` | #6b7280 | texto · erro/aviso |
| 1064 | .resultados-subtitulo | color | `#6b7280` | #6b7280 | texto · título |

## `public/assets/js/todos-destinos.js` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 95 | (style inline / JS) | color | `if (!cidades.length) { results.innerHTML = '<div style="padding:12px;color:#666;">Nenhuma cidade encontrada</div>'; resu` | #666666 | texto |

## `public/comparar-voos.html` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 10 |  | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |

## `public/assets/css/comparar-voos.css` (274 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 10 | :root | --orange | `#E87722` | #e87722 | variável |
| 11 | :root | --orange-dark | `#D66A1A` | #d66a1a | variável |
| 12 | :root | --orange-light | `#FFF3E8` | #fff3e8 | variável |
| 13 | :root | --blue | `#00A3E0` | #00a3e0 | variável |
| 14 | :root | --blue-dark | `#0091CC` | #0091cc | variável |
| 15 | :root | --blue-light | `#E6F7FF` | #e6f7ff | variável |
| 16 | :root | --green | `#2ECC71` | #2ecc71 | variável |
| 17 | :root | --green-dark | `#27AE60` | #27ae60 | variável |
| 18 | :root | --green-light | `#E8F8F0` | #e8f8f0 | variável |
| 19 | :root | --red | `#E74C3C` | #e74c3c | variável |
| 20 | :root | --red-light | `#FDEDEC` | #fdedec | variável |
| 21 | :root | --yellow | `#F39C12` | #f39c12 | variável |
| 22 | :root | --yellow-light | `#FEF9E7` | #fef9e7 | variável |
| 23 | :root | --gray-dark | `#21272A` | #21272a | variável |
| 24 | :root | --gray-medium | `#666` | #666666 | variável |
| 25 | :root | --gray-light | `#F5F7FA` | #f5f7fa | variável |
| 26 | :root | --gray-border | `#E0E4E8` | #e0e4e8 | variável |
| 27 | :root | --white | `#FFFFFF` | #ffffff | variável |
| 31 | :root | --shadow | `0 2px 12px rgba(0,0,0,0.08)` | rgba(0,0,0,0.08) | sombra |
| 32 | :root | --shadow-lg | `0 8px 32px rgba(0,0,0,0.12)` | rgba(0,0,0,0.12) | sombra |
| 33 | :root | --shadow-hover | `0 6px 24px rgba(0,0,0,0.15)` | rgba(0,0,0,0.15) | sombra |
| 41 | body | background-color | `var(--gray-light)` | --gray-light=#f5f7fa | fundo |
| 42 | body | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 59 | .header | background | `var(--white)` | --white=#ffffff | fundo · header/topo |
| 77 | .tagline | color | `var(--orange)` | --orange=#e87722 | texto · selo/chip |
| 82 | .hero-section | background | `linear-gradient(135deg, var(--orange) 0%, #F59E42 100%)` | #f59e42, --orange=#e87722 | fundo · header/topo |
| 93 | .hero-section::before | background | `rgba(255,255,255,0.08)` | rgba(255,255,255,0.08) | fundo · header/topo |
| 100 | .hero-avatar | filter | `drop-shadow(0 4px 8px rgba(0,0,0,0.2))` | rgba(0,0,0,0.2) | filter · header/topo |
| 106 | .hero-section h1 | color | `var(--white)` | --white=#ffffff | texto · header/topo, título |
| 112 | .hero-section p | color | `rgba(255,255,255,0.9)` | rgba(255,255,255,0.9) | texto · header/topo |
| 129 | .form-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 145 | .form-group label | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 150 | .badge-limit | background | `rgba(232,119,34,.12)` | rgba(232,119,34,.12) | fundo · selo/chip |
| 151 | .badge-limit | color | `var(--orange)` | --orange=#e87722 | texto · selo/chip |
| 166 | .form-input | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · formulário |
| 171 | .form-input | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 172 | .form-input | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · formulário |
| 176 | .form-input:focus | border-color | `var(--orange)` | --orange=#e87722 | borda · formulário, foco |
| 177 | .form-input:focus | box-shadow | `0 0 0 3px rgba(232,119,34,0.15)` | rgba(232,119,34,0.15) | sombra · formulário, foco |
| 179 | .form-input::placeholder | color | `#aaa` | #aaaaaa | texto · formulário |
| 184 | .autocomplete-results | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 185 | .autocomplete-results | border | `2px solid var(--orange)` | --orange=#e87722 | borda · formulário |
| 201 | .autocomplete-item | border-bottom | `1px solid var(--gray-light)` | --gray-light=#f5f7fa | borda · formulário |
| 204 | .autocomplete-item:hover | background-color | `var(--orange-light)` | --orange-light=#fff3e8 | fundo · formulário, hover |
| 207 | .autocomplete-city-group | background | `#FFF8F0` | #fff8f0 | fundo · formulário |
| 208 | .autocomplete-city-group | border-left | `3px solid #E87722` | #e87722 | borda · formulário |
| 211 | .autocomplete-city-group:hover | background | `#FFF0E0` | #fff0e0 | fundo · formulário, hover |
| 214 | .item-code | background-color | `var(--orange)` | --orange=#e87722 | fundo |
| 215 | .item-code | color | `var(--white)` | --white=#ffffff | texto |
| 228 | .item-name | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 231 | .item-country | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 240 | .date-chip | background | `var(--orange-light)` | --orange-light=#fff3e8 | fundo · selo/chip |
| 241 | .date-chip | border | `1px solid var(--orange)` | --orange=#e87722 | borda · selo/chip |
| 242 | .date-chip | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 250 | .date-chip .remove-chip | color | `var(--orange)` | --orange=#e87722 | texto · selo/chip |
| 261 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | background | `var(--orange) !important` | --orange=#e87722 | fundo · selecionado, formulário |
| 262 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | border-color | `var(--orange) !important` | --orange=#e87722 | borda · selecionado, formulário |
| 263 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | color | `var(--white) !important` | --white=#ffffff | texto · selecionado, formulário |
| 269 | .combo-info | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · dica/info |
| 270 | .combo-info | border | `1px solid var(--blue)` | --blue=#00a3e0 | borda · dica/info |
| 274 | .combo-info | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · dica/info |
| 284 | .pax-selector | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · formulário |
| 293 | .pax-row | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo |
| 297 | .pax-row + .pax-row | border-top | `1px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 298 | .pax-row + .pax-row | background | `var(--white)` | --white=#ffffff | fundo |
| 300 | .pax-row:first-child | background | `rgba(232,119,34,.05)` | rgba(232,119,34,.05) | fundo |
| 306 | .pax-label | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 312 | .pax-desc | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 315 | .pax-desc.free-tag | color | `var(--green-dark)` | --green-dark=#27ae60 | texto · selo/chip |
| 320 | .pax-stepper | border | `1.5px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 323 | .pax-stepper | background | `var(--white)` | --white=#ffffff | fundo |
| 332 | .pax-btn | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão |
| 338 | .pax-btn:hover:not(:disabled) | background | `var(--orange-light)` | --orange-light=#fff3e8 | fundo · botão, hover |
| 338 | .pax-btn:hover:not(:disabled) | color | `var(--orange)` | --orange=#e87722 | texto · botão, hover |
| 339 | .pax-btn:active:not(:disabled) | background | `var(--orange)` | --orange=#e87722 | fundo · botão, selecionado |
| 339 | .pax-btn:active:not(:disabled) | color | `var(--white)` | --white=#ffffff | texto · botão, selecionado |
| 346 | .pax-count | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 347 | .pax-count | border-left | `1.5px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 348 | .pax-count | border-right | `1.5px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 353 | .pax-count.has-value | color | `var(--orange)` | --orange=#e87722 | texto |
| 355 | .pax-total-hint | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · dica/info |
| 359 | .pax-total-hint strong | color | `var(--orange)` | --orange=#e87722 | texto · dica/info |
| 371 | .currency-chip | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · selo/chip |
| 373 | .currency-chip | background | `var(--white)` | --white=#ffffff | fundo · selo/chip |
| 379 | .currency-chip | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 383 | .currency-chip:hover | border-color | `var(--blue)` | --blue=#00a3e0 | borda · selo/chip, hover |
| 383 | .currency-chip:hover | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · selo/chip, hover |
| 385 | .currency-chip.active | border-color | `var(--blue)` | --blue=#00a3e0 | borda · selecionado, selo/chip |
| 386 | .currency-chip.active | background | `var(--blue)` | --blue=#00a3e0 | fundo · selecionado, selo/chip |
| 387 | .currency-chip.active | color | `var(--white)` | --white=#ffffff | texto · selecionado, selo/chip |
| 394 | .btn-submit | background | `var(--orange)` | --orange=#e87722 | fundo · botão |
| 395 | .btn-submit | color | `var(--white)` | --white=#ffffff | texto · botão |
| 402 | .btn-submit | box-shadow | `0 4px 16px rgba(232,119,34,0.35)` | rgba(232,119,34,0.35) | sombra · botão |
| 407 | .btn-submit:hover | background | `var(--orange-dark)` | --orange-dark=#d66a1a | fundo · botão, hover |
| 407 | .btn-submit:hover | box-shadow | `0 6px 24px rgba(232,119,34,0.45)` | rgba(232,119,34,0.45) | sombra · botão, hover |
| 414 | .loading-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 431 | .loading-card h2 | color | `var(--orange)` | --orange=#e87722 | texto · título, card |
| 437 | .progress-track | background | `var(--gray-border)` | --gray-border=#e0e4e8 | fundo |
| 442 | .progress-bar | background | `linear-gradient(90deg, var(--orange), var(--blue))` | --orange=#e87722, --blue=#00a3e0 | fundo |
| 445 | .loading-msg | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 446 | .loading-sub | color | `var(--blue)` | --blue=#00a3e0 | texto |
| 454 | .btn-back | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 454 | .btn-back | color | `var(--orange)` | --orange=#e87722 | texto · botão |
| 455 | .btn-back | border | `2px solid var(--orange)` | --orange=#e87722 | borda · botão |
| 463 | .btn-back:hover | background | `var(--orange)` | --orange=#e87722 | fundo · botão, hover |
| 463 | .btn-back:hover | color | `var(--white)` | --white=#ffffff | texto · botão, hover |
| 467 | .trip-summary | background | `var(--white)` | --white=#ffffff | fundo |
| 481 | .trip-code | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 484 | .trip-name | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 488 | .trip-arrow | color | `var(--orange)` | --orange=#e87722 | texto |
| 491 | .meta-chip | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 492 | .meta-chip | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo · selo/chip |
| 502 | .matrix-section | background | `var(--white)` | --white=#ffffff | fundo |
| 515 | .matrix-title | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 520 | .matrix-subtitle | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · título |
| 527 | .matrix-scroll-hint | color | `var(--blue)` | --blue=#00a3e0 | texto · dica/info |
| 552 | .matrix-section::after | background | `linear-gradient(to left, rgba(255,255,255,0.95) 0%, transparent 100%)` | rgba(255,255,255,0.95) | fundo |
| 573 | .price-matrix th | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · preço |
| 578 | .price-matrix th.col-header | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · preço, header/topo |
| 578 | .price-matrix th.col-header | color | `var(--blue-dark)` | --blue-dark=#0091cc | texto · preço, header/topo |
| 583 | .price-matrix th.row-header | background | `var(--orange-light)` | --orange-light=#fff3e8 | fundo · preço, header/topo |
| 583 | .price-matrix th.row-header | color | `var(--orange-dark)` | --orange-dark=#d66a1a | texto · preço, header/topo |
| 589 | .corner-labels | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 609 | .matrix-cell.cheapest | background | `var(--green-light)` | --green-light=#e8f8f0 | fundo |
| 609 | .matrix-cell.cheapest | color | `var(--green-dark)` | --green-dark=#27ae60 | texto |
| 609 | .matrix-cell.cheapest | border-color | `var(--green)` | --green=#2ecc71 | borda |
| 610 | .matrix-cell.mid | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo |
| 610 | .matrix-cell.mid | color | `var(--blue-dark)` | --blue-dark=#0091cc | texto |
| 611 | .matrix-cell.expensive | background | `var(--orange-light)` | --orange-light=#fff3e8 | fundo |
| 611 | .matrix-cell.expensive | color | `var(--orange-dark)` | --orange-dark=#d66a1a | texto |
| 612 | .matrix-cell.no-data | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo |
| 612 | .matrix-cell.no-data | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 613 | .matrix-cell.selected | border-color | `var(--gray-dark)` | --gray-dark=#21272a | borda · selecionado, formulário |
| 613 | .matrix-cell.selected | box-shadow | `0 0 0 2px rgba(33,39,42,0.25)` | rgba(33,39,42,0.25) | sombra · selecionado, formulário |
| 623 | .winner-card | background | `linear-gradient(135deg, var(--green) 0%, var(--green-dark) 100%)` | --green=#2ecc71, --green-dark=#27ae60 | fundo · card |
| 625 | .winner-card | color | `var(--white)` | --white=#ffffff | texto · card |
| 627 | .winner-card | box-shadow | `0 8px 32px rgba(46,204,113,0.3)` | rgba(46,204,113,0.3) | sombra · card |
| 633 | .winner-card::before | background | `rgba(255,255,255,0.1)` | rgba(255,255,255,0.1) | fundo · card |
| 638 | .winner-badge | background | `rgba(255,255,255,0.2)` | rgba(255,255,255,0.2) | fundo · selo/chip |
| 654 | .winner-dates-box | background | `rgba(255,255,255,0.15)` | rgba(255,255,255,0.15) | fundo |
| 663 | .winner-cta | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 663 | .winner-cta | color | `var(--green-dark)` | --green-dark=#27ae60 | texto · botão |
| 671 | .winner-cta:hover | box-shadow | `0 4px 16px rgba(0,0,0,0.2)` | rgba(0,0,0,0.2) | sombra · botão, hover |
| 680 | .stat-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 684 | .stat-label | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 685 | .stat-value | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 686 | .stat-value.green | color | `var(--green-dark)` | --green-dark=#27ae60 | texto |
| 687 | .stat-value.blue | color | `var(--blue)` | --blue=#00a3e0 | texto |
| 688 | .stat-value.orange | color | `var(--orange)` | --orange=#e87722 | texto |
| 692 | .tripinha-tip | background | `var(--orange-light)` | --orange-light=#fff3e8 | fundo · Tripinha, dica/info |
| 693 | .tripinha-tip | border-left | `4px solid var(--orange)` | --orange=#e87722 | borda · Tripinha, dica/info |
| 699 | .tripinha-tip-text | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · Tripinha, dica/info |
| 700 | .tripinha-tip-text strong | color | `var(--orange)` | --orange=#e87722 | texto · Tripinha, dica/info |
| 704 | .combo-detail-section | background | `var(--white)` | --white=#ffffff | fundo |
| 707 | .combo-detail-section | border-top | `4px solid var(--blue)` | --blue=#00a3e0 | borda |
| 712 | .combo-detail-header h3 | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · header/topo, título |
| 714 | .combo-detail-sub | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 724 | .sort-label | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 731 | .sort-chip | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · selo/chip |
| 732 | .sort-chip | background | `var(--white)` | --white=#ffffff | fundo · selo/chip |
| 735 | .sort-chip | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 739 | .sort-chip:hover | border-color | `var(--blue)` | --blue=#00a3e0 | borda · selo/chip, hover |
| 739 | .sort-chip:hover | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · selo/chip, hover |
| 740 | .sort-chip.active | border-color | `var(--blue)` | --blue=#00a3e0 | borda · selecionado, selo/chip |
| 740 | .sort-chip.active | background | `var(--blue)` | --blue=#00a3e0 | fundo · selecionado, selo/chip |
| 740 | .sort-chip.active | color | `var(--white)` | --white=#ffffff | texto · selecionado, selo/chip |
| 747 | .filter-bar | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo |
| 748 | .filter-bar | border | `1.5px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 754 | .filter-bar:hover | background | `#edf0f3` | #edf0f3 | fundo · hover |
| 755 | .filter-bar.has-active | border-color | `var(--orange)` | --orange=#e87722 | borda · selecionado |
| 755 | .filter-bar.has-active | background | `var(--orange-light)` | --orange-light=#fff3e8 | fundo · selecionado |
| 758 | .filter-bar-title | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 760 | .filter-active-badge | background | `var(--orange)` | --orange=#e87722 | fundo · selecionado, selo/chip |
| 760 | .filter-active-badge | color | `var(--white)` | --white=#ffffff | texto · selecionado, selo/chip |
| 765 | .filter-results-count | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 767 | .filter-toggle-icon | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 771 | .btn-clear-all | color | `var(--orange)` | --orange=#e87722 | texto · botão |
| 777 | .filter-panel | background | `var(--white)` | --white=#ffffff | fundo |
| 778 | .filter-panel | border | `1.5px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 785 | .filter-panel.open | border-color | `var(--orange)` | --orange=#e87722 | borda |
| 787 | .filter-section | border-bottom | `1px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 792 | .filter-section-title | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · título |
| 800 | .filter-check-item | border | `1.5px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 803 | .filter-check-item | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 806 | .filter-check-item:hover | border-color | `var(--blue)` | --blue=#00a3e0 | borda · hover |
| 806 | .filter-check-item:hover | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · hover |
| 807 | .filter-check-item.checked | border-color | `var(--blue)` | --blue=#00a3e0 | borda · selecionado |
| 807 | .filter-check-item.checked | background | `var(--blue)` | --blue=#00a3e0 | fundo · selecionado |
| 807 | .filter-check-item.checked | color | `var(--white)` | --white=#ffffff | texto · selecionado |
| 820 | .time-block | border | `1.5px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 822 | .time-block | background | `var(--white)` | --white=#ffffff | fundo |
| 825 | .time-block:hover | border-color | `var(--blue)` | --blue=#00a3e0 | borda · hover |
| 825 | .time-block:hover | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · hover |
| 826 | .time-block.checked | border-color | `var(--orange)` | --orange=#e87722 | borda · selecionado |
| 826 | .time-block.checked | background | `var(--orange-light)` | --orange-light=#fff3e8 | fundo · selecionado |
| 828 | .time-block .tb-label | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 829 | .time-block .tb-range | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 836 | .range-input | background | `var(--gray-border)` | --gray-border=#e0e4e8 | fundo · formulário |
| 840 | .range-input::-webkit-slider-thumb | background | `var(--orange)` | --orange=#e87722 | fundo · formulário |
| 841 | .range-input::-webkit-slider-thumb | box-shadow | `0 1px 4px rgba(232,119,34,.4)` | rgba(232,119,34,.4) | sombra · formulário |
| 845 | .range-input::-moz-range-thumb | background | `var(--orange)` | --orange=#e87722 | fundo · formulário |
| 849 | .range-value | color | `var(--orange)` | --orange=#e87722 | texto |
| 851 | .range-limits | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 856 | .stops-opt | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 858 | .stops-opt | background | `var(--white)` | --white=#ffffff | fundo |
| 861 | .stops-opt:hover, .stops-opt.checked | border-color | `var(--green)` | --green=#2ecc71 | borda · selecionado, hover |
| 861 | .stops-opt:hover, .stops-opt.checked | background | `var(--green-light)` | --green-light=#e8f8f0 | fundo · selecionado, hover |
| 863 | .stops-opt-label | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 864 | .stops-opt-count | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 865 | .stops-opt.checked .stops-opt-label | color | `var(--green-dark)` | --green-dark=#27ae60 | texto · selecionado, selo/chip |
| 871 | .active-tag | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · selecionado, selo/chip |
| 871 | .active-tag | border | `1px solid var(--blue)` | --blue=#00a3e0 | borda · selecionado, selo/chip |
| 873 | .active-tag | color | `var(--blue-dark)` | --blue-dark=#0091cc | texto · selecionado, selo/chip |
| 878 | .no-filter-results | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 881 | .btn-reset-filters | background | `var(--orange)` | --orange=#e87722 | fundo · botão |
| 881 | .btn-reset-filters | color | `var(--white)` | --white=#ffffff | texto · botão |
| 889 | .flight-card | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · card |
| 893 | .flight-card:hover | border-color | `var(--blue)` | --blue=#00a3e0 | borda · card, hover |
| 894 | .flight-card.best-flight | border-color | `var(--green)` | --green=#2ecc71 | borda · card |
| 894 | .flight-card.best-flight | background | `var(--green-light)` | --green-light=#e8f8f0 | fundo · card |
| 898 | .flight-card.best-flight::after | background | `var(--green)` | --green=#2ecc71 | fundo · card |
| 898 | .flight-card.best-flight::after | color | `var(--white)` | --white=#ffffff | texto · card |
| 909 | .airline-logo | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo |
| 910 | .airline-names | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 912 | .flight-price | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · preço |
| 913 | .flight-card.best-flight .flight-price | color | `var(--green-dark)` | --green-dark=#27ae60 | texto · preço, card |
| 914 | .flight-price-pp | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · preço |
| 915 | .flight-price-detail | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · preço |
| 917 | .flight-price-detail .price-pax | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · preço |
| 917 | .flight-price-detail .price-pax | color | `var(--blue-dark)` | --blue-dark=#0091cc | texto · preço |
| 924 | .flight-summary | border-bottom | `1px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 926 | .flight-tag | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 927 | .tag-direct | color | `var(--green-dark)` | --green-dark=#27ae60 | texto · selo/chip |
| 928 | .tag-warn | color | `var(--orange)` | --orange=#e87722 | texto · selo/chip |
| 934 | .flight-legs-container | border-top | `1px dashed var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 937 | .leg-column + .leg-column | border-top | `1px solid var(--gray-light)` | --gray-light=#f5f7fa | borda |
| 941 | .leg-label | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 944 | .leg-row + .leg-row | border-top | `1px dashed var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 945 | .leg-airline-logo | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo |
| 947 | .leg-times | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 948 | .leg-route | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 950 | .leg-detail-chip | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 950 | .leg-detail-chip | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo · selo/chip |
| 953 | .leg-layover | background | `var(--yellow-light)` | --yellow-light=#fef9e7 | fundo |
| 954 | .leg-layover | color | `var(--yellow)` | --yellow=#f39c12 | texto |
| 956 | .leg-layover.overnight | background | `var(--red-light)` | --red-light=#fdedec | fundo |
| 956 | .leg-layover.overnight | color | `var(--red)` | --red=#e74c3c | texto |
| 964 | .btn-google-flights | background | `var(--blue)` | --blue=#00a3e0 | fundo · botão |
| 964 | .btn-google-flights | color | `var(--white)` | --white=#ffffff | texto · botão |
| 971 | .btn-google-flights:hover | background | `var(--blue-dark)` | --blue-dark=#0091cc | fundo · botão, hover |
| 975 | .share-section | background | `var(--white)` | --white=#ffffff | fundo · compartilhar |
| 979 | .share-title | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título, compartilhar |
| 980 | .share-subtitle | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · título, compartilhar |
| 990 | .btn-share-whatsapp | background | `#25D366` | #25d366 | fundo · botão, compartilhar |
| 990 | .btn-share-whatsapp | color | `var(--white)` | --white=#ffffff | texto · botão, compartilhar |
| 991 | .btn-share-copy | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo · botão, compartilhar |
| 991 | .btn-share-copy | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão, compartilhar |
| 991 | .btn-share-copy | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · botão, compartilhar |
| 992 | .btn-share-copy.copied | background | `var(--green-light)` | --green-light=#e8f8f0 | fundo · botão, compartilhar |
| 992 | .btn-share-copy.copied | border-color | `var(--green)` | --green=#2ecc71 | borda · botão, compartilhar |
| 992 | .btn-share-copy.copied | color | `var(--green-dark)` | --green-dark=#27ae60 | texto · botão, compartilhar |
| 995 | .footer | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · rodapé |
| 997 | .no-flights-msg | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 1036 | .aviso-volta | color | `#fff` | #ffffff | texto · erro/aviso |
| 1037 | .aviso-volta | background | `rgba(0, 0, 0, 0.18)` | rgba(0,0,0,0.18) | fundo · erro/aviso |
| 1044 | .aviso-volta-card | color | `#7a3c0d` | #7a3c0d | texto · erro/aviso, card |
| 1045 | .aviso-volta-card | background | `rgba(232, 119, 34, 0.1)` | rgba(232,119,34,0.1) | fundo · erro/aviso, card |
| 1066 | .winner-card-indicativo | background | `linear-gradient(135deg, #5f6b7a 0%, #46505c 100%)` | #5f6b7a, #46505c | fundo · card, dica/info |
| 1072 | .aviso-bebes | color | `#fff` | #ffffff | texto · erro/aviso |
| 1085 | .stats-row-indicativo .stat-detail | color | `#6b7280` | #6b7280 | texto · dica/info |
| 1102 | .matrix-cell:focus-visible | outline | `3px solid #E87722` | #e87722 | contorno/foco · foco |
| 1110 | .matrix-aviso | color | `#7a3c0d` | #7a3c0d | texto · erro/aviso |
| 1111 | .matrix-aviso | background | `rgba(232, 119, 34, 0.1)` | rgba(232,119,34,0.1) | fundo · erro/aviso |
| 1129 | .matrix-legenda-item | color | `#4b5563` | #4b5563 | texto |

## `public/assets/js/comparar-voos.js` (20 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 59 | Basic Economy': | color | `'Basic Economy':    { label: 'Economy Básica', color: '#666',        bg: '#F5F5F5' },` | #666666, #f5f5f5 | texto |
| 60 | Economy': | color | `'Economy':          { label: 'Economy',        color: '#00A3E0',     bg: '#E6F7FF' },` | #00a3e0, #e6f7ff | texto |
| 61 | Main Cabin': | color | `'Main Cabin':       { label: 'Economy',        color: '#00A3E0',     bg: '#E6F7FF' },` | #00a3e0, #e6f7ff | texto |
| 62 | Premium Economy': | color | `'Premium Economy':  { label: 'Prem. Economy',  color: '#E87722',     bg: '#FFF3E8' },` | #e87722, #fff3e8 | texto |
| 63 | Business': | color | `'Business':         { label: 'Business',       color: '#7B2FBE',     bg: '#F3E8FF' },` | #7b2fbe, #f3e8ff | texto |
| 64 | First': | color | `'First':            { label: 'Primeira Classe',color: '#B8860B',     bg: '#FFFDE7' },` | #b8860b, #fffde7 | texto |
| 152 | (style inline / JS) | color | `results.innerHTML = '<div style="padding:12px;color:#666;font-size:13px;">Nenhuma cidade encontrada</div>';` | #666666 | texto |
| 903 | (style inline / JS) | border-bottom | `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px soli` | rgba(255,255,255,0.15) | borda |
| 905 | (style inline / JS) | color | `<div style="font-family:'Poppins',sans-serif;font-size:13px;font-weight:600;color:#fff;">` | #ffffff | texto |
| 908 | (style inline / JS) | color | `<div style="font-size:11px;color:rgba(255,255,255,0.75);margin-top:2px;">` | rgba(255,255,255,0.75) | texto |
| 913 | (style inline / JS) | color | `<div style="font-family:'Poppins',sans-serif;font-size:16px;font-weight:800;color:#fff;">` | #ffffff | texto |
| 916 | (style inline / JS) | color | `<div style="font-size:10px;color:rgba(255,255,255,0.7);">por pessoa</div>` | rgba(255,255,255,0.7) | texto |
| 919 | (style inline / JS) | background | `style="display:inline-flex;align-items:center;gap:4px;padding:8px 12px;background:rgba(255,255,255,0.2);color:#fff;borde` | rgba(255,255,255,0.2), #ffffff | fundo |
| 920 | (style inline / JS) | background | `onmouseover="this.style.background='rgba(255,255,255,0.35)'"` | rgba(255,255,255,0.35) | fundo |
| 921 | (style inline / JS) | background | `onmouseout="this.style.background='rgba(255,255,255,0.2)'">` | rgba(255,255,255,0.2) | fundo |
| 928 | (style inline / JS) | background | `<div class="fade-in" style="animation-delay:.12s;background:linear-gradient(135deg,#E87722 0%,#D66A1A 100%);border-radiu` | #e87722, #d66a1a, rgba(232,119,34,0.3) | fundo |
| 932 | (style inline / JS) | color | `<div style="font-family:'Poppins',sans-serif;font-size:14px;font-weight:700;color:#fff;">` | #ffffff | texto |
| 935 | (style inline / JS) | color | `<div style="font-size:12px;color:rgba(255,255,255,0.85);">` | rgba(255,255,255,0.85) | texto |
| 942 | (style inline / JS) | color | `<div style="padding-top:10px;font-size:11px;color:rgba(255,255,255,0.65);text-align:center;">` | rgba(255,255,255,0.65) | texto |
| 1513 |  | color | `const fareInfo = this.FARE_TYPE_MAP[voo.fare_type] // { label: voo.fare_type, color: '#666', bg: '#F5F5F5' };` | #666666, #f5f5f5 | texto |

## `public/voos-baratos.html` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 8 |  | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |

## `public/assets/css/voos-baratos.css` (188 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 10 | :root | --orange | `#E87722` | #e87722 | variável |
| 11 | :root | --orange-dark | `#D66A1A` | #d66a1a | variável |
| 12 | :root | --orange-light | `#FFF3E8` | #fff3e8 | variável |
| 13 | :root | --blue | `#00A3E0` | #00a3e0 | variável |
| 14 | :root | --blue-dark | `#0091CC` | #0091cc | variável |
| 15 | :root | --blue-light | `#E6F7FF` | #e6f7ff | variável |
| 16 | :root | --green | `#2ECC71` | #2ecc71 | variável |
| 17 | :root | --green-dark | `#27AE60` | #27ae60 | variável |
| 18 | :root | --green-light | `#E8F8F0` | #e8f8f0 | variável |
| 19 | :root | --red | `#E74C3C` | #e74c3c | variável |
| 20 | :root | --gray-dark | `#21272A` | #21272a | variável |
| 21 | :root | --gray-medium | `#666` | #666666 | variável |
| 22 | :root | --gray-light | `#F5F7FA` | #f5f7fa | variável |
| 23 | :root | --gray-border | `#E0E4E8` | #e0e4e8 | variável |
| 24 | :root | --white | `#FFFFFF` | #ffffff | variável |
| 28 | :root | --shadow | `0 2px 12px rgba(0, 0, 0, 0.08)` | rgba(0,0,0,0.08) | sombra |
| 29 | :root | --shadow-lg | `0 8px 32px rgba(0, 0, 0, 0.12)` | rgba(0,0,0,0.12) | sombra |
| 30 | :root | --shadow-hover | `0 6px 24px rgba(0, 0, 0, 0.15)` | rgba(0,0,0,0.15) | sombra |
| 42 | body | background-color | `var(--gray-light)` | --gray-light=#f5f7fa | fundo |
| 43 | body | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 59 | .header | background | `var(--white)` | --white=#ffffff | fundo · header/topo |
| 82 | .tagline | color | `var(--orange)` | --orange=#e87722 | texto · selo/chip |
| 90 | .hero-section | background | `linear-gradient(135deg, var(--orange) 0%, #F59E42 100%)` | #f59e42, --orange=#e87722 | fundo · header/topo |
| 104 | .hero-section::before | background | `rgba(255,255,255,0.08)` | rgba(255,255,255,0.08) | fundo · header/topo |
| 115 | .hero-section::after | background | `rgba(255,255,255,0.06)` | rgba(255,255,255,0.06) | fundo · header/topo |
| 128 | .hero-avatar | filter | `drop-shadow(0 4px 8px rgba(0,0,0,0.2))` | rgba(0,0,0,0.2) | filter · header/topo |
| 135 | .hero-section h1 | color | `var(--white)` | --white=#ffffff | texto · header/topo, título |
| 142 | .hero-section p | color | `rgba(255,255,255,0.9)` | rgba(255,255,255,0.9) | texto · header/topo |
| 158 | .form-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 184 | .form-group label | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 200 | .form-input | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · formulário |
| 205 | .form-input | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 210 | .form-input:focus | border-color | `var(--orange)` | --orange=#e87722 | borda · formulário, foco |
| 211 | .form-input:focus | box-shadow | `0 0 0 3px rgba(232, 119, 34, 0.15)` | rgba(232,119,34,0.15) | sombra · formulário, foco |
| 219 | .autocomplete-results | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 220 | .autocomplete-results | border | `2px solid var(--orange)` | --orange=#e87722 | borda · formulário |
| 237 | .autocomplete-item | border-bottom | `1px solid var(--gray-light)` | --gray-light=#f5f7fa | borda · formulário |
| 245 | .autocomplete-item:hover | background-color | `var(--orange-light)` | --orange-light=#fff3e8 | fundo · formulário, hover |
| 249 | .item-code | background-color | `var(--orange)` | --orange=#e87722 | fundo |
| 250 | .item-code | color | `var(--white)` | --white=#ffffff | texto |
| 268 | .item-name | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 276 | .item-country | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 284 | .duration-display | color | `var(--orange)` | --orange=#e87722 | texto |
| 296 | .duration-tick | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 308 | .duration-slider | background | `var(--gray-border)` | --gray-border=#e0e4e8 | fundo |
| 320 | .duration-slider::-webkit-slider-thumb | background | `var(--orange)` | --orange=#e87722 | fundo |
| 322 | .duration-slider::-webkit-slider-thumb | border | `2px solid var(--white)` | --white=#ffffff | borda |
| 323 | .duration-slider::-webkit-slider-thumb | box-shadow | `0 1px 4px rgba(0,0,0,0.2)` | rgba(0,0,0,0.2) | sombra |
| 331 | .duration-slider::-moz-range-thumb | background | `var(--orange)` | --orange=#e87722 | fundo |
| 333 | .duration-slider::-moz-range-thumb | border | `2px solid var(--white)` | --white=#ffffff | borda |
| 334 | .duration-slider::-moz-range-thumb | box-shadow | `0 1px 4px rgba(0,0,0,0.2)` | rgba(0,0,0,0.2) | sombra |
| 339 | .duration-slider:hover::-webkit-slider-thumb, .duration-slider:focus::-webkit-slider-thumb | box-shadow | `0 0 0 4px rgba(255, 107, 0, 0.18)` | rgba(255,107,0,0.18) | sombra · hover, foco |
| 348 | .duration-marks | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 362 | .currency-chip | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · selo/chip |
| 364 | .currency-chip | background | `var(--white)` | --white=#ffffff | fundo · selo/chip |
| 371 | .currency-chip | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 375 | .currency-chip:hover | border-color | `var(--blue)` | --blue=#00a3e0 | borda · selo/chip, hover |
| 376 | .currency-chip:hover | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · selo/chip, hover |
| 380 | .currency-chip.active | border-color | `var(--blue)` | --blue=#00a3e0 | borda · selecionado, selo/chip |
| 381 | .currency-chip.active | background | `var(--blue)` | --blue=#00a3e0 | fundo · selecionado, selo/chip |
| 382 | .currency-chip.active | color | `var(--white)` | --white=#ffffff | texto · selecionado, selo/chip |
| 391 | .btn-submit | background | `linear-gradient(135deg, var(--orange) 0%, var(--orange-dark) 100%)` | --orange=#e87722, --orange-dark=#d66a1a | fundo · botão |
| 392 | .btn-submit | color | `var(--white)` | --white=#ffffff | texto · botão |
| 400 | .btn-submit | box-shadow | `0 4px 16px rgba(232, 119, 34, 0.35)` | rgba(232,119,34,0.35) | sombra · botão |
| 407 | .btn-submit:hover | box-shadow | `0 6px 24px rgba(232, 119, 34, 0.45)` | rgba(232,119,34,0.45) | sombra · botão, hover |
| 429 | .loading-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 451 | .loading-card h2 | color | `var(--orange)` | --orange=#e87722 | texto · título, card |
| 464 | .progress-track | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo |
| 471 | .progress-bar | background | `linear-gradient(90deg, var(--orange), var(--blue), var(--orange))` | --orange=#e87722, --blue=#00a3e0, --orange=#e87722 | fundo |
| 485 | .loading-msg | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 491 | .loading-tip | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · dica/info |
| 511 | .btn-back | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 512 | .btn-back | color | `var(--orange)` | --orange=#e87722 | texto · botão |
| 513 | .btn-back | border | `2px solid var(--orange)` | --orange=#e87722 | borda · botão |
| 524 | .btn-back:hover | background | `var(--orange)` | --orange=#e87722 | fundo · botão, hover |
| 525 | .btn-back:hover | color | `var(--white)` | --white=#ffffff | texto · botão, hover |
| 534 | .fallback-notice | background | `#fff8e1` | #fff8e1 | fundo |
| 535 | .fallback-notice | border | `1px solid #ffe082` | #ffe082 | borda |
| 536 | .fallback-notice | border-left | `4px solid var(--orange)` | --orange=#e87722 | borda |
| 539 | .fallback-notice | color | `#5f4c00` | #5f4c00 | texto |
| 550 | .fallback-text strong | color | `#3d2f00` | #3d2f00 | texto |
| 555 | .winner-card | background | `linear-gradient(135deg, var(--green) 0%, var(--green-dark) 100%)` | --green=#2ecc71, --green-dark=#27ae60 | fundo · card |
| 558 | .winner-card | color | `var(--white)` | --white=#ffffff | texto · card |
| 562 | .winner-card | box-shadow | `0 8px 32px rgba(46, 204, 113, 0.3)` | rgba(46,204,113,0.3) | sombra · card |
| 572 | .winner-card::before | background | `rgba(255,255,255,0.1)` | rgba(255,255,255,0.1) | fundo · card |
| 580 | .winner-badge | background | `rgba(255,255,255,0.2)` | rgba(255,255,255,0.2) | fundo · selo/chip |
| 609 | .winner-dates | background | `rgba(255,255,255,0.15)` | rgba(255,255,255,0.15) | fundo |
| 642 | .winner-cta | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 643 | .winner-cta | color | `var(--green-dark)` | --green-dark=#27ae60 | texto · botão |
| 656 | .winner-cta:hover | box-shadow | `0 4px 16px rgba(0,0,0,0.2)` | rgba(0,0,0,0.2) | sombra · botão, hover |
| 668 | .stat-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 677 | .stat-card-label | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip, card |
| 687 | .stat-card-value | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · card |
| 690 | .stat-card-value.blue | color | `var(--blue)` | --blue=#00a3e0 | texto · card |
| 691 | .stat-card-value.orange | color | `var(--orange)` | --orange=#e87722 | texto · card |
| 692 | .stat-card-value.green | color | `var(--green)` | --green=#2ecc71 | texto · card |
| 696 | .tripinha-tip | background | `var(--orange-light)` | --orange-light=#fff3e8 | fundo · Tripinha, dica/info |
| 697 | .tripinha-tip | border-left | `4px solid var(--orange)` | --orange=#e87722 | borda · Tripinha, dica/info |
| 714 | .tripinha-tip-text | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · Tripinha, dica/info |
| 719 | .tripinha-tip-text strong | color | `var(--orange)` | --orange=#e87722 | texto · Tripinha, dica/info |
| 726 | .chart-section | background | `var(--white)` | --white=#ffffff | fundo |
| 737 | .chart-title | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 748 | .chart-bars | border-bottom | `2px solid var(--gray-light)` | --gray-light=#f5f7fa | borda |
| 772 | .chart-bar.cheapest | background | `linear-gradient(180deg, var(--green) 0%, var(--green-dark) 100%)` | --green=#2ecc71, --green-dark=#27ae60 | fundo |
| 776 | .chart-bar.normal | background | `linear-gradient(180deg, var(--blue) 0%, var(--blue-dark) 100%)` | --blue=#00a3e0, --blue-dark=#0091cc | fundo |
| 780 | .chart-bar.expensive | background | `linear-gradient(180deg, var(--orange) 0%, var(--orange-dark) 100%)` | --orange=#e87722, --orange-dark=#d66a1a | fundo |
| 798 | .chart-bar-price | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · preço |
| 808 | .chart-bar-month | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 816 | .top-list-section | background | `var(--white)` | --white=#ffffff | fundo |
| 826 | .top-list-title | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 842 | .top-item | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo |
| 847 | .top-item:hover | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · hover |
| 852 | .top-item.rank-1 | background | `var(--green-light)` | --green-light=#e8f8f0 | fundo |
| 853 | .top-item.rank-1 | border | `2px solid var(--green)` | --green=#2ecc71 | borda |
| 860 | .top-rank | background | `var(--gray-border)` | --gray-border=#e0e4e8 | fundo |
| 867 | .top-rank | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 872 | .top-item.rank-1 .top-rank | background | `var(--green)` | --green=#2ecc71 | fundo |
| 873 | .top-item.rank-1 .top-rank | color | `var(--white)` | --white=#ffffff | texto |
| 884 | .top-dates | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 889 | .top-weekday | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · formulário |
| 897 | .top-price | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · preço |
| 902 | .top-item.rank-1 .top-price | color | `var(--green-dark)` | --green-dark=#27ae60 | texto · preço |
| 912 | .top-link | background | `var(--blue)` | --blue=#00a3e0 | fundo · link |
| 913 | .top-link | color | `var(--white)` | --white=#ffffff | texto · link |
| 920 | .top-link:hover | background | `var(--blue-dark)` | --blue-dark=#0091cc | fundo · link, hover |
| 933 | .footer | background | `var(--white)` | --white=#ffffff | fundo · rodapé |
| 936 | .footer | border-top | `1px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · rodapé |
| 942 | .footer p | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · rodapé |
| 1033 | .chart-hint | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · dica/info |
| 1043 | .chart-bar.selected | outline | `3px solid var(--gray-dark)` | --gray-dark=#21272a | contorno/foco · selecionado, formulário |
| 1045 | .chart-bar.selected | box-shadow | `0 0 0 6px rgba(33, 39, 42, 0.12)` | rgba(33,39,42,0.12) | sombra · selecionado, formulário |
| 1055 | .chart-bar.selected::after | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selecionado, formulário |
| 1062 | .month-detail-section | background | `var(--white)` | --white=#ffffff | fundo |
| 1067 | .month-detail-section | border-top | `4px solid var(--blue)` | --blue=#00a3e0 | borda |
| 1082 | .month-detail-header h3 | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · header/topo, título |
| 1088 | .month-detail-stats | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 1096 | .btn-close-month | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · botão |
| 1097 | .btn-close-month | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 1105 | .btn-close-month | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · botão |
| 1109 | .btn-close-month:hover | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo · botão, hover |
| 1110 | .btn-close-month:hover | border-color | `var(--gray-medium)` | --gray-medium=#666666 | borda · botão, hover |
| 1111 | .btn-close-month:hover | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão, hover |
| 1126 | .trip-summary | background | `var(--white)` | --white=#ffffff | fundo |
| 1153 | .trip-summary-code | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 1159 | .trip-summary-name | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 1167 | .trip-summary-arrow | color | `var(--orange)` | --orange=#e87722 | texto |
| 1184 | .trip-meta-chip | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 1185 | .trip-meta-chip | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo · selo/chip |
| 1219 | .winner-detail-chip | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · selo/chip |
| 1224 | .winner-detail-chip | color | `rgba(255, 255, 255, 0.95)` | rgba(255,255,255,0.95) | texto · selo/chip |
| 1232 | .winner-detail-chip img | background | `#fff` | #ffffff | fundo · selo/chip |
| 1249 | .detail-chip | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo · selo/chip |
| 1253 | .detail-chip | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 1279 | .insight-low | background | `var(--green-light)` | --green-light=#e8f8f0 | fundo |
| 1280 | .insight-low | color | `var(--green-dark)` | --green-dark=#27ae60 | texto |
| 1284 | .insight-typical | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo |
| 1285 | .insight-typical | color | `var(--blue-dark)` | --blue-dark=#0091cc | texto |
| 1289 | .insight-high | background | `var(--orange-light)` | --orange-light=#fff3e8 | fundo |
| 1290 | .insight-high | color | `var(--orange-dark)` | --orange-dark=#d66a1a | texto |
| 1310 | .share-section | background | `var(--white)` | --white=#ffffff | fundo · compartilhar |
| 1322 | .share-title | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título, compartilhar |
| 1328 | .share-subtitle | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · título, compartilhar |
| 1359 | .btn-share-whatsapp | background | `#25D366` | #25d366 | fundo · botão, compartilhar |
| 1360 | .btn-share-whatsapp | color | `var(--white)` | --white=#ffffff | texto · botão, compartilhar |
| 1364 | .btn-share-whatsapp:hover | background | `#1FB855` | #1fb855 | fundo · botão, hover, compartilhar |
| 1366 | .btn-share-whatsapp:hover | box-shadow | `0 4px 16px rgba(37, 211, 102, 0.4)` | rgba(37,211,102,0.4) | sombra · botão, hover, compartilhar |
| 1370 | .btn-share-copy | background | `var(--gray-light)` | --gray-light=#f5f7fa | fundo · botão, compartilhar |
| 1371 | .btn-share-copy | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão, compartilhar |
| 1372 | .btn-share-copy | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · botão, compartilhar |
| 1376 | .btn-share-copy:hover | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · botão, hover, compartilhar |
| 1377 | .btn-share-copy:hover | border-color | `var(--blue)` | --blue=#00a3e0 | borda · botão, hover, compartilhar |
| 1378 | .btn-share-copy:hover | color | `var(--blue-dark)` | --blue-dark=#0091cc | texto · botão, hover, compartilhar |
| 1382 | .btn-share-copy.copied | background | `var(--green-light)` | --green-light=#e8f8f0 | fundo · botão, compartilhar |
| 1383 | .btn-share-copy.copied | border-color | `var(--green)` | --green=#2ecc71 | borda · botão, compartilhar |
| 1384 | .btn-share-copy.copied | color | `var(--green-dark)` | --green-dark=#27ae60 | texto · botão, compartilhar |
| 1407 | .autocomplete-city-group | background | `#FFF8F0` | #fff8f0 | fundo · formulário |
| 1408 | .autocomplete-city-group | border-left | `3px solid #E87722` | #e87722 | borda · formulário |
| 1420 | .voo-filtro-chip | border | `1px solid var(--gray-border, #e0e0e0)` | #e0e0e0, --gray-border=#e0e4e8 | borda · selo/chip |
| 1421 | .voo-filtro-chip | background | `#fff` | #ffffff | fundo · selo/chip |
| 1426 | .voo-filtro-chip | color | `#555` | #555555 | texto · selo/chip |
| 1431 | .voo-filtro-chip.active | background | `var(--orange, #E87722)` | #e87722, --orange=#e87722 | fundo · selecionado, selo/chip |
| 1432 | .voo-filtro-chip.active | border-color | `var(--orange, #E87722)` | #e87722, --orange=#e87722 | borda · selecionado, selo/chip |
| 1433 | .voo-filtro-chip.active | color | `#fff` | #ffffff | texto · selecionado, selo/chip |
| 1438 | .voo-filtros-nota | color | `#777` | #777777 | texto · dica/info |
| 1446 | .top-list-vazio | color | `#666` | #666666 | texto |
| 1454 | .btn-limpar-voo-filtro | background | `var(--orange, #E87722)` | #e87722, --orange=#e87722 | fundo · botão |
| 1455 | .btn-limpar-voo-filtro | color | `#fff` | #ffffff | texto · botão |
| 1467 | .top-lowest-badge | color | `var(--green, #2e9e5b)` | #2e9e5b, --green=#2ecc71 | texto · selo/chip |

## `public/assets/js/voos-baratos.js` (5 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 178 | (style inline / JS) | color | `results.innerHTML = '<div style="padding:12px;color:#666;font-size:13px;">Nenhuma cidade encontrada</div>';` | #666666 | texto |
| 238 | (style inline / JS) | background | `slider.style.background = linear-gradient(to right, var(--orange) ${pct}%, var(--gray-border) ${pct}%);` |  | fundo |
| 327 | (style inline / JS) | background | `slider.style.background = linear-gradient(to right, var(--orange) ${pct}%, var(--gray-border) ${pct}%);` |  | fundo |
| 556 | (style inline / JS) | background | `<img src="${logo}" alt="" style="width:24px;height:24px;border-radius:4px;background:#fff;" onerror="this.style.display` | #ffffff | fundo · erro/aviso |
| 790 | (style inline / JS) | color | `<p style="text-align:center;color:#666;padding:20px;">Nenhum período disponível neste mês.</p>` | #666666 | texto |

## `public/voos.html` (3 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 9 |  | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |
| 160 | function() | stroke | `<svg class="route-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E87722" stroke-width="2.5"><pat` | #e87722 | ícone/SVG |
| 183 | function() | fill | `<svg class="loader-plane" width="48" height="48" viewBox="0 0 24 24" fill="#E87722"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 ` | #e87722 | ícone/SVG |

## `public/assets/css/voos.css` (250 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 15 | :root | --orange | `#E87722` | #e87722 | variável |
| 16 | :root | --orange-dk | `#D06A1D` | #d06a1d | variável |
| 17 | :root | --orange-lt | `#FFF3E8` | #fff3e8 | variável |
| 18 | :root | --blue | `#00A3E0` | #00a3e0 | variável |
| 19 | :root | --blue-lt | `#E8F7FD` | #e8f7fd | variável |
| 20 | :root | --green | `#0D9F6E` | #0d9f6e | variável |
| 21 | :root | --green-lt | `#ECFDF5` | #ecfdf5 | variável |
| 22 | :root | --g900 | `#1A1D21` | #1a1d21 | variável |
| 22 | :root | --g800 | `#21272A` | #21272a | variável |
| 22 | :root | --g700 | `#394046` | #394046 | variável |
| 23 | :root | --g600 | `#525960` | #525960 | variável |
| 23 | :root | --g500 | `#6C757D` | #6c757d | variável |
| 23 | :root | --g400 | `#9CA3AF` | #9ca3af | variável |
| 24 | :root | --g300 | `#D1D5DB` | #d1d5db | variável |
| 24 | :root | --g200 | `#E5E7EB` | #e5e7eb | variável |
| 24 | :root | --g100 | `#F3F4F6` | #f3f4f6 | variável |
| 24 | :root | --g50 | `#F9FAFB` | #f9fafb | variável |
| 25 | :root | --white | `#FFF` | #ffffff | variável |
| 27 | :root | --shadow | `0 1px 3px rgba(0,0,0,.1), 0 1px 2px rgba(0,0,0,.06)` | rgba(0,0,0,.1), rgba(0,0,0,.06) | sombra |
| 28 | :root | --shadow-md | `0 4px 6px rgba(0,0,0,.07), 0 2px 4px rgba(0,0,0,.06)` | rgba(0,0,0,.07), rgba(0,0,0,.06) | sombra |
| 29 | :root | --shadow-lg | `0 10px 15px rgba(0,0,0,.1), 0 4px 6px rgba(0,0,0,.05)` | rgba(0,0,0,.1), rgba(0,0,0,.05) | sombra |
| 32 | body | background | `var(--g50)` | --g50=#f9fafb | fundo |
| 32 | body | color | `var(--g800)` | --g800=#21272a | texto |
| 35 | .header | background | `var(--white)` | --white=#ffffff | fundo · header/topo |
| 35 | .header | border-bottom | `1px solid var(--g200)` | --g200=#e5e7eb | borda · header/topo |
| 40 | .nav-link | color | `var(--g600)` | --g600=#525960 | texto · link, header/topo |
| 41 | .nav-link:hover | background | `var(--g100)` | --g100=#f3f4f6 | fundo · link, header/topo, hover |
| 41 | .nav-link:hover | color | `var(--g800)` | --g800=#21272a | texto · link, header/topo, hover |
| 42 | .nav-link.active | background | `var(--orange-lt)` | --orange-lt=#fff3e8 | fundo · selecionado, link, header/topo |
| 42 | .nav-link.active | color | `var(--orange)` | --orange=#e87722 | texto · selecionado, link, header/topo |
| 45 | .search-section | background | `linear-gradient(135deg,var(--white) 0%,#FFFAF5 100%)` | #fffaf5, --white=#ffffff | fundo |
| 45 | .search-section | border-bottom | `1px solid var(--g200)` | --g200=#e5e7eb | borda |
| 50 | .search-hero h1 | color | `var(--g900)` | --g900=#1a1d21 | texto · header/topo, título |
| 51 | .search-hero p | color | `var(--g500)` | --g500=#6c757d | texto · header/topo |
| 56 | .sf-field | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 56 | .sf-field | border | `2px solid var(--g200)` | --g200=#e5e7eb | borda · formulário |
| 57 | .sf-field:focus-within | border-color | `var(--orange)` | --orange=#e87722 | borda · formulário, foco |
| 58 | .sf-field label | color | `var(--g500)` | --g500=#6c757d | texto · selo/chip, formulário |
| 59 | .sf-field input[type="text"],.sf-field select | color | `var(--g800)` | --g800=#21272a | texto · formulário |
| 60 | .sf-field input::placeholder | color | `var(--g400)` | --g400=#9ca3af | texto · formulário |
| 62 | .sf-swap | border | `2px solid var(--g200)` | --g200=#e5e7eb | borda |
| 62 | .sf-swap | background | `var(--white)` | --white=#ffffff | fundo |
| 62 | .sf-swap | color | `var(--g500)` | --g500=#6c757d | texto |
| 63 | .sf-swap:hover | border-color | `var(--orange)` | --orange=#e87722 | borda · hover |
| 63 | .sf-swap:hover | color | `var(--orange)` | --orange=#e87722 | texto · hover |
| 63 | .sf-swap:hover | background | `var(--orange-lt)` | --orange-lt=#fff3e8 | fundo · hover |
| 67 | .sf-dropdown | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 67 | .sf-dropdown | border | `2px solid var(--orange)` | --orange=#e87722 | borda · formulário |
| 70 | .sf-dd-item:hover | background | `#FFF8F3` | #fff8f3 | fundo · hover |
| 71 | .sf-dd-code | background | `var(--orange)` | --orange=#e87722 | fundo |
| 71 | .sf-dd-code | color | `var(--white)` | --white=#ffffff | texto |
| 73 | .sf-dd-name | color | `var(--g800)` | --g800=#21272a | texto |
| 74 | .sf-dd-sub | color | `var(--g400)` | --g400=#9ca3af | texto |
| 76 | .sf-dd-type.t-air | color | `var(--blue)` | --blue=#00a3e0 | texto |
| 76 | .sf-dd-type.t-air | background | `var(--blue-lt)` | --blue-lt=#e8f7fd | fundo |
| 77 | .sf-dd-type.t-city | color | `var(--g500)` | --g500=#6c757d | texto |
| 77 | .sf-dd-type.t-city | background | `var(--g100)` | --g100=#f3f4f6 | fundo |
| 80 | .sf-pax-trigger | color | `var(--g800)` | --g800=#21272a | texto |
| 81 | .sf-pax-dropdown | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 81 | .sf-pax-dropdown | border | `2px solid var(--orange)` | --orange=#e87722 | borda · formulário |
| 83 | .pax-row | border-bottom | `1px solid var(--g100)` | --g100=#f3f4f6 | borda |
| 85 | .pax-row strong | color | `var(--g800)` | --g800=#21272a | texto |
| 86 | .pax-row small | color | `var(--g400)` | --g400=#9ca3af | texto |
| 88 | .pax-btn | border | `1.5px solid var(--g300)` | --g300=#d1d5db | borda · botão |
| 88 | .pax-btn | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 88 | .pax-btn | color | `var(--g600)` | --g600=#525960 | texto · botão |
| 89 | .pax-btn:hover | border-color | `var(--orange)` | --orange=#e87722 | borda · botão, hover |
| 89 | .pax-btn:hover | color | `var(--orange)` | --orange=#e87722 | texto · botão, hover |
| 90 | .pax-ctrl input | color | `var(--g800)` | --g800=#21272a | texto · formulário |
| 91 | .pax-done | background | `var(--orange)` | --orange=#e87722 | fundo |
| 91 | .pax-done | color | `var(--white)` | --white=#ffffff | texto |
| 95 | .sf-btn-search | background | `var(--orange)` | --orange=#e87722 | fundo · botão |
| 95 | .sf-btn-search | color | `var(--white)` | --white=#ffffff | texto · botão |
| 95 | .sf-btn-search | box-shadow | `0 4px 14px rgba(232,119,34,.3)` | rgba(232,119,34,.3) | sombra · botão |
| 96 | .sf-btn-search:hover | background | `var(--orange-dk)` | --orange-dk=#d06a1d | fundo · botão, hover |
| 96 | .sf-btn-search:hover | box-shadow | `0 6px 20px rgba(232,119,34,.35)` | rgba(232,119,34,.35) | sombra · botão, hover |
| 99 | .route-bar | background | `var(--white)` | --white=#ffffff | fundo |
| 99 | .route-bar | border-bottom | `1px solid var(--g200)` | --g200=#e5e7eb | borda |
| 102 | .route-city | color | `var(--g900)` | --g900=#1a1d21 | texto |
| 104 | .route-meta | color | `var(--g500)` | --g500=#6c757d | texto |
| 105 | .route-meta .dot | color | `var(--g300)` | --g300=#d1d5db | texto |
| 106 | .route-edit | background | `var(--orange-lt)` | --orange-lt=#fff3e8 | fundo |
| 106 | .route-edit | color | `var(--orange)` | --orange=#e87722 | texto |
| 107 | .route-edit:hover | background | `var(--orange)` | --orange=#e87722 | fundo · hover |
| 107 | .route-edit:hover | color | `var(--white)` | --white=#ffffff | texto · hover |
| 111 | .state-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 113 | .state-card h2 | color | `var(--g900)` | --g900=#1a1d21 | texto · título, card |
| 114 | .state-card p | color | `var(--g500)` | --g500=#6c757d | texto · card |
| 116 | .empty-tips | background | `var(--g50)` | --g50=#f9fafb | fundo · dica/info |
| 116 | .empty-tips | color | `var(--g600)` | --g600=#525960 | texto · dica/info |
| 122 | .progress-track | background | `var(--g100)` | --g100=#f3f4f6 | fundo |
| 123 | .progress-fill | background | `linear-gradient(90deg,var(--orange),var(--blue))` | --orange=#e87722, --blue=#00a3e0 | fundo |
| 124 | .state-msg | color | `var(--g600)` | --g600=#525960 | texto |
| 125 | .state-tip | color | `var(--g400)` | --g400=#9ca3af | texto · dica/info |
| 128 | .btn-primary | background | `var(--orange)` | --orange=#e87722 | fundo · botão |
| 128 | .btn-primary | color | `var(--white)` | --white=#ffffff | texto · botão |
| 129 | .btn-primary:hover | background | `var(--orange-dk)` | --orange-dk=#d06a1d | fundo · botão, hover |
| 130 | .btn-outline | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 130 | .btn-outline | color | `var(--g600)` | --g600=#525960 | texto · botão |
| 130 | .btn-outline | border | `1px solid var(--g200)` | --g200=#e5e7eb | borda · botão |
| 131 | .btn-outline:hover | background | `var(--g50)` | --g50=#f9fafb | fundo · botão, hover |
| 131 | .btn-outline:hover | border-color | `var(--g300)` | --g300=#d1d5db | borda · botão, hover |
| 134 | .sort-bar | background | `var(--white)` | --white=#ffffff | fundo |
| 134 | .sort-bar | border-bottom | `1px solid var(--g200)` | --g200=#e5e7eb | borda |
| 138 | .sort-tab:hover | background | `var(--g50)` | --g50=#f9fafb | fundo · hover |
| 139 | .sort-tab.active | background | `var(--orange-lt)` | --orange-lt=#fff3e8 | fundo · selecionado |
| 139 | .sort-tab.active | border-bottom | `3px solid var(--orange)` | --orange=#e87722 | borda · selecionado |
| 140 | .sort-label | color | `var(--g700)` | --g700=#394046 | texto · selo/chip |
| 141 | .sort-tab.active .sort-label | color | `var(--orange)` | --orange=#e87722 | texto · selecionado, selo/chip |
| 142 | .sort-val | color | `var(--g400)` | --g400=#9ca3af | texto |
| 143 | .sort-tab.active .sort-val | color | `var(--orange-dk)` | --orange-dk=#d06a1d | texto · selecionado |
| 146 | .filter-bar | background | `var(--white)` | --white=#ffffff | fundo |
| 146 | .filter-bar | border-bottom | `1px solid var(--g200)` | --g200=#e5e7eb | borda |
| 149 | .filter-chip | background | `var(--white)` | --white=#ffffff | fundo · selo/chip |
| 149 | .filter-chip | border | `1.5px solid var(--g200)` | --g200=#e5e7eb | borda · selo/chip |
| 149 | .filter-chip | color | `var(--g600)` | --g600=#525960 | texto · selo/chip |
| 150 | .filter-chip:hover,.filter-chip.active | border-color | `var(--orange)` | --orange=#e87722 | borda · selecionado, selo/chip, hover |
| 150 | .filter-chip:hover,.filter-chip.active | color | `var(--orange)` | --orange=#e87722 | texto · selecionado, selo/chip, hover |
| 150 | .filter-chip:hover,.filter-chip.active | background | `var(--orange-lt)` | --orange-lt=#fff3e8 | fundo · selecionado, selo/chip, hover |
| 151 | .filter-chip.has-filter | border-color | `var(--orange)` | --orange=#e87722 | borda · selo/chip |
| 151 | .filter-chip.has-filter | color | `var(--orange)` | --orange=#e87722 | texto · selo/chip |
| 151 | .filter-chip.has-filter | background | `var(--orange-lt)` | --orange-lt=#fff3e8 | fundo · selo/chip |
| 152 | .filter-chip.fc-clear | border-color | `var(--g400)` | --g400=#9ca3af | borda · selo/chip |
| 152 | .filter-chip.fc-clear | color | `var(--g600)` | --g600=#525960 | texto · selo/chip |
| 152 | .filter-chip.fc-clear | background | `var(--g50)` | --g50=#f9fafb | fundo · selo/chip |
| 153 | .filter-chip.fc-clear:hover | border-color | `#DC2626` | #dc2626 | borda · selo/chip, hover |
| 153 | .filter-chip.fc-clear:hover | color | `#DC2626` | #dc2626 | texto · selo/chip, hover |
| 153 | .filter-chip.fc-clear:hover | background | `#FEF2F2` | #fef2f2 | fundo · selo/chip, hover |
| 157 | .filter-panel | background | `var(--white)` | --white=#ffffff | fundo |
| 157 | .filter-panel | border | `1px solid var(--g200)` | --g200=#e5e7eb | borda |
| 160 | .fp-header | border-bottom | `1px solid var(--g100)` | --g100=#f3f4f6 | borda · header/topo |
| 161 | .fp-header span | color | `var(--g800)` | --g800=#21272a | texto · header/topo |
| 162 | .fp-close | color | `var(--g400)` | --g400=#9ca3af | texto |
| 163 | .fp-close:hover | background | `var(--g100)` | --g100=#f3f4f6 | fundo · hover |
| 163 | .fp-close:hover | color | `var(--g800)` | --g800=#21272a | texto · hover |
| 164 | .fp-opt | color | `var(--g700)` | --g700=#394046 | texto |
| 165 | .fp-opt:hover | background | `var(--g50)` | --g50=#f9fafb | fundo · hover |
| 166 | .fp-opt input[type="checkbox"] | accent-color | `var(--orange)` | --orange=#e87722 | controle de formulário · formulário |
| 169 | .fp-airline-actions | border-bottom | `1px solid var(--g100)` | --g100=#f3f4f6 | borda |
| 170 | .fp-link | color | `var(--blue)` | --blue=#00a3e0 | texto · link |
| 174 | .fp-airline-logo | background | `var(--g50)` | --g50=#f9fafb | fundo |
| 176 | .fp-airline-price | color | `var(--g400)` | --g400=#9ca3af | texto · preço |
| 177 | .fp-empty | color | `var(--g400)` | --g400=#9ca3af | texto |
| 182 | .fp-airport-code | background | `var(--blue)` | --blue=#00a3e0 | fundo |
| 182 | .fp-airport-code | color | `var(--white)` | --white=#ffffff | texto |
| 184 | .fp-airport-count | color | `var(--g400)` | --g400=#9ca3af | texto |
| 187 | .fp-section | border-bottom | `1px solid var(--g100)` | --g100=#f3f4f6 | borda |
| 189 | .fp-section-title | color | `var(--g500)` | --g500=#6c757d | texto · título |
| 191 | .fp-range-val | color | `var(--orange)` | --orange=#e87722 | texto |
| 194 | .fp-dual-range input[type="range"]::-webkit-slider-thumb | background | `var(--orange)` | --orange=#e87722 | fundo · formulário |
| 194 | .fp-dual-range input[type="range"]::-webkit-slider-thumb | border | `2px solid var(--white)` | --white=#ffffff | borda · formulário |
| 194 | .fp-dual-range input[type="range"]::-webkit-slider-thumb | box-shadow | `0 1px 4px rgba(0,0,0,.2)` | rgba(0,0,0,.2) | sombra · formulário |
| 195 | .fp-dual-range input[type="range"]::-moz-range-thumb | background | `var(--orange)` | --orange=#e87722 | fundo · formulário |
| 195 | .fp-dual-range input[type="range"]::-moz-range-thumb | border | `2px solid var(--white)` | --white=#ffffff | borda · formulário |
| 195 | .fp-dual-range input[type="range"]::-moz-range-thumb | box-shadow | `0 1px 4px rgba(0,0,0,.2)` | rgba(0,0,0,.2) | sombra · formulário |
| 196 | .fp-dual-range input[type="range"]::-webkit-slider-runnable-track | background | `var(--g200)` | --g200=#e5e7eb | fundo · formulário |
| 197 | .fp-dual-range input[type="range"]::-moz-range-track | background | `var(--g200)` | --g200=#e5e7eb | fundo · formulário |
| 200 | .fp-single-range input[type="range"]::-webkit-slider-thumb | background | `var(--orange)` | --orange=#e87722 | fundo · formulário |
| 200 | .fp-single-range input[type="range"]::-webkit-slider-thumb | border | `2px solid var(--white)` | --white=#ffffff | borda · formulário |
| 200 | .fp-single-range input[type="range"]::-webkit-slider-thumb | box-shadow | `0 1px 4px rgba(0,0,0,.2)` | rgba(0,0,0,.2) | sombra · formulário |
| 201 | .fp-single-range input[type="range"]::-webkit-slider-runnable-track | background | `var(--g200)` | --g200=#e5e7eb | fundo · formulário |
| 202 | .fp-single-range input[type="range"]::-moz-range-thumb | background | `var(--orange)` | --orange=#e87722 | fundo · formulário |
| 202 | .fp-single-range input[type="range"]::-moz-range-thumb | border | `2px solid var(--white)` | --white=#ffffff | borda · formulário |
| 202 | .fp-single-range input[type="range"]::-moz-range-thumb | box-shadow | `0 1px 4px rgba(0,0,0,.2)` | rgba(0,0,0,.2) | sombra · formulário |
| 203 | .fp-single-range input[type="range"]::-moz-range-track | background | `var(--g200)` | --g200=#e5e7eb | fundo · formulário |
| 204 | .fp-price-label | color | `var(--g400)` | --g400=#9ca3af | texto · selo/chip, preço |
| 209 | .af-tag | background | `var(--orange-lt)` | --orange-lt=#fff3e8 | fundo · selo/chip |
| 209 | .af-tag | color | `var(--orange)` | --orange=#e87722 | texto · selo/chip |
| 210 | .af-tag button | color | `var(--orange)` | --orange=#e87722 | texto · botão, selo/chip |
| 213 | .results-info | color | `var(--g500)` | --g500=#6c757d | texto · dica/info |
| 217 | .flight-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 217 | .flight-card | box-shadow | `0 1px 2px rgba(0,0,0,.06)` | rgba(0,0,0,.06) | sombra · card |
| 217 | .flight-card | border | `1px solid var(--g200)` | --g200=#e5e7eb | borda · card |
| 218 | .flight-card:hover | border-color | `var(--g300)` | --g300=#d1d5db | borda · card, hover |
| 223 | .fc-seg+.fc-seg | border-top | `1px dashed var(--g200)` | --g200=#e5e7eb | borda |
| 224 | .fc-time | color | `var(--g900)` | --g900=#1a1d21 | texto |
| 225 | .fc-airport | color | `var(--g500)` | --g500=#6c757d | texto |
| 227 | .fc-dur | color | `var(--g500)` | --g500=#6c757d | texto |
| 228 | .fc-line-bar | background | `var(--g200)` | --g200=#e5e7eb | fundo |
| 229 | .fc-line-bar::before,.fc-line-bar::after | background | `var(--g400)` | --g400=#9ca3af | fundo |
| 233 | .fc-stops.s0 | color | `var(--green)` | --green=#0d9f6e | texto |
| 233 | .fc-stops.s1 | color | `var(--orange)` | --orange=#e87722 | texto |
| 233 | .fc-stops.s2 | color | `#DC2626` | #dc2626 | texto |
| 234 | .fc-stop-via | color | `var(--g400)` | --g400=#9ca3af | texto |
| 236 | .fc-al-logo | background | `var(--g50)` | --g50=#f9fafb | fundo |
| 237 | .fc-al-name | color | `var(--g400)` | --g400=#9ca3af | texto |
| 240 | .fc-day-diff | color | `var(--orange)` | --orange=#e87722 | texto · formulário |
| 243 | .fc-baggage | color | `var(--g500)` | --g500=#6c757d | texto |
| 246 | .fc-bag-yes | color | `var(--green)` | --green=#0d9f6e | texto |
| 247 | .fc-bag-no | color | `var(--g400)` | --g400=#9ca3af | texto |
| 250 | .fc-currency-warn | color | `#B45309` | #b45309 | texto |
| 254 | .fc-price-panel | background | `var(--g50)` | --g50=#f9fafb | fundo · preço |
| 254 | .fc-price-panel | border-left | `1px solid var(--g200)` | --g200=#e5e7eb | borda · preço |
| 255 | .fc-price | color | `var(--g900)` | --g900=#1a1d21 | texto · preço |
| 256 | .fc-price-lbl | color | `var(--g400)` | --g400=#9ca3af | texto · preço |
| 257 | .fc-gate | color | `var(--g500)` | --g500=#6c757d | texto |
| 258 | .fc-gate-more | background | `var(--blue-lt)` | --blue-lt=#e8f7fd | fundo |
| 258 | .fc-gate-more | color | `var(--blue)` | --blue=#00a3e0 | texto |
| 259 | .fc-book | background | `var(--orange)` | --orange=#e87722 | fundo |
| 259 | .fc-book | color | `var(--white)` | --white=#ffffff | texto |
| 260 | .fc-book:hover | background | `var(--orange-dk)` | --orange-dk=#d06a1d | fundo · hover |
| 260 | .fc-book:hover | box-shadow | `0 4px 12px rgba(232,119,34,.3)` | rgba(232,119,34,.3) | sombra · hover |
| 264 | .fc-more-toggle | border-top | `1px solid var(--g100)` | --g100=#f3f4f6 | borda |
| 265 | .fc-more-btn | color | `var(--blue)` | --blue=#00a3e0 | texto · botão |
| 266 | .fc-more-btn:hover | background | `var(--blue-lt)` | --blue-lt=#e8f7fd | fundo · botão, hover |
| 270 | .fc-mo-row:hover | background | `var(--g50)` | --g50=#f9fafb | fundo · hover |
| 271 | .fc-mo-gate | color | `var(--g700)` | --g700=#394046 | texto |
| 272 | .fc-mo-cur-warn | color | `#B45309` | #b45309 | texto |
| 273 | .fc-mo-price | color | `var(--g900)` | --g900=#1a1d21 | texto · preço |
| 274 | .fc-mo-book | background | `var(--white)` | --white=#ffffff | fundo |
| 274 | .fc-mo-book | color | `var(--orange)` | --orange=#e87722 | texto |
| 274 | .fc-mo-book | border | `1.5px solid var(--orange)` | --orange=#e87722 | borda |
| 275 | .fc-mo-book:hover | background | `var(--orange)` | --orange=#e87722 | fundo · hover |
| 275 | .fc-mo-book:hover | color | `var(--white)` | --white=#ffffff | texto · hover |
| 279 | .btn-load-more | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 279 | .btn-load-more | color | `var(--g600)` | --g600=#525960 | texto · botão |
| 279 | .btn-load-more | border | `1px solid var(--g200)` | --g200=#e5e7eb | borda · botão |
| 280 | .btn-load-more:hover | background | `var(--g50)` | --g50=#f9fafb | fundo · botão, hover |
| 280 | .btn-load-more:hover | border-color | `var(--g300)` | --g300=#d1d5db | borda · botão, hover |
| 282 | .back-cta p | color | `var(--g500)` | --g500=#6c757d | texto · botão |
| 284 | .footer | color | `var(--g400)` | --g400=#9ca3af | texto · rodapé |
| 284 | .footer | border-top | `1px solid var(--g200)` | --g200=#e5e7eb | borda · rodapé |
| 284 | .footer | background | `var(--white)` | --white=#ffffff | fundo · rodapé |
| 287 | .flatpickr-day.selected,.flatpickr-day.startRange,.flatpickr-day.endRange | background | `var(--orange)!important` | --orange=#e87722 | fundo · selecionado, formulário |
| 287 | .flatpickr-day.selected,.flatpickr-day.startRange,.flatpickr-day.endRange | border-color | `var(--orange)!important` | --orange=#e87722 | borda · selecionado, formulário |
| 288 | .fp-footer | border-top | `1px solid var(--g200)` | --g200=#e5e7eb | borda · rodapé |
| 289 | .fp-footer-hint | color | `var(--g500)` | --g500=#6c757d | texto · rodapé, dica/info |
| 291 | .fp-footer button | border | `2px solid var(--orange)` | --orange=#e87722 | borda · botão, rodapé |
| 291 | .fp-footer button | background | `var(--white)` | --white=#ffffff | fundo · botão, rodapé |
| 291 | .fp-footer button | color | `var(--orange)` | --orange=#e87722 | texto · botão, rodapé |
| 293 | .flatpickr-day.inRange | background | `rgba(232,119,34,.1)!important` | rgba(232,119,34,.1) | fundo · formulário |
| 293 | .flatpickr-day.inRange | border-color | `rgba(232,119,34,.1)!important` | rgba(232,119,34,.1) | borda · formulário |
| 296 | .filter-overlay | background | `rgba(0,0,0,.3)` | rgba(0,0,0,.3) | fundo |
| 301 | .searching-banner-inner | background | `linear-gradient(135deg,#FFF3E0,#FFF8E1)` | #fff3e0, #fff8e1 | fundo |
| 301 | .searching-banner-inner | border | `1px solid #FFE0B2` | #ffe0b2 | borda |
| 301 | .searching-banner-inner | color | `#E65100` | #e65100 | texto |
| 302 | .searching-banner-pulse | background | `#E87722` | #e87722 | fundo |
| 307 | @keyframes priceFlash » 50% | color | `#2E7D32` | #2e7d32 | texto · preço |
| 309 | @keyframes cardHighlight » 0% | box-shadow | `0 0 0 0 rgba(232,119,34,.5)` | rgba(232,119,34,.5) | sombra · card |
| 309 | @keyframes cardHighlight » 40% | box-shadow | `0 0 0 4px rgba(232,119,34,.3)` | rgba(232,119,34,.3) | sombra · card |
| 312 | .sf-ac-loading | color | `var(--g400)` | --g400=#9ca3af | texto |
| 313 | .sf-ac-error | color | `#DC2626` | #dc2626 | texto · erro/aviso |
| 313 | .sf-ac-error | background | `#FEF2F2` | #fef2f2 | fundo · erro/aviso |
| 328 | @media(max-width:768px) » .fc-price-panel | border-top | `1px solid var(--g200)` | --g200=#e5e7eb | borda · preço |
| 360 | .hero-section | background | `linear-gradient(135deg, var(--orange-primary) 0%, #F59E42 100%)` | #f59e42 | fundo · header/topo |
| 374 | .hero-section::before | background | `rgba(255, 255, 255, 0.08)` | rgba(255,255,255,0.08) | fundo · header/topo |
| 387 | .hero-avatar | filter | `drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))` | rgba(0,0,0,0.2) | filter · header/topo |
| 394 | .hero-section h1 | color | `var(--white)` | --white=#ffffff | texto · header/topo, título |
| 400 | .hero-section p | color | `rgba(255, 255, 255, 0.9)` | rgba(255,255,255,0.9) | texto · header/topo |
| 420 | .results-last-update | color | `#8a8a8a` | #8a8a8a | texto |

## `public/assets/js/voos.js` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 166 | (style inline / JS) | color | `: '<div style="padding:12px;color:#999;font-size:13px">Nenhum resultado</div>';` | #999999 | texto |

## `public/vai-e-vem.html` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 9 |  | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |

## `public/assets/css/vai-e-vem.css` (68 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 20 | .hero-avatar-circle | border | `3px solid rgba(255, 255, 255, 0.9)` | rgba(255,255,255,0.9) | borda · header/topo |
| 21 | .hero-avatar-circle | background | `#FFF6EC` | #fff6ec | fundo · header/topo |
| 22 | .hero-avatar-circle | box-shadow | `0 4px 14px rgba(0, 0, 0, 0.18)` | rgba(0,0,0,0.18) | sombra · header/topo |
| 46 | .persona-chip | background | `#FFFFFF` | #ffffff | fundo · selo/chip |
| 47 | .persona-chip | border | `1px solid rgba(33, 39, 42, 0.22)` | rgba(33,39,42,0.22) | borda · selo/chip |
| 48 | .persona-chip | color | `#21272A` | #21272a | texto · selo/chip |
| 67 | .dia-chip | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · selo/chip |
| 69 | .dia-chip | background | `var(--white)` | --white=#ffffff | fundo · selo/chip |
| 80 | .dia-chip:hover | border-color | `var(--orange)` | --orange=#e87722 | borda · selo/chip, hover |
| 81 | .dia-chip:hover | background | `var(--orange-light)` | --orange-light=#fff3e8 | fundo · selo/chip, hover |
| 85 | .dia-chip.active | border-color | `var(--orange)` | --orange=#e87722 | borda · selecionado, selo/chip |
| 86 | .dia-chip.active | background | `var(--orange)` | --orange=#e87722 | fundo · selecionado, selo/chip |
| 87 | .dia-chip.active | color | `var(--white)` | --white=#ffffff | texto · selecionado, selo/chip |
| 92 | .dias-hint | color | `#666` | #666666 | texto · dica/info |
| 93 | .dias-hint | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · dica/info |
| 113 | .mes-chip | border | `2px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · selo/chip |
| 115 | .mes-chip | background | `var(--white)` | --white=#ffffff | fundo · selo/chip |
| 128 | .mes-chip:hover | border-color | `var(--blue)` | --blue=#00a3e0 | borda · selo/chip, hover |
| 129 | .mes-chip:hover | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · selo/chip, hover |
| 133 | .mes-chip.active | border-color | `var(--blue)` | --blue=#00a3e0 | borda · selecionado, selo/chip |
| 134 | .mes-chip.active | background | `var(--blue)` | --blue=#00a3e0 | fundo · selecionado, selo/chip |
| 135 | .mes-chip.active | color | `var(--white)` | --white=#ffffff | texto · selecionado, selo/chip |
| 142 | .dia-chip:focus-visible, .mes-chip:focus-visible, .currency-chip:focus-visible | outline | `3px solid var(--orange-dark)` | --orange-dark=#d66a1a | contorno/foco · selo/chip, foco |
| 159 | .badge-barato | background | `var(--green-light)` | --green-light=#e8f8f0 | fundo · selo/chip |
| 160 | .badge-barato | color | `var(--green-dark)` | --green-dark=#27ae60 | texto · selo/chip |
| 165 | .badge-barato::before | color | `var(--green)` | --green=#2ecc71 | texto · selo/chip |
| 169 | .badge-normal | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · selo/chip |
| 170 | .badge-normal | color | `var(--blue-dark)` | --blue-dark=#0091cc | texto · selo/chip |
| 175 | .badge-normal::before | color | `var(--blue)` | --blue=#00a3e0 | texto · selo/chip |
| 179 | .badge-caro | background | `#FDEDEB` | #fdedeb | fundo · selo/chip |
| 180 | .badge-caro | color | `var(--red)` | --red=#e74c3c | texto · selo/chip |
| 185 | .badge-caro::before | color | `var(--red)` | --red=#e74c3c | texto · selo/chip |
| 196 | .legenda-classes | background | `var(--white)` | --white=#ffffff | fundo |
| 197 | .legenda-classes | border | `1px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda |
| 202 | .legenda-classes | color | `#555` | #555555 | texto |
| 208 | .legenda-titulo | color | `#555` | #555555 | texto · título |
| 212 | .legenda-titulo strong | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 229 | .tripinha-escolha | background | `var(--white)` | --white=#ffffff | fundo · Tripinha |
| 231 | .tripinha-escolha | border | `1px dashed var(--orange)` | --orange=#e87722 | borda · Tripinha |
| 237 | .escolha-badge | color | `var(--orange)` | --orange=#e87722 | texto · selo/chip |
| 250 | .escolha-preco | color | `var(--green-dark)` | --green-dark=#27ae60 | texto · preço |
| 256 | .escolha-motivo | color | `#666` | #666666 | texto |
| 264 | .escolha-link | color | `var(--blue)` | --blue=#00a3e0 | texto · link |
| 276 | .feriado-tag | background | `rgba(255, 255, 255, 0.22)` | rgba(255,255,255,0.22) | fundo · selo/chip, feriado |
| 277 | .feriado-tag | border | `1px solid rgba(255, 255, 255, 0.5)` | rgba(255,255,255,0.5) | borda · selo/chip, feriado |
| 278 | .feriado-tag | color | `var(--white)` | --white=#ffffff | texto · selo/chip, feriado |
| 299 | .semanas-hint | color | `#666` | #666666 | texto · dica/info |
| 310 | .semana-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 311 | .semana-card | border | `1px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · card |
| 312 | .semana-card | border-left | `5px solid var(--gray-border)` | --gray-border=#e0e4e8 | borda · card |
| 319 | .semana-card.classe-barato | border-left-color | `var(--green)` | --green=#2ecc71 | borda · card |
| 323 | .semana-card.classe-normal | border-left-color | `var(--blue)` | --blue=#00a3e0 | borda · card |
| 327 | .semana-card.classe-caro | border-left-color | `var(--red)` | --red=#e74c3c | borda · card |
| 346 | .semana-feriado | color | `var(--orange-dark)` | --orange-dark=#d66a1a | texto · feriado |
| 347 | .semana-feriado | background | `var(--orange-light)` | --orange-light=#fff3e8 | fundo · feriado |
| 355 | .semana-desde | color | `#666` | #666666 | texto |
| 359 | .semana-desde strong | color | `var(--green-dark)` | --green-dark=#27ae60 | texto |
| 381 | .opcao-row | background | `var(--gray-light, #F5F7FA)` | #f5f7fa, --gray-light=#f5f7fa | fundo |
| 386 | .opcao-row:hover | background | `var(--blue-light)` | --blue-light=#e6f7ff | fundo · hover |
| 390 | .opcao-row.opcao-melhor | outline | `2px solid var(--green)` | --green=#2ecc71 | contorno/foco |
| 411 | .opcao-meta | color | `#888` | #888888 | texto |
| 431 | .opcao-link | background | `var(--blue)` | --blue=#00a3e0 | fundo · link |
| 432 | .opcao-link | color | `var(--white)` | --white=#ffffff | texto · link |
| 438 | .opcao-link:hover | background | `var(--blue-dark)` | --blue-dark=#0091cc | fundo · link, hover |
| 458 | @media (max-width: 768px) » .form-section .btn-submit | box-shadow | `0 6px 20px rgba(232, 119, 34, 0.45)` | rgba(232,119,34,0.45) | sombra · botão |
| 505 | .legenda-contexto | color | `#777` | #777777 | texto |
| 512 | .opcao-aviso | color | `#7a3c0d` | #7a3c0d | texto · erro/aviso |
| 513 | .opcao-aviso | background | `rgba(232, 119, 34, 0.1)` | rgba(232,119,34,0.1) | fundo · erro/aviso |

## `public/assets/js/vai-e-vem.js` (2 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 157 | (style inline / JS) | color | `results.innerHTML = '<div style="padding:12px;color:#666;font-size:13px;">Nenhuma cidade encontrada</div>';` | #666666 | texto |
| 589 | (style inline / JS) | background | `<img src="${logo}" alt="" style="width:24px;height:24px;border-radius:4px;background:#fff;" onerror="this.style.display` | #ffffff | fundo · erro/aviso |

## `api/escapadas-page.js` (2 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 125 | (style inline / JS) | style | `<p style="margin-top:16px;"><a href="/escapadas" style="color:#E87722;font-weight:600;">Ver escapadas de fim de semana</` | #e87722 | style · link |
| 180 | if (janelaExplicita) | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |

## `public/assets/css/escapadas.css` (35 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 25 | .dest-share-btn | background | `rgba(255, 255, 255, 0.92)` | rgba(255,255,255,0.92) | fundo · botão, compartilhar |
| 26 | .dest-share-btn | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão, compartilhar |
| 37 | .dest-share-btn:hover | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · botão, hover, compartilhar |
| 38 | .dest-share-btn:hover | color | `var(--white)` | --white=#ffffff | texto · botão, hover, compartilhar |
| 61 | .janela-chip | background | `var(--white)` | --white=#ffffff | fundo · selo/chip |
| 78 | .janela-chip.active | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · selecionado, selo/chip |
| 79 | .janela-chip.active | background | `#FFF4EB` | #fff4eb | fundo · selecionado, selo/chip |
| 86 | .janela-chip-rotulo | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 91 | .janela-chip-datas | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 97 | .janela-chip-preco | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip, preço |
| 102 | .janela-chip-preco-vazio | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip, preço |
| 108 | .janela-chip-feriado .janela-chip-rotulo | color | `#7B3FA0` | #7b3fa0 | texto · selo/chip, feriado |
| 112 | .janela-chip-feriado.active | border-color | `#7B3FA0` | #7b3fa0 | borda · selecionado, selo/chip, feriado |
| 113 | .janela-chip-feriado.active | background | `#F7F0FB` | #f7f0fb | fundo · selecionado, selo/chip, feriado |
| 117 | .janela-chip-feriado .janela-chip-preco | color | `#7B3FA0` | #7b3fa0 | texto · selo/chip, preço, feriado |
| 132 | .feriado-bar | background | `linear-gradient(135deg, #7B3FA0 0%, #9C5FC4 100%)` | #7b3fa0, #9c5fc4 | fundo · feriado |
| 133 | .feriado-bar | color | `var(--white)` | --white=#ffffff | texto · feriado |
| 145 | .feriado-bar-link | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · link, feriado |
| 146 | .feriado-bar-link | border | `1px solid rgba(255, 255, 255, 0.5)` | rgba(255,255,255,0.5) | borda · link, feriado |
| 147 | .feriado-bar-link | color | `var(--white)` | --white=#ffffff | texto · link, feriado |
| 157 | .feriado-bar-link:hover | background | `rgba(255, 255, 255, 0.35)` | rgba(255,255,255,0.35) | fundo · link, feriado, hover |
| 172 | .calendario-sub | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · formulário |
| 189 | .feriado-item | background | `var(--white)` | --white=#ffffff | fundo · feriado |
| 196 | .feriado-item-ativo | border-left | `4px solid #7B3FA0` | #7b3fa0 | borda · feriado |
| 204 | .feriado-item-data | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · feriado |
| 217 | .feriado-item-emenda | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · feriado |
| 223 | .feriado-item-dias | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · feriado |
| 228 | .feriado-item-link | background | `#F7F0FB` | #f7f0fb | fundo · link, feriado |
| 229 | .feriado-item-link | border | `1px solid #7B3FA0` | #7b3fa0 | borda · link, feriado |
| 230 | .feriado-item-link | color | `#7B3FA0` | #7b3fa0 | texto · link, feriado |
| 241 | .feriado-item-link:hover | background | `#7B3FA0` | #7b3fa0 | fundo · link, feriado, hover |
| 242 | .feriado-item-link:hover | color | `var(--white)` | --white=#ffffff | texto · link, feriado, hover |
| 251 | .horarios-aviso | color | `#6b6b6b` | #6b6b6b | texto · erro/aviso |
| 262 | .dest-aviso-viabilidade | color | `#7a3c0d` | #7a3c0d | texto · erro/aviso |
| 263 | .dest-aviso-viabilidade | background | `rgba(232, 119, 34, 0.1)` | rgba(232,119,34,0.1) | fundo · erro/aviso |

## `public/assets/js/escapadas-page.js` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 1023 | (style inline / JS) | background | `toast.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding` | #333333, #ffffff | fundo |

## `api/destinos-baratos-page.js` (2 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 116 | (style inline / JS) | style | `<p style="margin-top:16px;"><a href="/destinos-baratos" style="color:#E87722;font-weight:600;">Ver destinos baratos</a><` | #e87722 | style · link |
| 164 | : | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |

## `public/assets/css/discovery.css` (216 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 10 | :root | --orange-primary | `#E87722` | #e87722 | variável |
| 11 | :root | --orange-light | `#FF9A47` | #ff9a47 | variável |
| 12 | :root | --blue-secondary | `#00A3E0` | #00a3e0 | variável |
| 13 | :root | --green-success | `#4CAF50` | #4caf50 | variável |
| 14 | :root | --red-alert | `#F44336` | #f44336 | variável |
| 15 | :root | --gray-dark | `#21272A` | #21272a | variável |
| 16 | :root | --gray-medium | `#666` | #666666 | variável |
| 17 | :root | --gray-light | `#F5F5F5` | #f5f5f5 | variável |
| 18 | :root | --white | `#FFFFFF` | #ffffff | variável |
| 21 | :root | --shadow | `0 2px 8px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra |
| 22 | :root | --shadow-hover | `0 4px 16px rgba(0, 0, 0, 0.15)` | rgba(0,0,0,0.15) | sombra |
| 30 | body | background-color | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo |
| 31 | body | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 42 | .discovery-hero | background | `linear-gradient(135deg, var(--orange-primary) 0%, var(--orange-light) 100%)` | --orange-primary=#e87722, --orange-light=#ff9a47 | fundo · header/topo |
| 44 | .discovery-hero | color | `var(--white)` | --white=#ffffff | texto · header/topo |
| 59 | .hero-avatar | border | `3px solid rgba(255,255,255,0.4)` | rgba(255,255,255,0.4) | borda · header/topo |
| 87 | .city-search-box | background | `var(--white)` | --white=#ffffff | fundo |
| 91 | .city-search-box | box-shadow | `0 4px 16px rgba(0,0,0,0.15)` | rgba(0,0,0,0.15) | sombra |
| 96 | .city-search-icon | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto |
| 105 | #city-search-input | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · formulário |
| 112 | #city-search-input::placeholder | color | `#AAA` | #aaaaaa | texto · formulário |
| 122 | .city-search-clear | background | `#EFEFEF` | #efefef | fundo |
| 123 | .city-search-clear | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 136 | .city-suggestions | background | `var(--white)` | --white=#ffffff | fundo |
| 138 | .city-suggestions | box-shadow | `0 8px 32px rgba(0,0,0,0.18)` | rgba(0,0,0,0.18) | sombra |
| 151 | .suggestions-group-label | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 169 | .city-suggestion-item:hover | background | `#FFF3E8` | #fff3e8 | fundo · hover |
| 173 | .city-suggestion-item.active | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · selecionado |
| 174 | .city-suggestion-item.active | color | `var(--white)` | --white=#ffffff | texto · selecionado |
| 178 | .city-suggestion-item.active .suggestion-meta | color | `rgba(255,255,255,0.8)` | rgba(255,255,255,0.8) | texto · selecionado |
| 184 | .suggestion-name | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 194 | .suggestion-meta | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 199 | .suggestion-badge-auto | color | `var(--green-success)` | --green-success=#4caf50 | texto · selo/chip |
| 204 | .suggestion-manual | border-top | `1px solid #F0F0F0` | #f0f0f0 | borda |
| 208 | .suggestion-manual .suggestion-name | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto |
| 215 | .origin-selector | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 217 | .origin-selector | border-bottom | `1px solid #E8E8E8` | #e8e8e8 | borda · formulário |
| 239 | .origin-chip | border | `1.5px solid #E0E0E0` | #e0e0e0 | borda · selo/chip |
| 241 | .origin-chip | background | `var(--white)` | --white=#ffffff | fundo · selo/chip |
| 245 | .origin-chip | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 253 | .origin-chip:hover | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · selo/chip, hover |
| 254 | .origin-chip:hover | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip, hover |
| 258 | .origin-chip.active | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · selecionado, selo/chip |
| 259 | .origin-chip.active | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · selecionado, selo/chip |
| 260 | .origin-chip.active | color | `var(--white)` | --white=#ffffff | texto · selecionado, selo/chip |
| 265 | .origin-chip-more | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip |
| 266 | .origin-chip-more | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · selo/chip |
| 271 | .origin-chip-more:hover | background | `rgba(232, 119, 34, 0.08)` | rgba(232,119,34,0.08) | fundo · selo/chip, hover |
| 287 | .active-city-bar | background | `var(--white)` | --white=#ffffff | fundo · selecionado |
| 288 | .active-city-bar | border-bottom | `1px solid #EFEFEF` | #efefef | borda · selecionado |
| 297 | .active-city-info | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selecionado, dica/info |
| 303 | .active-city-info svg | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selecionado, dica/info |
| 317 | .badge-auto | background | `#E8F5E9` | #e8f5e9 | fundo · selo/chip |
| 318 | .badge-auto | color | `var(--green-success)` | --green-success=#4caf50 | texto · selo/chip |
| 322 | .badge-live | background | `#FFF3E0` | #fff3e0 | fundo · selo/chip |
| 323 | .badge-live | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip |
| 328 | .active-city-source | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selecionado |
| 341 | .tripinha-insight-bar | background | `linear-gradient(135deg, #FFF8F0 0%, #FFF3E8 100%)` | #fff8f0, #fff3e8 | fundo · Tripinha |
| 342 | .tripinha-insight-bar | border-bottom | `1px solid #F5E0CA` | #f5e0ca | borda · Tripinha |
| 349 | .insight-avatar | border | `2px solid var(--orange-primary)` | --orange-primary=#e87722 | borda |
| 356 | .insight-text | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 365 | .filters-section | background | `var(--white)` | --white=#ffffff | fundo |
| 366 | .filters-section | border-bottom | `1px solid #EFEFEF` | #efefef | borda |
| 376 | .smart-search-box | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo |
| 377 | .smart-search-box | border | `1.5px solid #E0E0E0` | #e0e0e0 | borda |
| 385 | .smart-search-box:focus-within | border-color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · foco |
| 386 | .smart-search-box:focus-within | background | `var(--white)` | --white=#ffffff | fundo · foco |
| 387 | .smart-search-box:focus-within | box-shadow | `0 0 0 3px rgba(0, 163, 224, 0.1)` | rgba(0,163,224,0.1) | sombra · foco |
| 396 | #smart-search-input | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · formulário |
| 403 | #smart-search-input::placeholder | color | `#AAA` | #aaaaaa | texto · formulário |
| 413 | .smart-search-btn | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · botão |
| 414 | .smart-search-btn | color | `var(--white)` | --white=#ffffff | texto · botão |
| 422 | .smart-search-btn:hover | background | `#008cc0` | #008cc0 | fundo · botão, hover |
| 431 | .smart-search-clear | background | `#E0E0E0` | #e0e0e0 | fundo |
| 432 | .smart-search-clear | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 439 | .smart-search-clear:hover | background | `#CCC` | #cccccc | fundo · hover |
| 444 | .search-spinner | border | `2.5px solid rgba(255,255,255,0.3)` | rgba(255,255,255,0.3) | borda |
| 445 | .search-spinner | border-top-color | `var(--white)` | --white=#ffffff | borda |
| 456 | .search-feedback | background | `#E8F6FF` | #e8f6ff | fundo |
| 459 | .search-feedback | color | `#0077A8` | #0077a8 | texto |
| 468 | .feedback-clear | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto |
| 497 | .filter-separator | background | `#DDD` | #dddddd | fundo |
| 504 | .filter-chip | border | `1.5px solid #E0E0E0` | #e0e0e0 | borda · selo/chip |
| 506 | .filter-chip | background | `var(--white)` | --white=#ffffff | fundo · selo/chip |
| 509 | .filter-chip | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 516 | .filter-chip:hover | border-color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · selo/chip, hover |
| 517 | .filter-chip:hover | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · selo/chip, hover |
| 521 | .filter-chip.active | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · selecionado, selo/chip |
| 522 | .filter-chip.active | border-color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · selecionado, selo/chip |
| 523 | .filter-chip.active | color | `var(--white)` | --white=#ffffff | texto · selecionado, selo/chip |
| 527 | .filter-chip[data-tipo="preco"].active | background | `var(--green-success)` | --green-success=#4caf50 | fundo · selecionado, selo/chip, preço, dica/info |
| 528 | .filter-chip[data-tipo="preco"].active | border-color | `var(--green-success)` | --green-success=#4caf50 | borda · selecionado, selo/chip, preço, dica/info |
| 532 | .filter-chip[data-tipo="escopo"].active | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · selecionado, selo/chip, dica/info |
| 533 | .filter-chip[data-tipo="escopo"].active | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · selecionado, selo/chip, dica/info |
| 551 | .stat-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 560 | .stat-label | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip |
| 570 | .stat-value | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 575 | .stat-detail | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 580 | .stat-variation.up | color | `var(--red-alert)` | --red-alert=#f44336 | texto · variação |
| 581 | .stat-variation.down | color | `var(--green-success)` | --green-success=#4caf50 | texto · variação |
| 582 | .stat-variation.stable | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · variação |
| 584 | .stat-card-drop | border | `1.5px solid #C8E6C9` | #c8e6c9 | borda · variação, card |
| 584 | .stat-card-drop | background | `#F4FBF4` | #f4fbf4 | fundo · variação, card |
| 585 | .stat-value-drop | color | `var(--green-success)` | --green-success=#4caf50 | texto · variação |
| 604 | .quedas-title | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · variação, título |
| 607 | .quedas-sub | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · variação |
| 627 | .queda-card | background | `var(--white)` | --white=#ffffff | fundo · variação, card |
| 628 | .queda-card | border | `1.5px solid #C8E6C9` | #c8e6c9 | borda · variação, card |
| 640 | .queda-card:hover | border-color | `var(--green-success)` | --green-success=#4caf50 | borda · variação, card, hover |
| 644 | .queda-badge | background | `var(--green-success)` | --green-success=#4caf50 | fundo · selo/chip, variação |
| 645 | .queda-badge | color | `var(--white)` | --white=#ffffff | texto · selo/chip, variação |
| 656 | .queda-nome | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · variação |
| 659 | .queda-precos | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · preço, variação |
| 661 | .queda-precos strong | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · preço, variação |
| 663 | .queda-datas | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · variação |
| 675 | .tripinha-pick-card | background | `linear-gradient(135deg, #FFF8F0 0%, #FFF3E8 100%)` | #fff8f0, #fff3e8 | fundo · Tripinha, card |
| 676 | .tripinha-pick-card | border | `1.5px solid #F5D5B8` | #f5d5b8 | borda · Tripinha, card |
| 686 | .tripinha-pick-card:hover | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · Tripinha, card, hover |
| 693 | .pick-avatar | border | `2px solid var(--orange-primary)` | --orange-primary=#e87722 | borda |
| 708 | .pick-label | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip |
| 717 | .pick-destino | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 720 | .pick-destino strong | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto |
| 722 | .pick-datas | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 724 | .pick-motivo | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 728 | .pick-arrow | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto |
| 755 | .section-title | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 776 | .sort-select | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · formulário |
| 777 | .sort-select | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 778 | .sort-select | border | `1.5px solid #E0E0E0` | #e0e0e0 | borda · formulário |
| 786 | .sort-select:focus | border-color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · formulário, foco |
| 790 | .section-count | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 791 | .section-count | background | `#EFEFEF` | #efefef | fundo |
| 809 | .dest-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 836 | .dest-item | background | `var(--white)` | --white=#ffffff | fundo |
| 852 | .dest-acoes | border-top | `1px solid rgba(33, 39, 42, 0.1)` | rgba(33,39,42,0.1) | borda |
| 864 | .dest-acao | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 866 | .dest-acao | text-decoration-color | `var(--orange-primary)` | --orange-primary=#e87722 | text-decoration-color |
| 870 | .dest-acao + .dest-acao | border-left | `1px solid rgba(33, 39, 42, 0.1)` | rgba(33,39,42,0.1) | borda |
| 871 | .dest-acao:hover | background | `rgba(232, 119, 34, 0.08)` | rgba(232,119,34,0.08) | fundo · hover |
| 872 | .dest-acao:focus-visible | outline | `3px solid var(--blue-secondary)` | --blue-secondary=#00a3e0 | contorno/foco · foco |
| 891 | .dest-rank | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo |
| 892 | .dest-rank | color | `var(--white)` | --white=#ffffff | texto |
| 903 | .dest-badge-international | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · selo/chip |
| 904 | .dest-badge-international | color | `var(--white)` | --white=#ffffff | texto · selo/chip |
| 915 | .dest-badge-drop | background | `var(--green-success)` | --green-success=#4caf50 | fundo · selo/chip, variação |
| 916 | .dest-badge-drop | color | `var(--white)` | --white=#ffffff | texto · selo/chip, variação |
| 937 | .dest-name | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 941 | .dest-country | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 949 | .dest-tag | background | `#F0F7FF` | #f0f7ff | fundo · selo/chip |
| 950 | .dest-tag | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · selo/chip |
| 960 | .dest-dates | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 964 | .dest-dates svg | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto |
| 970 | .dest-price-label | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · selo/chip, preço |
| 976 | .dest-price | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · preço |
| 981 | .dest-price-variation.down | color | `var(--green-success)` | --green-success=#4caf50 | texto · preço, variação |
| 982 | .dest-price-variation.up | color | `var(--red-alert)` | --red-alert=#f44336 | texto · preço, variação |
| 984 | .dest-duration | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 985 | .dest-duration strong | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 991 | .discovery-cta | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 1005 | .discovery-cta h2 | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão, título |
| 1011 | .discovery-cta p | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · botão |
| 1020 | .cta-button | background | `linear-gradient(135deg, var(--orange-primary), var(--orange-light))` | --orange-primary=#e87722, --orange-light=#ff9a47 | fundo · botão |
| 1021 | .cta-button | color | `var(--white)` | --white=#ffffff | texto · botão |
| 1035 | .cta-button:hover | box-shadow | `0 4px 12px rgba(232, 119, 34, 0.4)` | rgba(232,119,34,0.4) | sombra · botão, hover |
| 1039 | .cta-button.secondary | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 1040 | .cta-button.secondary | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · botão |
| 1041 | .cta-button.secondary | border | `2px solid var(--orange-primary)` | --orange-primary=#e87722 | borda · botão |
| 1053 | .share-fab-discovery | background | `linear-gradient(135deg, var(--orange-primary), var(--blue-secondary))` | --orange-primary=#e87722, --blue-secondary=#00a3e0 | fundo · compartilhar |
| 1054 | .share-fab-discovery | color | `var(--white)` | --white=#ffffff | texto · compartilhar |
| 1056 | .share-fab-discovery | box-shadow | `0 4px 12px rgba(0,0,0,0.25)` | rgba(0,0,0,0.25) | sombra · compartilhar |
| 1067 | .share-overlay | background | `rgba(0,0,0,0.5)` | rgba(0,0,0,0.5) | fundo · compartilhar |
| 1073 | .share-modal | background | `var(--white)` | --white=#ffffff | fundo · compartilhar |
| 1109 | .share-btn.whatsapp | background | `#25D366` | #25d366 | fundo · botão, compartilhar |
| 1109 | .share-btn.whatsapp | color | `white` | #ffffff | texto · botão, compartilhar |
| 1110 | .share-btn.telegram | background | `#0088cc` | #0088cc | fundo · botão, compartilhar |
| 1110 | .share-btn.telegram | color | `white` | #ffffff | texto · botão, compartilhar |
| 1111 | .share-btn.twitter | background | `#000` | #000000 | fundo · botão, compartilhar |
| 1111 | .share-btn.twitter | color | `white` | #ffffff | texto · botão, compartilhar |
| 1112 | .share-btn.copy | background | `#E0E0E0` | #e0e0e0 | fundo · botão, compartilhar |
| 1112 | .share-btn.copy | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão, compartilhar |
| 1116 | .share-preview | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo · compartilhar |
| 1120 | .share-preview | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · compartilhar |
| 1125 | .share-preview | border | `1px solid #E8E8E8` | #e8e8e8 | borda · compartilhar |
| 1138 | .discovery-loading .spinner | border | `4px solid #E0E0E0` | #e0e0e0 | borda |
| 1139 | .discovery-loading .spinner | border-top-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda |
| 1147 | .discovery-loading p | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 1152 | .discovery-empty p | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 1169 | .other-cities summary | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto |
| 1194 | .other-cities-group h4 | color | `var(--gray-medium)` | --gray-medium=#666666 | texto |
| 1210 | .other-cities-list a | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · link |
| 1216 | .other-cities-list a:hover, .other-cities-list a[aria-current="page"] | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selecionado, link, hover |
| 1227 | .discovery-footer | color | `var(--gray-medium)` | --gray-medium=#666666 | texto · rodapé |
| 1255 | .dest-via-aeroporto | color | `#6b6b6b` | #6b6b6b | texto |
| 1282 | .airport-disclosure | color | `#6b7280` | #6b7280 | texto |
| 1287 | .airport-disclosure .ad-trecho | color | `#4b5563` | #4b5563 | texto |
| 1292 | .airport-disclosure .ad-compartilhado, .airport-disclosure .ad-deslocamento | color | `#7a3c0d` | #7a3c0d | texto · compartilhar |
| 1298 | .airport-disclosure .ad-fonte, .source-attribution | color | `#E87722` | #e87722 | texto |
| 1308 | .info-nao-verificada | color | `#6b7280` | #6b7280 | texto · dica/info |
| 1312 | .info-nao-verificada-tag | background | `#f3f4f6` | #f3f4f6 | fundo · selo/chip, dica/info |
| 1313 | .info-nao-verificada-tag | border | `1px solid #d1d5db` | #d1d5db | borda · selo/chip, dica/info |
| 1318 | .info-nao-verificada-tag | color | `#4b5563` | #4b5563 | texto · selo/chip, dica/info |
| 1323 | .data-freshness | color | `#6b7280` | #6b7280 | texto |
| 1336 | .nao-recomendados-details | border | `1px solid #e5e7eb` | #e5e7eb | borda |
| 1338 | .nao-recomendados-details | background | `#fafafa` | #fafafa | fundo |
| 1347 | .nao-recomendados-summary | color | `#4b5563` | #4b5563 | texto |
| 1356 | .nao-recomendados-summary:focus-visible | outline | `3px solid #E87722` | #e87722 | contorno/foco · foco |
| 1362 | .nao-recomendados-count | background | `#e5e7eb` | #e5e7eb | fundo |
| 1366 | .nao-recomendados-count | color | `#374151` | #374151 | texto |
| 1373 | .nao-recomendados-aviso | color | `#6b7280` | #6b7280 | texto · erro/aviso |
| 1382 | .nao-recomendado-motivo, .dest-aviso-viabilidade | color | `#92400e` | #92400e | texto · erro/aviso |
| 1383 | .nao-recomendado-motivo, .dest-aviso-viabilidade | background | `#fef3c7` | #fef3c7 | fundo · erro/aviso |
| 1393 | .dest-nao-recomendado-tag | color | `#92400e` | #92400e | texto · selo/chip |
| 1394 | .dest-nao-recomendado-tag | background | `#fef3c7` | #fef3c7 | fundo · selo/chip |
| 1395 | .dest-nao-recomendado-tag | border | `1px solid #fcd34d` | #fcd34d | borda · selo/chip |
| 1408 | .janela-omitida-aviso | color | `#6b7280` | #6b7280 | texto · erro/aviso |
| 1433 | a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible, textarea | outline | `3px solid #E87722` | #e87722 | contorno/foco · botão, link, formulário, foco |

## `public/assets/js/discovery-page.js` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 1599 | (style inline / JS) | background | `toast.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding` | #333333, #ffffff | fundo |

## `public/roteiro-viagem.html` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 8 |  | meta theme-color | `<meta name="theme-color" content="#00A3E0">` | #00a3e0 | texto |

## `public/assets/css/roteiro-viagem.css` (198 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 8 | :root | --orange-primary | `#E87722` | #e87722 | variável |
| 9 | :root | --blue-secondary | `#00A3E0` | #00a3e0 | variável |
| 10 | :root | --gray-dark | `#21272A` | #21272a | variável |
| 11 | :root | --gray-light | `#F5F5F5` | #f5f5f5 | variável |
| 12 | :root | --gray-medium | `#E0E0E0` | #e0e0e0 | variável |
| 13 | :root | --white | `#FFFFFF` | #ffffff | variável |
| 17 | :root | --shadow | `0 2px 8px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra |
| 18 | :root | --shadow-hover | `0 4px 16px rgba(0, 0, 0, 0.15)` | rgba(0,0,0,0.15) | sombra |
| 20 | :root | --green-tag | `#43A047` | #43a047 | variável |
| 21 | :root | --purple-tag | `#7E57C2` | #7e57c2 | variável |
| 22 | :root | --red-tag | `#E53935` | #e53935 | variável |
| 23 | :root | --teal-tag | `#00897B` | #00897b | variável |
| 34 | body | background-color | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo |
| 35 | body | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 50 | .hero-section | background | `linear-gradient(135deg, var(--blue-secondary) 0%, #33B5E5 100%)` | #33b5e5, --blue-secondary=#00a3e0 | fundo · header/topo |
| 64 | .hero-section::before | background | `rgba(255, 255, 255, 0.08)` | rgba(255,255,255,0.08) | fundo · header/topo |
| 77 | .hero-avatar | filter | `drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))` | rgba(0,0,0,0.2) | filter · header/topo |
| 84 | .hero-section h1 | color | `var(--white)` | --white=#ffffff | texto · header/topo, título |
| 90 | .hero-section p | color | `rgba(255, 255, 255, 0.9)` | rgba(255,255,255,0.9) | texto · header/topo |
| 112 | .roteiro-form | background | `var(--white)` | --white=#ffffff | fundo |
| 127 | .form-group label | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 133 | .hint | color | `#666` | #666666 | texto · dica/info |
| 144 | .text-input, .time-input | border | `2px solid var(--gray-medium)` | --gray-medium=#e0e0e0 | borda · formulário |
| 149 | .text-input, .time-input | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 155 | .text-input:focus, .time-input:focus | border-color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · formulário, foco |
| 156 | .text-input:focus, .time-input:focus | box-shadow | `0 0 0 3px rgba(0, 163, 224, 0.12)` | rgba(0,163,224,0.12) | sombra · formulário, foco |
| 168 | .time-field label | color | `#555` | #555555 | texto · selo/chip, formulário |
| 184 | .destino-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 185 | .destino-card | border | `2px solid var(--gray-medium)` | --gray-medium=#e0e0e0 | borda · card |
| 203 | .destino-card-header | background | `linear-gradient(135deg, rgba(0, 163, 224, 0.08) 0%, rgba(0, 163, 224, 0.03) 100%)` | rgba(0,163,224,0.08), rgba(0,163,224,0.03) | fundo · header/topo, card |
| 204 | .destino-card-header | border-bottom | `1px solid var(--gray-medium)` | --gray-medium=#e0e0e0 | borda · header/topo, card |
| 211 | .destino-card-badge | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · selo/chip, card |
| 212 | .destino-card-badge | color | `var(--white)` | --white=#ffffff | texto · selo/chip, card |
| 226 | .destino-card-title | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título, card |
| 236 | .destino-card-remove | color | `#999` | #999999 | texto · card |
| 244 | .destino-card-remove:hover | background | `rgba(229, 57, 53, 0.1)` | rgba(229,57,53,0.1) | fundo · card, hover |
| 245 | .destino-card-remove:hover | color | `var(--red-tag)` | --red-tag=#e53935 | texto · card, hover |
| 255 | .destino-card-body .form-group label | color | `#555` | #555555 | texto · selo/chip, card |
| 270 | .btn-adicionar-destino | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 271 | .btn-adicionar-destino | border | `2px dashed var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · botão |
| 276 | .btn-adicionar-destino | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · botão |
| 282 | .btn-adicionar-destino:hover | background | `rgba(0, 163, 224, 0.06)` | rgba(0,163,224,0.06) | fundo · botão, hover |
| 283 | .btn-adicionar-destino:hover | border-color | `#0090C7` | #0090c7 | borda · botão, hover |
| 310 | .btn-option | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 311 | .btn-option | border | `2px solid var(--gray-medium)` | --gray-medium=#e0e0e0 | borda · botão |
| 331 | .btn-option .text | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão |
| 336 | .btn-option small | color | `#888` | #888888 | texto · botão |
| 340 | .btn-option:hover | border-color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · botão, hover |
| 341 | .btn-option:hover | background-color | `#F0FAFF` | #f0faff | fundo · botão, hover |
| 347 | .btn-option.active | border-color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · botão, selecionado |
| 348 | .btn-option.active | background-color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · botão, selecionado |
| 352 | .btn-option.active .text | color | `var(--white)` | --white=#ffffff | texto · botão, selecionado |
| 357 | .btn-option.active small | color | `rgba(255, 255, 255, 0.85)` | rgba(255,255,255,0.85) | texto · botão, selecionado |
| 380 | .multi-select .btn-option.active::after | color | `var(--white)` | --white=#ffffff | texto · botão, selecionado, formulário |
| 381 | .multi-select .btn-option.active::after | background | `rgba(0, 0, 0, 0.15)` | rgba(0,0,0,0.15) | fundo · botão, selecionado, formulário |
| 403 | .familia-item | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo |
| 420 | .familia-label strong | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selo/chip |
| 426 | .familia-label small | color | `#888` | #888888 | texto · selo/chip |
| 440 | .btn-number-sm | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · botão |
| 441 | .btn-number-sm | color | `var(--white)` | --white=#ffffff | texto · botão |
| 452 | .btn-number-sm:hover | background | `#0090C7` | #0090c7 | fundo · botão, hover |
| 464 | .number-input-compact input | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · formulário |
| 472 | .number-input | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo · formulário |
| 482 | .btn-number | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · botão |
| 483 | .btn-number | color | `var(--white)` | --white=#ffffff | texto · botão |
| 493 | .btn-number:hover | background | `#0090C7` | #0090c7 | fundo · botão, hover |
| 503 | #num-pessoas-roteiro | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 509 | .familia-hint | color | `var(--blue-secondary) !important` | --blue-secondary=#00a3e0 | texto · dica/info |
| 522 | .observacoes-briefing | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo |
| 524 | .observacoes-briefing | border-left | `3px solid var(--orange-primary)` | --orange-primary=#e87722 | borda |
| 532 | .briefing-item | color | `#555` | #555555 | texto |
| 544 | .briefing-item strong | color | `var(--gray-dark)` | --gray-dark=#21272a | texto |
| 550 | .observacoes-textarea | border | `2px solid var(--gray-medium)` | --gray-medium=#e0e0e0 | borda · formulário |
| 555 | .observacoes-textarea | background | `var(--white)` | --white=#ffffff | fundo · formulário |
| 560 | .observacoes-textarea | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · formulário |
| 564 | .observacoes-textarea::placeholder | color | `#aaa` | #aaaaaa | texto · formulário |
| 571 | .observacoes-textarea:focus | border-color | `var(--orange-primary)` | --orange-primary=#e87722 | borda · formulário, foco |
| 572 | .observacoes-textarea:focus | box-shadow | `0 0 0 3px rgba(232, 119, 34, 0.12)` | rgba(232,119,34,0.12) | sombra · formulário, foco |
| 578 | .observacoes-counter | color | `#999` | #999999 | texto |
| 584 | .observacoes-counter.near-limit | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto |
| 589 | .observacoes-counter.at-limit | color | `var(--red-tag)` | --red-tag=#e53935 | texto |
| 598 | .observacoes-badge | background | `rgba(232, 119, 34, 0.08)` | rgba(232,119,34,0.08) | fundo · selo/chip |
| 599 | .observacoes-badge | border | `1px solid rgba(232, 119, 34, 0.2)` | rgba(232,119,34,0.2) | borda · selo/chip |
| 602 | .observacoes-badge | color | `#555` | #555555 | texto · selo/chip |
| 608 | .observacoes-badge strong | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip |
| 617 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | background | `var(--blue-secondary) !important` | --blue-secondary=#00a3e0 | fundo · selecionado, formulário |
| 618 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | border-color | `var(--blue-secondary) !important` | --blue-secondary=#00a3e0 | borda · selecionado, formulário |
| 619 | .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange | color | `var(--white) !important` | --white=#ffffff | texto · selecionado, formulário |
| 623 | .flatpickr-day.inRange | background | `rgba(0, 163, 224, 0.1) !important` | rgba(0,163,224,0.1) | fundo · formulário |
| 624 | .flatpickr-day.inRange | border-color | `rgba(0, 163, 224, 0.1) !important` | rgba(0,163,224,0.1) | borda · formulário |
| 633 | .btn-submit | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · botão |
| 634 | .btn-submit | color | `var(--white)` | --white=#ffffff | texto · botão |
| 647 | .btn-submit:hover | background | `#0090C7` | #0090c7 | fundo · botão, hover |
| 661 | .loading-card | background | `var(--white)` | --white=#ffffff | fundo · card |
| 682 | .loading-card h2 | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · título, card |
| 690 | .progress-bar | background | `var(--gray-medium)` | --gray-medium=#e0e0e0 | fundo |
| 698 | .progress-fill | background | `linear-gradient(90deg, var(--blue-secondary), var(--orange-primary))` | --blue-secondary=#00a3e0, --orange-primary=#e87722 | fundo |
| 705 | #loading-message | color | `#666` | #666666 | texto |
| 716 | .btn-voltar-topo | background | `var(--white)` | --white=#ffffff | fundo · botão, header/topo |
| 717 | .btn-voltar-topo | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · botão, header/topo |
| 718 | .btn-voltar-topo | border | `2px solid var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · botão, header/topo |
| 729 | .btn-voltar-topo:hover | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · botão, header/topo, hover |
| 730 | .btn-voltar-topo:hover | color | `var(--white)` | --white=#ffffff | texto · botão, header/topo, hover |
| 752 | .rota-visual | background | `rgba(0, 163, 224, 0.06)` | rgba(0,163,224,0.06) | fundo |
| 760 | .rota-cidade | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto |
| 762 | .rota-cidade | background | `var(--white)` | --white=#ffffff | fundo |
| 764 | .rota-cidade | border | `1.5px solid rgba(0, 163, 224, 0.3)` | rgba(0,163,224,0.3) | borda |
| 768 | .rota-seta | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto |
| 775 | .roteiro-resumo | background | `var(--white)` | --white=#ffffff | fundo |
| 780 | .roteiro-resumo | border-left | `4px solid var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda |
| 790 | .roteiro-resumo-titulo | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 796 | .roteiro-resumo-texto | color | `#444` | #444444 | texto |
| 799 | .roteiro-resumo-texto | background | `rgba(0, 163, 224, 0.06)` | rgba(0,163,224,0.06) | fundo |
| 805 | .roteiro-header | background | `var(--white)` | --white=#ffffff | fundo · header/topo |
| 816 | .roteiro-header h1 | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · header/topo, título |
| 822 | .roteiro-header .subtitulo | color | `#888` | #888888 | texto · header/topo, título |
| 838 | .destino-separator-line | background | `linear-gradient(90deg, transparent, var(--orange-primary), transparent)` | --orange-primary=#e87722 | fundo |
| 846 | .destino-separator-badge | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · selo/chip |
| 847 | .destino-separator-badge | color | `var(--white)` | --white=#ffffff | texto · selo/chip |
| 853 | .destino-separator-badge | box-shadow | `0 2px 8px rgba(232, 119, 34, 0.3)` | rgba(232,119,34,0.3) | sombra · selo/chip |
| 858 | .destino-separator-line.retorno | background | `linear-gradient(90deg, transparent, var(--blue-secondary), transparent)` | --blue-secondary=#00a3e0 | fundo |
| 862 | .destino-separator-badge.retorno | background | `linear-gradient(135deg, var(--blue-secondary), #0090C7)` | #0090c7, --blue-secondary=#00a3e0 | fundo · selo/chip |
| 863 | .destino-separator-badge.retorno | box-shadow | `0 2px 8px rgba(0, 163, 224, 0.3)` | rgba(0,163,224,0.3) | sombra · selo/chip |
| 873 | .transicao-badge | background | `linear-gradient(135deg, rgba(232, 119, 34, 0.08), rgba(0, 163, 224, 0.08))` | rgba(232,119,34,0.08), rgba(0,163,224,0.08) | fundo · selo/chip |
| 874 | .transicao-badge | border | `1.5px dashed var(--orange-primary)` | --orange-primary=#e87722 | borda · selo/chip |
| 879 | .transicao-badge | color | `var(--orange-primary)` | --orange-primary=#e87722 | texto · selo/chip |
| 889 | .clima-badge | background | `rgba(0, 163, 224, 0.06)` | rgba(0,163,224,0.06) | fundo · selo/chip |
| 890 | .clima-badge | border | `1px solid rgba(0, 163, 224, 0.15)` | rgba(0,163,224,0.15) | borda · selo/chip |
| 894 | .clima-badge | color | `#555` | #555555 | texto · selo/chip |
| 910 | .dia-header | color | `var(--white)` | --white=#ffffff | texto · header/topo |
| 914 | .dia-header | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · header/topo |
| 921 | .dia-numero | background | `var(--white)` | --white=#ffffff | fundo |
| 922 | .dia-numero | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto |
| 943 | .dia-body | border | `2px solid var(--gray-medium)` | --gray-medium=#e0e0e0 | borda |
| 947 | .dia-body | background | `var(--white)` | --white=#ffffff | fundo |
| 955 | .dia-resumo-tripinha | background | `rgba(0, 163, 224, 0.06)` | rgba(0,163,224,0.06) | fundo · Tripinha |
| 958 | .dia-resumo-tripinha | border-left | `3px solid var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · Tripinha |
| 970 | .dia-resumo-tripinha p | color | `#444` | #444444 | texto · Tripinha |
| 992 | .periodo-label | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · selo/chip |
| 997 | .periodo-label | background | `rgba(0, 163, 224, 0.08)` | rgba(0,163,224,0.08) | fundo · selo/chip |
| 1005 | .atividade-card | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo · selecionado, card |
| 1014 | .atividade-card:hover | border-color | `var(--gray-medium)` | --gray-medium=#e0e0e0 | borda · selecionado, card, hover |
| 1026 | .atividade-nome | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · selecionado |
| 1032 | .atividade-desc | color | `#555` | #555555 | texto · selecionado |
| 1050 | .tag | color | `var(--white)` | --white=#ffffff | texto · selo/chip |
| 1053 | .tag-imperdivel | background | `var(--orange-primary)` | --orange-primary=#e87722 | fundo · selo/chip |
| 1054 | .tag-familia | background | `var(--green-tag)` | --green-tag=#43a047 | fundo · selo/chip |
| 1055 | .tag-historico | background | `#5D4037` | #5d4037 | fundo · selo/chip |
| 1056 | .tag-gastronomico | background | `#F57C00` | #f57c00 | fundo · selo/chip |
| 1057 | .tag-compras | background | `var(--purple-tag)` | --purple-tag=#7e57c2 | fundo · selo/chip |
| 1058 | .tag-relaxante | background | `var(--teal-tag)` | --teal-tag=#00897b | fundo · selo/chip |
| 1059 | .tag-aventura | background | `var(--red-tag)` | --red-tag=#e53935 | fundo · selo/chip |
| 1060 | .tag-cultural | background | `#1565C0` | #1565c0 | fundo · selo/chip |
| 1061 | .tag-gratuito | background | `#2E7D32` | #2e7d32 | fundo · selo/chip |
| 1062 | .tag-noturna | background | `#6A1B9A` | #6a1b9a | fundo · selo/chip |
| 1063 | .tag-natureza | background | `#33691E` | #33691e | fundo · selo/chip |
| 1064 | .tag-romantico | background | `#C62828` | #c62828 | fundo · selo/chip |
| 1065 | .tag-default | background | `#757575` | #757575 | fundo · selo/chip |
| 1074 | .atividade-meta | color | `#777` | #777777 | texto · selecionado |
| 1089 | .atividade-dica | background | `rgba(232, 119, 34, 0.08)` | rgba(232,119,34,0.08) | fundo · selecionado, dica/info |
| 1092 | .atividade-dica | border | `1px solid rgba(232, 119, 34, 0.15)` | rgba(232,119,34,0.15) | borda · selecionado, dica/info |
| 1102 | .atividade-dica p | color | `#555` | #555555 | texto · selecionado, dica/info |
| 1112 | .btn-maps | background | `var(--white)` | --white=#ffffff | fundo · botão |
| 1113 | .btn-maps | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · botão |
| 1114 | .btn-maps | border | `1.5px solid var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · botão |
| 1124 | .btn-maps:hover | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · botão, hover |
| 1125 | .btn-maps:hover | color | `var(--white)` | --white=#ffffff | texto · botão, hover |
| 1137 | .compartilhar-section | background | `var(--white)` | --white=#ffffff | fundo · compartilhar |
| 1148 | .compartilhar-section h3 | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título, compartilhar |
| 1154 | .compartilhar-section p | color | `#666` | #666666 | texto · compartilhar |
| 1181 | .btn-whatsapp | background | `#25D366` | #25d366 | fundo · botão |
| 1182 | .btn-whatsapp | color | `var(--white)` | --white=#ffffff | texto · botão |
| 1186 | .btn-whatsapp:hover | background | `#1DA851` | #1da851 | fundo · botão, hover |
| 1192 | .btn-copiar | background | `var(--gray-light)` | --gray-light=#f5f5f5 | fundo · botão |
| 1193 | .btn-copiar | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · botão |
| 1194 | .btn-copiar | border | `2px solid var(--gray-medium)` | --gray-medium=#e0e0e0 | borda · botão |
| 1198 | .btn-copiar:hover | border-color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · botão, hover |
| 1199 | .btn-copiar:hover | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · botão, hover |
| 1208 | .btn-ajustar | color | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | texto · botão |
| 1209 | .btn-ajustar | border | `2px solid var(--blue-secondary)` | --blue-secondary=#00a3e0 | borda · botão |
| 1220 | .btn-ajustar:hover | background | `var(--blue-secondary)` | --blue-secondary=#00a3e0 | fundo · botão, hover |
| 1221 | .btn-ajustar:hover | color | `var(--white)` | --white=#ffffff | texto · botão, hover |
| 1240 | .sem-resultados h2 | color | `var(--gray-dark)` | --gray-dark=#21272a | texto · título |
| 1246 | .sem-resultados p | color | `#555` | #555555 | texto |
| 1255 | .footer | background | `var(--white)` | --white=#ffffff | fundo · rodapé |
| 1258 | .footer | border-top | `1px solid var(--gray-medium)` | --gray-medium=#e0e0e0 | borda · rodapé |
| 1263 | .footer p | color | `#666` | #666666 | texto · rodapé |
| 1302 | .restricoes-aplicadas | color | `#1d7a4c` | #1d7a4c | texto |
| 1311 | .aviso-locais | color | `#555` | #555555 | texto · erro/aviso |
| 1312 | .aviso-locais | background | `#f4f4f4` | #f4f4f4 | fundo · erro/aviso |
| 1319 | .meta-confirmar | color | `#7a3c0d` | #7a3c0d | texto |
| 1336 | .atividade-validacao | color | `#6b7280` | #6b7280 | texto · selecionado |
| 1339 | .atividade-validacao.local-verificado | color | `#15803d` | #15803d | texto · selecionado |
| 1340 | .atividade-validacao.local-parcial | color | `#a16207` | #a16207 | texto · selecionado |
| 1341 | .atividade-validacao.local-nao-verificado | color | `#6b7280` | #6b7280 | texto · selecionado |
| 1344 | .atividade-generica | border-left | `3px solid #d1d5db` | #d1d5db | borda · selecionado |
| 1345 | .atividade-generica | background | `#fafafa` | #fafafa | fundo · selecionado |
| 1349 | .meta-confirmar | color | `#92400e` | #92400e | texto |

## `public/quemsomos.html` (51 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 19 |  | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |
| 37 | body | background-color | `#F5F5F5` | #f5f5f5 | fundo |
| 38 | body | color | `#21272A` | #21272a | texto |
| 49 | .container | background-color | `#FFFFFF` | #ffffff | fundo |
| 51 | .container | box-shadow | `0 0 20px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra |
| 56 | .header | background | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo · header/topo |
| 57 | .header | color | `#FFFFFF` | #ffffff | texto · header/topo |
| 71 | .header::before | background | `repeating-linear-gradient( 45deg, transparent, transparent 10px, rgba(255, 255, 255, 0.05) 10px, rgba(255, 255, 255, 0.0` | rgba(255,255,255,0.05), rgba(255,255,255,0.05) | fundo · header/topo |
| 75 | .header::before |  | `rgba(255, 255, 255, 0.05) 10px,` | rgba(255,255,255,0.05) |  · header/topo |
| 76 | .header::before |  | `rgba(255, 255, 255, 0.05) 20px` | rgba(255,255,255,0.05) |  · header/topo |
| 96 | .header h1 | text-shadow | `0 2px 4px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra · header/topo, título |
| 123 | .back-button | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · botão |
| 125 | .back-button | color | `#FFFFFF` | #ffffff | texto · botão |
| 134 | .back-button:hover | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · botão, hover |
| 157 | .intro-section | background | `linear-gradient(135deg, rgba(232, 119, 34, 0.08) 0%, rgba(0, 163, 224, 0.08) 100%)` | rgba(232,119,34,0.08), rgba(0,163,224,0.08) | fundo |
| 161 | .intro-section | border | `1px solid rgba(232, 119, 34, 0.2)` | rgba(232,119,34,0.2) | borda |
| 178 | .intro-section h2 | color | `#E87722` | #e87722 | texto · título |
| 196 | .what-we-do | background-color | `#FFFFFF` | #ffffff | fundo |
| 199 | .what-we-do | box-shadow | `0 4px 20px rgba(0, 0, 0, 0.08)` | rgba(0,0,0,0.08) | sombra |
| 200 | .what-we-do | border | `1px solid #E0E0E0` | #e0e0e0 | borda |
| 206 | .what-we-do h3 | color | `#00A3E0` | #00a3e0 | texto · título |
| 220 | .feature-card | background | `linear-gradient(135deg, #F9F9F9 0%, #FFFFFF 100%)` | #f9f9f9, #ffffff | fundo · card |
| 223 | .feature-card | border-left | `4px solid #E87722` | #e87722 | borda · card |
| 230 | .feature-card:hover | box-shadow | `0 4px 12px rgba(232, 119, 34, 0.15)` | rgba(232,119,34,0.15) | sombra · card, hover |
| 231 | .feature-card:hover | border-left-color | `#00A3E0` | #00a3e0 | borda · card, hover |
| 242 | .feature-card .title | color | `#21272A` | #21272a | texto · título, card |
| 256 | .stat-card | background | `linear-gradient(135deg, #FFFFFF 0%, #F9F9F9 100%)` | #ffffff, #f9f9f9 | fundo · card |
| 260 | .stat-card | border | `2px solid #E0E0E0` | #e0e0e0 | borda · card |
| 265 | .stat-card:hover | border-color | `#E87722` | #e87722 | borda · card, hover |
| 267 | .stat-card:hover | box-shadow | `0 8px 25px rgba(232, 119, 34, 0.15)` | rgba(232,119,34,0.15) | sombra · card, hover |
| 274 | .stat-card .number | color | `#E87722` | #e87722 | texto · card |
| 281 | .stat-card .label | color | `#666` | #666666 | texto · selo/chip, card |
| 287 | .tripinha-section | background | `linear-gradient(135deg, #FFFFFF 0%, #F8F9FA 100%)` | #ffffff, #f8f9fa | fundo · Tripinha |
| 288 | .tripinha-section | border | `2px solid #E87722` | #e87722 | borda · Tripinha |
| 295 | .tripinha-section | box-shadow | `0 8px 32px rgba(232, 119, 34, 0.15)` | rgba(232,119,34,0.15) | sombra · Tripinha |
| 305 | .tripinha-section::before | background | `linear-gradient(90deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo · Tripinha |
| 327 | .tripinha-logo | filter | `drop-shadow(0 4px 12px rgba(232, 119, 34, 0.2))` | rgba(232,119,34,0.2) | filter · Tripinha |
| 354 | .tripinha-section h3 | color | `#E87722` | #e87722 | texto · Tripinha, título |
| 365 | .tripinha-section p | color | `#21272A` | #21272a | texto · Tripinha |
| 374 | .paw-decoration | color | `#E87722` | #e87722 | texto |
| 421 | .footer | background | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo · rodapé |
| 424 | .footer | box-shadow | `0 -4px 20px rgba(0, 0, 0, 0.15)` | rgba(0,0,0,0.15) | sombra · rodapé |
| 429 | .footer-button | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · botão, rodapé |
| 430 | .footer-button | border | `2px solid rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | borda · botão, rodapé |
| 431 | .footer-button | color | `#FFFFFF` | #ffffff | texto · botão, rodapé |
| 445 | .footer-button:hover | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · botão, rodapé, hover |
| 446 | .footer-button:hover | border-color | `rgba(255, 255, 255, 0.5)` | rgba(255,255,255,0.5) | borda · botão, rodapé, hover |
| 706 | setTimeout(() => | background | `background: linear-gradient(135deg, #E87722, #00A3E0);` | #e87722, #00a3e0 | fundo |
| 714 | setTimeout(() => | box-shadow | `box-shadow: 0 4px 12px rgba(0,0,0,0.2);` | rgba(0,0,0,0.2) | sombra |
| 729 | (style inline / JS) | filter | `this.style.filter = 'drop-shadow(0 8px 20px rgba(232, 119, 34, 0.4))';` | rgba(232,119,34,0.4) | filter · variação |
| 733 | (style inline / JS) | filter | `this.style.filter = 'drop-shadow(0 4px 12px rgba(232, 119, 34, 0.2))';` | rgba(232,119,34,0.2) | filter · variação |

## `public/perguntasfrequentes.html` (61 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 20 |  | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |
| 38 | body | background-color | `#F5F5F5` | #f5f5f5 | fundo |
| 39 | body | color | `#21272A` | #21272a | texto |
| 46 | .container | background-color | `#FFFFFF` | #ffffff | fundo |
| 48 | .container | box-shadow | `0 0 20px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra |
| 53 | .header | background | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo · header/topo |
| 54 | .header | color | `#FFFFFF` | #ffffff | texto · header/topo |
| 68 | .header::before | background | `repeating-linear-gradient( 45deg, transparent, transparent 15px, rgba(255, 255, 255, 0.05) 15px, rgba(255, 255, 255, 0.0` | rgba(255,255,255,0.05), rgba(255,255,255,0.05) | fundo · header/topo |
| 72 | .header::before |  | `rgba(255, 255, 255, 0.05) 15px,` | rgba(255,255,255,0.05) |  · header/topo |
| 73 | .header::before |  | `rgba(255, 255, 255, 0.05) 30px` | rgba(255,255,255,0.05) |  · header/topo |
| 93 | .header h1 | text-shadow | `0 2px 4px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra · header/topo, título |
| 120 | .back-button | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · botão |
| 122 | .back-button | color | `#FFFFFF` | #ffffff | texto · botão |
| 131 | .back-button:hover | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · botão, hover |
| 142 | .intro-section | background | `linear-gradient(135deg, rgba(232, 119, 34, 0.08) 0%, rgba(0, 163, 224, 0.08) 100%)` | rgba(232,119,34,0.08), rgba(0,163,224,0.08) | fundo |
| 146 | .intro-section | border | `1px solid rgba(232, 119, 34, 0.2)` | rgba(232,119,34,0.2) | borda |
| 164 | .intro-section h2 | color | `#E87722` | #e87722 | texto · título |
| 175 | .intro-section p | color | `#666` | #666666 | texto |
| 189 | .category-title | color | `#00A3E0` | #00a3e0 | texto · título |
| 193 | .category-title | background | `linear-gradient(135deg, rgba(0, 163, 224, 0.1) 0%, rgba(0, 163, 224, 0.05) 100%)` | rgba(0,163,224,0.1), rgba(0,163,224,0.05) | fundo · título |
| 195 | .category-title | border-left | `4px solid #00A3E0` | #00a3e0 | borda · título |
| 203 | .faq-item | background | `#FFFFFF` | #ffffff | fundo |
| 204 | .faq-item | border | `1px solid #E0E0E0` | #e0e0e0 | borda |
| 209 | .faq-item | box-shadow | `0 2px 8px rgba(0, 0, 0, 0.04)` | rgba(0,0,0,0.04) | sombra |
| 213 | .faq-item:hover | box-shadow | `0 4px 16px rgba(232, 119, 34, 0.1)` | rgba(232,119,34,0.1) | sombra · hover |
| 214 | .faq-item:hover | border-color | `#E87722` | #e87722 | borda · hover |
| 228 | .faq-question:hover | background | `rgba(232, 119, 34, 0.05)` | rgba(232,119,34,0.05) | fundo · hover |
| 239 | .faq-question-text | color | `#21272A` | #21272a | texto |
| 246 | .faq-toggle | color | `#E87722` | #e87722 | texto |
| 259 | .faq-answer | background | `rgba(248, 249, 250, 0.8)` | rgba(248,249,250,0.8) | fundo |
| 265 | .faq-item.open .faq-answer | border-top | `1px solid rgba(232, 119, 34, 0.1)` | rgba(232,119,34,0.1) | borda |
| 271 | .faq-answer p | color | `#555` | #555555 | texto |
| 276 | .faq-answer a | color | `#E87722` | #e87722 | texto · link |
| 287 | .contact-section | background | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo |
| 288 | .contact-section | color | `#FFFFFF` | #ffffff | texto |
| 304 | .contact-section::before | background | `radial-gradient(circle, rgba(255, 255, 255, 0.1) 2px, transparent 2px)` | rgba(255,255,255,0.1) | fundo |
| 337 | .contact-section a | color | `#FFFFFF` | #ffffff | texto · link |
| 340 | .contact-section a | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · link |
| 345 | .contact-section a | border | `2px solid rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | borda · link |
| 349 | .contact-section a:hover | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · link, hover |
| 350 | .contact-section a:hover | border-color | `rgba(255, 255, 255, 0.5)` | rgba(255,255,255,0.5) | borda · link, hover |
| 356 | .search-box | background | `#FFFFFF` | #ffffff | fundo |
| 357 | .search-box | border | `2px solid #E0E0E0` | #e0e0e0 | borda |
| 361 | .search-box | box-shadow | `0 2px 8px rgba(0, 0, 0, 0.04)` | rgba(0,0,0,0.04) | sombra |
| 366 | .search-box:focus-within | border-color | `#E87722` | #e87722 | borda · foco |
| 375 | .search-input | color | `#21272A` | #21272a | texto · formulário |
| 379 | .search-input::placeholder | color | `#999` | #999999 | texto · formulário |
| 383 | .search-icon | color | `#E87722` | #e87722 | texto |
| 395 | .footer | background | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo · rodapé |
| 398 | .footer | box-shadow | `0 -4px 20px rgba(0, 0, 0, 0.15)` | rgba(0,0,0,0.15) | sombra · rodapé |
| 402 | .footer-button | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · botão, rodapé |
| 403 | .footer-button | border | `2px solid rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | borda · botão, rodapé |
| 404 | .footer-button | color | `#FFFFFF` | #ffffff | texto · botão, rodapé |
| 418 | .footer-button:hover | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · botão, rodapé, hover |
| 419 | .footer-button:hover | border-color | `rgba(255, 255, 255, 0.5)` | rgba(255,255,255,0.5) | borda · botão, rodapé, hover |
| 462 | .faq-item.highlight | border-color | `#E87722` | #e87722 | borda |
| 463 | .faq-item.highlight | box-shadow | `0 4px 16px rgba(232, 119, 34, 0.2)` | rgba(232,119,34,0.2) | sombra |
| 467 | .search-highlight | background | `rgba(232, 119, 34, 0.2)` | rgba(232,119,34,0.2) | fundo |
| 846 | setTimeout(() => | background | `background: rgba(255, 255, 255, 0.9);` | rgba(255,255,255,0.9) | fundo |
| 847 | setTimeout(() => | color | `color: #E87722;` | #e87722 | texto |
| 854 | setTimeout(() => | box-shadow | `box-shadow: 0 4px 12px rgba(0,0,0,0.1);` | rgba(0,0,0,0.1) | sombra |

## `public/termos.html` (45 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 19 |  | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |
| 37 | body | background-color | `#F5F5F5` | #f5f5f5 | fundo |
| 38 | body | color | `#21272A` | #21272a | texto |
| 45 | .container | background-color | `#FFFFFF` | #ffffff | fundo |
| 47 | .container | box-shadow | `0 0 20px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra |
| 52 | .header | background | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo · header/topo |
| 53 | .header | color | `#FFFFFF` | #ffffff | texto · header/topo |
| 85 | .back-button | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · botão |
| 87 | .back-button | color | `#FFFFFF` | #ffffff | texto · botão |
| 95 | .back-button:hover | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · botão, hover |
| 105 | .last-updated | background-color | `#F5F5F5` | #f5f5f5 | fundo |
| 109 | .last-updated | color | `#666` | #666666 | texto |
| 115 | .intro | background | `linear-gradient(135deg, rgba(232, 119, 34, 0.1) 0%, rgba(0, 163, 224, 0.1) 100%)` | rgba(232,119,34,0.1), rgba(0,163,224,0.1) | fundo |
| 119 | .intro | border-left | `4px solid #E87722` | #e87722 | borda |
| 134 | .section h2 | color | `#E87722` | #e87722 | texto · título |
| 145 | .section h3 | color | `#00A3E0` | #00a3e0 | texto · título |
| 169 | .highlight-box | background-color | `#FFF3E0` | #fff3e0 | fundo |
| 170 | .highlight-box | border | `1px solid #FFE0B2` | #ffe0b2 | borda |
| 177 | .highlight-box.important | background-color | `#FFEBEE` | #ffebee | fundo |
| 178 | .highlight-box.important | border-color | `#FFCDD2` | #ffcdd2 | borda |
| 182 | .highlight-box.info | background-color | `#E3F2FD` | #e3f2fd | fundo · dica/info |
| 183 | .highlight-box.info | border-color | `#BBDEFB` | #bbdefb | borda · dica/info |
| 188 | .highlight-box .title | color | `#E87722` | #e87722 | texto · título |
| 196 | .highlight-box.important .title | color | `#D32F2F` | #d32f2f | texto · título |
| 200 | .highlight-box.info .title | color | `#00A3E0` | #00a3e0 | texto · título, dica/info |
| 205 | .contact-section | background | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo |
| 206 | .contact-section | color | `#FFFFFF` | #ffffff | texto |
| 220 | .contact-section a | color | `#FFFFFF` | #ffffff | texto · link |
| 223 | .contact-section a | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · link |
| 232 | .contact-section a:hover | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · link, hover |
| 244 | .commitment-item | background-color | `#F9F9F9` | #f9f9f9 | fundo |
| 247 | .commitment-item | border-left | `3px solid #00A3E0` | #00a3e0 | borda |
| 268 | .responsibility-item | background-color | `#FFF8E1` | #fff8e1 | fundo |
| 271 | .responsibility-item | border-left | `3px solid #FFC107` | #ffc107 | borda |
| 291 | .footer | background | `#FFFFFF` | #ffffff | fundo · rodapé |
| 292 | .footer | border-top | `1px solid #E0E0E0` | #e0e0e0 | borda · rodapé |
| 295 | .footer | box-shadow | `0 -2px 10px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra · rodapé |
| 317 | .btn-secondary | color | `#00A3E0` | #00a3e0 | texto · botão |
| 318 | .btn-secondary | border | `2px solid #00A3E0` | #00a3e0 | borda · botão |
| 322 | .btn-secondary:hover | background-color | `#00A3E0` | #00a3e0 | fundo · botão, hover |
| 323 | .btn-secondary:hover | color | `#FFFFFF` | #ffffff | texto · botão, hover |
| 327 | .btn-primary | background-color | `#E87722` | #e87722 | fundo · botão |
| 328 | .btn-primary | color | `#FFFFFF` | #ffffff | texto · botão |
| 332 | .btn-primary:hover | background-color | `#D16A1A` | #d16a1a | fundo · botão, hover |
| 416 | a | color | `#E87722` | #e87722 | texto · link |

## `public/privacidade.html` (41 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 19 |  | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |
| 37 | body | background-color | `#F5F5F5` | #f5f5f5 | fundo |
| 38 | body | color | `#21272A` | #21272a | texto |
| 45 | .container | background-color | `#FFFFFF` | #ffffff | fundo |
| 47 | .container | box-shadow | `0 0 20px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra |
| 52 | .header | background | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo · header/topo |
| 53 | .header | color | `#FFFFFF` | #ffffff | texto · header/topo |
| 85 | .back-button | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · botão |
| 87 | .back-button | color | `#FFFFFF` | #ffffff | texto · botão |
| 95 | .back-button:hover | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · botão, hover |
| 105 | .last-updated | background-color | `#F5F5F5` | #f5f5f5 | fundo |
| 109 | .last-updated | color | `#666` | #666666 | texto |
| 115 | .intro | background | `linear-gradient(135deg, rgba(232, 119, 34, 0.1) 0%, rgba(0, 163, 224, 0.1) 100%)` | rgba(232,119,34,0.1), rgba(0,163,224,0.1) | fundo |
| 119 | .intro | border-left | `4px solid #E87722` | #e87722 | borda |
| 134 | .section h2 | color | `#E87722` | #e87722 | texto · título |
| 145 | .section h3 | color | `#00A3E0` | #00a3e0 | texto · título |
| 169 | .highlight-box | background-color | `#FFF3E0` | #fff3e0 | fundo |
| 170 | .highlight-box | border | `1px solid #FFE0B2` | #ffe0b2 | borda |
| 177 | .highlight-box.important | background-color | `#E3F2FD` | #e3f2fd | fundo |
| 178 | .highlight-box.important | border-color | `#BBDEFB` | #bbdefb | borda |
| 183 | .highlight-box .title | color | `#E87722` | #e87722 | texto · título |
| 191 | .highlight-box.important .title | color | `#00A3E0` | #00a3e0 | texto · título |
| 196 | .contact-section | background | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo |
| 197 | .contact-section | color | `#FFFFFF` | #ffffff | texto |
| 211 | .contact-section a | color | `#FFFFFF` | #ffffff | texto · link |
| 214 | .contact-section a | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · link |
| 223 | .contact-section a:hover | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · link, hover |
| 235 | .right-item | background-color | `#F9F9F9` | #f9f9f9 | fundo |
| 238 | .right-item | border-left | `3px solid #00A3E0` | #00a3e0 | borda |
| 254 | .footer | background | `#FFFFFF` | #ffffff | fundo · rodapé |
| 255 | .footer | border-top | `1px solid #E0E0E0` | #e0e0e0 | borda · rodapé |
| 258 | .footer | box-shadow | `0 -2px 10px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra · rodapé |
| 280 | .btn-secondary | color | `#00A3E0` | #00a3e0 | texto · botão |
| 281 | .btn-secondary | border | `2px solid #00A3E0` | #00a3e0 | borda · botão |
| 285 | .btn-secondary:hover | background-color | `#00A3E0` | #00a3e0 | fundo · botão, hover |
| 286 | .btn-secondary:hover | color | `#FFFFFF` | #ffffff | texto · botão, hover |
| 290 | .btn-primary | background-color | `#E87722` | #e87722 | fundo · botão |
| 291 | .btn-primary | color | `#FFFFFF` | #ffffff | texto · botão |
| 295 | .btn-primary:hover | background-color | `#D16A1A` | #d16a1a | fundo · botão, hover |
| 482 | (style inline / JS) | style | `<p><strong>Como pedir exclusão.</strong> Escreva para <a href="mailto:contato@benetrip.com.br" style="color:#E87722;font` | #e87722 | style · link |
| 529 | (style inline / JS) | style | `<p>Consulte nossa <a href="/cookies" style="color: #E87722; text-decoration: none; font-weight: bold;">Política de Cooki` | #e87722 | style · link, dica/info |

## `public/cookies.html` (60 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 19 |  | meta theme-color | `<meta name="theme-color" content="#E87722">` | #e87722 | texto |
| 37 | body | background-color | `#F5F5F5` | #f5f5f5 | fundo |
| 38 | body | color | `#21272A` | #21272a | texto |
| 45 | .container | background-color | `#FFFFFF` | #ffffff | fundo |
| 47 | .container | box-shadow | `0 0 20px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra |
| 52 | .header | background | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo · header/topo |
| 53 | .header | color | `#FFFFFF` | #ffffff | texto · header/topo |
| 85 | .back-button | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · botão |
| 87 | .back-button | color | `#FFFFFF` | #ffffff | texto · botão |
| 95 | .back-button:hover | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · botão, hover |
| 105 | .last-updated | background-color | `#F5F5F5` | #f5f5f5 | fundo |
| 109 | .last-updated | color | `#666` | #666666 | texto |
| 115 | .intro | background | `linear-gradient(135deg, rgba(232, 119, 34, 0.1) 0%, rgba(0, 163, 224, 0.1) 100%)` | rgba(232,119,34,0.1), rgba(0,163,224,0.1) | fundo |
| 119 | .intro | border-left | `4px solid #E87722` | #e87722 | borda |
| 138 | .section h2 | color | `#E87722` | #e87722 | texto · título |
| 149 | .section h3 | color | `#00A3E0` | #00a3e0 | texto · título |
| 180 | .cookie-type | background | `#FFFFFF` | #ffffff | fundo |
| 181 | .cookie-type | border | `2px solid #E0E0E0` | #e0e0e0 | borda |
| 188 | .cookie-type:hover | border-color | `#E87722` | #e87722 | borda · hover |
| 190 | .cookie-type:hover | box-shadow | `0 4px 12px rgba(232, 119, 34, 0.1)` | rgba(232,119,34,0.1) | sombra · hover |
| 194 | .cookie-type.essential | border-color | `#4CAF50` | #4caf50 | borda |
| 195 | .cookie-type.essential | background | `linear-gradient(135deg, rgba(76, 175, 80, 0.05) 0%, rgba(76, 175, 80, 0.1) 100%)` | rgba(76,175,80,0.05), rgba(76,175,80,0.1) | fundo |
| 199 | .cookie-type.functional | border-color | `#FF9800` | #ff9800 | borda |
| 200 | .cookie-type.functional | background | `linear-gradient(135deg, rgba(255, 152, 0, 0.05) 0%, rgba(255, 152, 0, 0.1) 100%)` | rgba(255,152,0,0.05), rgba(255,152,0,0.1) | fundo |
| 204 | .cookie-type.analytics | border-color | `#2196F3` | #2196f3 | borda |
| 205 | .cookie-type.analytics | background | `linear-gradient(135deg, rgba(33, 150, 243, 0.05) 0%, rgba(33, 150, 243, 0.1) 100%)` | rgba(33,150,243,0.05), rgba(33,150,243,0.1) | fundo |
| 209 | .cookie-type.marketing | border-color | `#9C27B0` | #9c27b0 | borda |
| 210 | .cookie-type.marketing | background | `linear-gradient(135deg, rgba(156, 39, 176, 0.05) 0%, rgba(156, 39, 176, 0.1) 100%)` | rgba(156,39,176,0.05), rgba(156,39,176,0.1) | fundo |
| 228 | .cookie-type-icon | background | `rgba(255, 255, 255, 0.8)` | rgba(255,255,255,0.8) | fundo |
| 235 | .cookie-type-title | color | `#21272A` | #21272a | texto · título |
| 240 | .cookie-type-description | color | `#666` | #666666 | texto |
| 246 | .highlight-box | background-color | `#FFF3E0` | #fff3e0 | fundo |
| 247 | .highlight-box | border | `1px solid #FFE0B2` | #ffe0b2 | borda |
| 254 | .highlight-box.important | background-color | `#E3F2FD` | #e3f2fd | fundo |
| 255 | .highlight-box.important | border-color | `#BBDEFB` | #bbdefb | borda |
| 260 | .highlight-box .title | color | `#E87722` | #e87722 | texto · título |
| 268 | .highlight-box.important .title | color | `#00A3E0` | #00a3e0 | texto · título |
| 273 | .browser-guide | background | `#F9F9F9` | #f9f9f9 | fundo |
| 291 | .browser-item | background | `#FFFFFF` | #ffffff | fundo |
| 293 | .browser-item | border | `1px solid #E0E0E0` | #e0e0e0 | borda |
| 304 | .browser-name | color | `#21272A` | #21272a | texto |
| 310 | .browser-shortcut | color | `#666` | #666666 | texto |
| 311 | .browser-shortcut | background | `#F0F0F0` | #f0f0f0 | fundo |
| 318 | .contact-section | background | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | #e87722, #00a3e0 | fundo |
| 319 | .contact-section | color | `#FFFFFF` | #ffffff | texto |
| 333 | .contact-section a | color | `#FFFFFF` | #ffffff | texto · link |
| 336 | .contact-section a | background | `rgba(255, 255, 255, 0.2)` | rgba(255,255,255,0.2) | fundo · link |
| 345 | .contact-section a:hover | background | `rgba(255, 255, 255, 0.3)` | rgba(255,255,255,0.3) | fundo · link, hover |
| 356 | .footer | background | `#FFFFFF` | #ffffff | fundo · rodapé |
| 357 | .footer | border-top | `1px solid #E0E0E0` | #e0e0e0 | borda · rodapé |
| 360 | .footer | box-shadow | `0 -2px 10px rgba(0, 0, 0, 0.1)` | rgba(0,0,0,0.1) | sombra · rodapé |
| 383 | .btn-secondary | color | `#00A3E0` | #00a3e0 | texto · botão |
| 384 | .btn-secondary | border | `2px solid #00A3E0` | #00a3e0 | borda · botão |
| 388 | .btn-secondary:hover | background-color | `#00A3E0` | #00a3e0 | fundo · botão, hover |
| 389 | .btn-secondary:hover | color | `#FFFFFF` | #ffffff | texto · botão, hover |
| 393 | .btn-primary | background-color | `#E87722` | #e87722 | fundo · botão |
| 394 | .btn-primary | color | `#FFFFFF` | #ffffff | texto · botão |
| 398 | .btn-primary:hover | background-color | `#D16A1A` | #d16a1a | fundo · botão, hover |
| 528 | (style inline / JS) | style | `<p>Para informações completas sobre como tratamos seus dados, acesse nossa <a href="https://benetrip.com.br/privacidade.` | #00a3e0 | style · link, dica/info |
| 606 | (style inline / JS) | style | `<h3 style="color: #21272A; margin-bottom: 12px;">Guia por navegador:</h3>` | #21272a | style · header/topo, título |

## `public/assets/js/benetrip-login-modal.js` (45 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 27 | const THEME = | variável JS | `primary: '#E87722',` | #e87722 | variável JS |
| 28 | const THEME = | variável JS | `primaryHover: '#D06A1D',` | #d06a1d | variável JS |
| 29 | const THEME = | variável JS | `secondary: '#00A3E0',` | #00a3e0 | variável JS |
| 30 | const THEME = | variável JS | `secondaryHover: '#008FC4',` | #008fc4 | variável JS |
| 31 | const THEME = | dark | `dark: '#21272A',` | #21272a | dark |
| 32 | const THEME = | white | `white: '#FFFFFF',` | #ffffff | white |
| 33 | const THEME = | lightgray | `lightGray: '#F5F5F5',` | #f5f5f5 | lightgray |
| 34 | const THEME = | mediumgray | `mediumGray: '#E0E0E0',` | #e0e0e0 | mediumgray |
| 35 | const THEME = | error | `error: '#E53935',` | #e53935 | error |
| 36 | const THEME = | success | `success: '#43A047',` | #43a047 | success |
| 88 | function _createModal() | fill | `<path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1` | #4285f4 | ícone/SVG |
| 89 | function _createModal() | fill | `<path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.` | #34a853 | ícone/SVG |
| 90 | function _createModal() | fill | `<path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.8` | #fbbc05 | ícone/SVG |
| 91 | function _createModal() | fill | `<path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6` | #ea4335 | ícone/SVG |
| 158 | function _createModal() | fill | `<path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1` | #4285f4 | ícone/SVG |
| 159 | function _createModal() | fill | `<path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.` | #34a853 | ícone/SVG |
| 160 | function _createModal() | fill | `<path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.8` | #fbbc05 | ícone/SVG |
| 161 | function _createModal() | fill | `<path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6` | #ea4335 | ícone/SVG |
| 352 | .benetrip-modal-overlay | background | `rgba(0, 0, 0, 0.5)` | rgba(0,0,0,0.5) | fundo |
| 372 | .benetrip-modal-container | box-shadow | `0 20px 60px rgba(0, 0, 0, 0.3)` | rgba(0,0,0,0.3) | sombra |
| 392 | .benetrip-modal-close | color | `#666` | #666666 | texto |
| 421 | .benetrip-modal-subtitle | color | `#666` | #666666 | texto · título |
| 433 | .benetrip-modal-message.error | background | `#FFEBEE` | #ffebee | fundo · erro/aviso |
| 435 | .benetrip-modal-message.error | border | `1px solid #FFCDD2` | #ffcdd2 | borda · erro/aviso |
| 438 | .benetrip-modal-message.success | background | `#E8F5E9` | #e8f5e9 | fundo |
| 440 | .benetrip-modal-message.success | border | `1px solid #C8E6C9` | #c8e6c9 | borda |
| 443 | .benetrip-modal-message.info | background | `#E3F2FD` | #e3f2fd | fundo · dica/info |
| 444 | .benetrip-modal-message.info | color | `#1565C0` | #1565c0 | texto · dica/info |
| 445 | .benetrip-modal-message.info | border | `1px solid #BBDEFB` | #bbdefb | borda · dica/info |
| 467 | .benetrip-btn-social:hover | border-color | `#bbb` | #bbbbbb | borda · botão, hover |
| 484 | .benetrip-divider span | color | `#999` | #999999 | texto |
| 516 | .benetrip-input-group input:focus | box-shadow | `0 0 0 3px rgba(0, 163, 224, 0.1)` | rgba(0,163,224,0.1) | sombra · formulário, foco |
| 518 | .benetrip-input-group input::placeholder | color | `#aaa` | #aaaaaa | texto · formulário |
| 527 | .benetrip-password-toggle | color | `#999` | #999999 | texto |
| 544 | .benetrip-check-item | color | `#999` | #999999 | texto |
| 590 | .benetrip-btn-magic:hover | background | `rgba(0, 163, 224, 0.08)` | rgba(0,163,224,0.08) | fundo · botão, hover |
| 596 | .benetrip-magic-info | background | `rgba(0, 163, 224, 0.06)` | rgba(0,163,224,0.06) | fundo · dica/info |
| 602 | .benetrip-magic-info p | color | `#555` | #555555 | texto · dica/info |
| 611 | .benetrip-btn-skip | color | `#999` | #999999 | texto · botão |
| 627 | .benetrip-onboarding-welcome p | color | `#666` | #666666 | texto |
| 649 | .benetrip-option-btn:hover | background | `rgba(232, 119, 34, 0.04)` | rgba(232,119,34,0.04) | fundo · botão, hover |
| 653 | .benetrip-option-btn.selected | background | `rgba(232, 119, 34, 0.1)` | rgba(232,119,34,0.1) | fundo · botão, selecionado, formulário |
| 669 | .benetrip-switch-view | color | `#666` | #666666 | texto |
| 683 | .benetrip-modal-footer p | color | `#999` | #999999 | texto · rodapé |
| 1092 | else |  | `const colors = ['#E53935', '#FF9800', '#FFC107', '#8BC34A', '#43A047'];` | #e53935, #ff9800, #ffc107, #8bc34a, #43a047 |  |

## `public/assets/js/benetrip-autosave.js` (1 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 515 | (style inline / JS) | background | `toast.style.cssText = position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(20px);background:#21272` | #21272a, rgba(0,0,0,0.3) | fundo |

## `public/assets/js/benetrip-preferences.js` (3 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 318 | (style inline / JS) | color | `<div style="text-align:center;padding:24px;color:#9E9E9E;">` | #9e9e9e | texto |
| 321 | (style inline / JS) | style | `<p style="font-size:0.8rem;">Faça sua primeira busca em <a href="descobrir-destinos.html" style="color:#E87722;font-weig` | #e87722 | style · link |
| 406 | (style inline / JS) | color | `<div class="prefs-updated" style="grid-column: 1 / -1; text-align:right; font-size:0.72rem; color:#9E9E9E; margin-top:8p` | #9e9e9e | texto |

## `public/assets/js/benetrip-preferences-integration.js` (4 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 127 | function _showPrefsBanner(prefs) | background | `background: linear-gradient(135deg, rgba(232,119,34,0.08), rgba(0,163,224,0.08));` | rgba(232,119,34,0.08), rgba(0,163,224,0.08) | fundo |
| 128 | function _showPrefsBanner(prefs) | border | `border: 1.5px solid rgba(232,119,34,0.2);` | rgba(232,119,34,0.2) | borda |
| 137 | function _showPrefsBanner(prefs) | color | `color: #21272A;` | #21272a | texto |
| 154 | function _showPrefsBanner(prefs) | color | `color: #999; font-size: 18px; padding: 0 4px;` | #999999 | texto |

## `public/assets/js/vai-e-vem-promo.js` (5 declarações)

| Linha | Seletor | Propriedade | Valor | Cores resolvidas | Função |
|---|---|---|---|---|---|
| 20 | .vev-promo | background | `'.vev-promo { display: flex; align-items: center; gap: 16px; background: #FFF; border: 2px solid #FBCFE8; border-left: 6` | #ffffff, #fbcfe8, #db2777, rgba(219,39,119,0.08) | fundo |
| 23 | .vev-promo-title | color | `'.vev-promo-title { font-family: "Poppins", "Montserrat", sans-serif; font-size: 1rem; font-weight: 700; color: #21272A;` | #21272a | texto · título |
| 24 | .vev-promo-text | color | `'.vev-promo-text { font-size: 0.85rem; color: #616161; line-height: 1.5; margin: 0; }',` | #616161 | texto |
| 25 | .vev-promo-cta | background | `'.vev-promo-cta { flex-shrink: 0; display: inline-flex; align-items: center; gap: 6px; padding: 11px 20px; background: l` | #db2777, #f472b6, #ffffff, rgba(219,39,119,0.3) | fundo · botão |
| 26 | .vev-promo-cta:hover | box-shadow | `'.vev-promo-cta:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(219, 39, 119, 0.4); }',` | rgba(219,39,119,0.4) | sombra · botão, hover |
