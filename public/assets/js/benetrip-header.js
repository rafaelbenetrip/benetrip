/**
 * Benetrip Header Component — v2.2
 * Componente de header compartilhado entre todas as páginas.
 * Injeta automaticamente o header, o menu lateral e o overlay.
 *
 * v2.2: cores vêm de tokens.css (as --bh-* apontam para var(--cor-*)); foco
 *       visível no padrão do site (sem outline: none nos :focus-visible).
 * v2.1: header de fundo branco (o logo azul e laranja sumia no degradê);
 *       o mesmo conjunto de 7 links no topo em todas as páginas, sem emoji;
 *       menu lateral sem emoji e com acentos; Tripinha em medalhão leve.
 * v2.0: header scroll-aware, dropdown com perfil, breadcrumb, badge.
 *
 * USO: Adicione ao <body> de qualquer página:
 *   <div id="benetrip-header-root"></div>
 *   <script src="/assets/js/benetrip-header.js"></script>
 * e, no <head>, /assets/css/benetrip-base.css (reserva a altura do header
 * para o conteúdo não pular quando o script injeta o HTML).
 *
 * Sempre com a barra inicial: páginas em pasta (/escapadas/curitiba) não
 * encontram o script por caminho relativo.
 */

(function () {
  'use strict';

  // --- Caminhos do header sao absolutos, sempre a partir da raiz ---
  //
  // O header calculava o prefixo dos assets a partir do src do proprio script
  // e devolvia '' (caminho relativo) para todas as paginas. Isso funciona em
  // /voos ou /descobrir-destinos, que ficam na raiz, mas quebra em qualquer
  // URL com pasta: em /escapadas/curitiba o navegador resolvia 'logo1.png'
  // como /escapadas/logo1.png (404) e o logo aparecia como imagem quebrada.
  // O site inteiro e servido a partir da raiz do dominio, entao o prefixo
  // correto para todas as paginas e sempre '/'.
  const BASE = '/';

  // --- Contexto da pagina atual (para breadcrumb) ---
  const PAGE_CONTEXT = (function () {
    const map = {
      'descobrir-destinos': { label: 'Descobrir Destinos' },
      'todos-destinos': { label: 'Todos os Destinos' },
      'voos': { label: 'Busca de Voos' },
      'voos-baratos': { label: 'Voos Baratos' },
      'comparar-voos': { label: 'Comparar Voos' },
      'vai-e-vem': { label: 'Vai e Vem' },
      'escapadas': { label: 'Escapadas' },
      'destinos-baratos': { label: 'Destinos Baratos' },
      'roteiro-viagem': { label: 'Planejar Roteiro' },
      'minha-conta': { label: 'Minha Conta' },
      'quemsomos': { label: 'Quem Somos' },
      'perguntasfrequentes': { label: 'FAQ' },
    };
    // Em /escapadas/curitiba a ferramenta esta no primeiro segmento e a
    // cidade no ultimo: percorrer os segmentos acha o contexto nos dois
    // formatos de URL, com e sem pasta.
    const segments = window.location.pathname.split('/').filter(Boolean);
    for (const segment of segments) {
      const context = map[segment.replace('.html', '')];
      if (context) return context;
    }
    return null;
  })();

  // --- HTML do componente ---
  const HEADER_HTML = `
    <!-- Overlay -->
    <div class="bh-overlay" id="bh-overlay"></div>

    <!-- Menu lateral -->
    <nav class="bh-sidenav" id="bh-sidenav" aria-label="Menu de navegação">
      <div class="bh-sidenav-header">
        <img src="${BASE}assets/images/tripinha/tripinha-medalhao.webp"
             alt="" width="56" height="56"
             onerror="this.style.display='none'">
        <div>
          <p class="bh-sidenav-title">Menu Benetrip</p>
          <p class="bh-sidenav-sub">Sua parceira de viagem</p>
        </div>
      </div>

      <!-- As NOVE ferramentas da Benetrip, sempre as mesmas e nesta ordem,
           em URLs canônicas sem .html (cleanUrls no vercel.json). -->
      <div class="bh-nav-group">
        <p class="bh-nav-group-title">Ferramentas</p>
        <a href="/descobrir-destinos" class="bh-nav-item">Descobrir Destinos</a>
        <a href="/todos-destinos" class="bh-nav-item">Todos os Destinos</a>
        <a href="/comparar-voos" class="bh-nav-item">Comparar Voos</a>
        <a href="/voos-baratos" class="bh-nav-item">Voos Baratos</a>
        <a href="/voos" class="bh-nav-item">Busca de Voos</a>
        <a href="/vai-e-vem" class="bh-nav-item">Vai e Vem</a>
        <a href="/escapadas" class="bh-nav-item">Escapadas</a>
        <a href="/destinos-baratos" class="bh-nav-item">Destinos Baratos</a>
        <a href="/roteiro-viagem" class="bh-nav-item">Roteiro de Viagem</a>
      </div>

      <div class="bh-nav-group" data-auth-show="logged-in" style="display:none">
        <p class="bh-nav-group-title">Minha Conta</p>
        <a href="/minha-conta" class="bh-nav-item">Histórico de Buscas</a>
        <a href="/minha-conta#destinos" class="bh-nav-item">Destinos Salvos</a>
        <a href="/minha-conta#roteiros" class="bh-nav-item">Roteiros Salvos</a>
      </div>

      <div class="bh-nav-group">
        <p class="bh-nav-group-title">Páginas</p>
        <a href="/" class="bh-nav-item">Início</a>
        <a href="/quemsomos" class="bh-nav-item">Quem Somos</a>
        <a href="/perguntasfrequentes" class="bh-nav-item">Perguntas Frequentes</a>
      </div>

      <div class="bh-nav-group">
        <p class="bh-nav-group-title">Redes</p>
        <a href="https://www.instagram.com/benetrip.oficial/" class="bh-nav-item" target="_blank" rel="noopener">Instagram</a>
      </div>

      <div class="bh-nav-group">
        <p class="bh-nav-group-title">Políticas</p>
        <a href="/termos" class="bh-nav-item">Termos de Uso</a>
        <a href="/privacidade" class="bh-nav-item">Privacidade</a>
        <a href="/cookies" class="bh-nav-item">Cookies</a>
      </div>
    </nav>

    <!-- Header principal -->
    <header class="bh-header" id="bh-header">
      <div class="bh-header-inner">
        <div class="bh-header-left">
          <button class="bh-menu-btn" id="bh-menu-btn" aria-label="Abrir menu" aria-expanded="false" aria-controls="bh-sidenav">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <a href="/" class="bh-logo-link" aria-label="Benetrip, página inicial">
            <img src="${BASE}assets/images/logo/logo-benetrip-header.webp" alt="Benetrip" class="bh-logo"
                 width="124" height="56"
                 onerror="this.classList.add('bh-logo-fallback')">
          </a>
          ${PAGE_CONTEXT ? `<div class="bh-breadcrumb" id="bh-breadcrumb"><span class="bh-breadcrumb-sep" aria-hidden="true">&#x203A;</span><span class="bh-breadcrumb-current">${PAGE_CONTEXT.label}</span></div>` : ''}
        </div>

        <nav class="bh-header-nav" aria-label="Navegação principal">
          <!-- Os mesmos 7 atalhos em todas as páginas -->
          <a href="/descobrir-destinos" class="bh-nav-link">Descobrir</a>
          <a href="/destinos-baratos" class="bh-nav-link">Destinos Baratos</a>
          <a href="/escapadas" class="bh-nav-link">Escapadas</a>
          <a href="/vai-e-vem" class="bh-nav-link">Vai e Vem</a>
          <a href="/todos-destinos" class="bh-nav-link">Todos os Destinos</a>
          <a href="/voos" class="bh-nav-link">Voos</a>
          <a href="/roteiro-viagem" class="bh-nav-link">Roteiro</a>
        </nav>

        <div class="bh-header-auth">
          <!-- Botão Entrar (deslogado) -->
          <button class="bh-login-btn" data-auth="login-btn" id="bh-login-btn" aria-label="Entrar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <span>Entrar</span>
          </button>

          <!-- Menu do usuário (logado) -->
          <div class="bh-user-menu" data-auth="user-menu" id="bh-user-menu" style="display:none">
            <span class="bh-user-name" data-auth="user-name" id="bh-user-name"></span>
            <div class="bh-avatar-wrapper" id="bh-avatar-wrapper" role="button" tabindex="0" aria-label="Abrir menu da conta">
              <img class="bh-user-avatar" data-auth="user-avatar" id="bh-user-avatar" alt="Avatar do usuário">
              <div class="bh-user-initials" data-auth="user-initials" id="bh-user-initials"></div>
              <span class="bh-notification-badge" id="bh-notification-badge" style="display:none"></span>
            </div>

            <!-- Dropdown -->
            <div class="bh-dropdown" id="bh-dropdown">
              <div class="bh-dropdown-profile" id="bh-dropdown-profile">
                <div class="bh-dropdown-avatar" id="bh-dropdown-avatar-wrapper">
                  <img id="bh-dropdown-avatar-img" alt="" style="display:none">
                  <div class="bh-dropdown-initials" id="bh-dropdown-initials"></div>
                </div>
                <div class="bh-dropdown-info">
                  <span class="bh-dropdown-name" id="bh-dropdown-name"></span>
                  <span class="bh-dropdown-email" id="bh-dropdown-email"></span>
                </div>
              </div>
              <div class="bh-dropdown-stats" id="bh-dropdown-stats">
                <div class="bh-stat">
                  <span class="bh-stat-value" id="bh-stat-searches">-</span>
                  <span class="bh-stat-label">Buscas</span>
                </div>
                <div class="bh-stat">
                  <span class="bh-stat-value" id="bh-stat-destinations">-</span>
                  <span class="bh-stat-label">Destinos</span>
                </div>
                <div class="bh-stat">
                  <span class="bh-stat-value" id="bh-stat-itineraries">-</span>
                  <span class="bh-stat-label">Roteiros</span>
                </div>
              </div>
              <div class="bh-dropdown-divider"></div>
              <a href="/minha-conta" class="bh-dropdown-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                Minha Conta
              </a>
              <a href="/minha-conta#historico" class="bh-dropdown-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
                Histórico
              </a>
              <a href="/minha-conta#destinos" class="bh-dropdown-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                </svg>
                Destinos Salvos
              </a>
              <a href="/minha-conta#roteiros" class="bh-dropdown-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                </svg>
                Roteiros Salvos
              </a>
              <div class="bh-dropdown-divider"></div>
              <button class="bh-logout-btn" data-auth="logout-btn" id="bh-logout-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Sair
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  `;

  // --- CSS do componente ---
  // Cores só de tokens.css (a página carrega o arquivo antes deste script).
  // Texto laranja sobre branco não passa em contraste (2,96:1): laranja aqui
  // é detalhe (borda, sublinhado), o texto fica no cinza escuro.
  const HEADER_CSS = `
    :root {
      --bh-orange: var(--cor-marca-laranja);
      --bh-blue:   var(--cor-marca-azul);
      --bh-white:  var(--cor-fundo-card);
      --bh-dark:   var(--cor-texto);
      --bh-line:   var(--cor-borda);
      --bh-soft:   var(--cor-fundo-pagina);
      --bh-muted:  var(--cor-texto-secundario);
      --bh-transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* === Overlay === */
    .bh-overlay {
      position: fixed;
      inset: 0;
      background: var(--cor-sobreposicao);
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.3s ease, visibility 0.3s ease;
      z-index: 999;
    }
    .bh-overlay.active { opacity: 1; visibility: visible; }

    /* === Menu lateral === */
    .bh-sidenav {
      position: fixed;
      top: 0; left: -320px;
      width: 310px;
      height: 100vh;
      height: 100dvh;
      background: var(--bh-white);
      box-shadow: var(--sombra-elevada);
      transition: left 0.35s cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 1000;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
    }
    .bh-sidenav.open { left: 0; }

    .bh-sidenav-header {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 20px 22px;
      border-bottom: 3px solid var(--bh-orange);
    }
    .bh-sidenav-header img { width: 56px; height: 56px; border-radius: 50%; flex-shrink: 0; }
    .bh-sidenav-title {
      font-family: 'Poppins', sans-serif;
      font-size: 1.05rem; font-weight: 700;
      color: var(--bh-dark);
      margin: 0;
    }
    .bh-sidenav-sub { font-family: 'Montserrat', sans-serif; font-size: 0.82rem; color: var(--bh-muted); margin: 2px 0 0; }

    .bh-nav-group { padding: 6px 0; border-bottom: 1px solid var(--bh-line); }
    .bh-nav-group:last-child { border: none; }

    .bh-nav-group-title {
      font-family: 'Poppins', sans-serif;
      font-size: 0.72rem; font-weight: 700;
      color: var(--bh-dark);
      padding: 14px 22px 6px;
      margin: 0;
      text-transform: uppercase;
      letter-spacing: 0.6px;
    }

    .bh-nav-item {
      display: flex;
      align-items: center;
      padding: 12px 22px;
      color: var(--bh-dark);
      text-decoration: none;
      font-family: 'Montserrat', sans-serif;
      font-size: 0.92rem; font-weight: 500;
      transition: background var(--bh-transition), border-color var(--bh-transition);
      border-left: 3px solid transparent;
    }
    .bh-nav-item:hover, .bh-nav-item:focus-visible {
      background: var(--bh-soft);
      border-left-color: var(--bh-orange);
    }
    .bh-nav-item.active { border-left-color: var(--bh-orange); font-weight: 700; }

    /* === Header === */
    .bh-header {
      background: var(--bh-white);
      position: sticky;
      top: 0;
      z-index: 100;
      border-bottom: 1px solid var(--bh-line);
      transition: box-shadow 0.3s ease;
    }
    .bh-header.bh-scrolled { box-shadow: var(--sombra-card); }

    .bh-header-inner {
      max-width: 1240px;
      margin: 0 auto;
      padding: 8px 16px;
      min-height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .bh-header-left { display: flex; align-items: center; gap: 10px; min-width: 0; }

    .bh-menu-btn {
      background: var(--bh-white);
      border: 1.5px solid var(--bh-line);
      border-radius: 10px;
      width: 44px; height: 44px;
      cursor: pointer;
      color: var(--bh-dark);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: border-color var(--bh-transition);
    }
    .bh-menu-btn:hover, .bh-menu-btn:focus-visible { border-color: var(--bh-orange); }
    .bh-menu-btn svg { width: 22px; height: 22px; }

    .bh-logo-link { display: flex; align-items: center; text-decoration: none; }
    .bh-logo { height: 44px; width: auto; display: block; }
    /* Arquivo fora do ar: o alt vira o nome da marca, em vez de imagem quebrada */
    .bh-logo.bh-logo-fallback {
      height: auto;
      font-family: 'Poppins', sans-serif;
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--bh-dark);
      white-space: nowrap;
    }

    /* Breadcrumb: só aparece quando os links do topo estão escondidos */
    .bh-breadcrumb {
      display: none;
      align-items: center;
      gap: 6px;
      font-family: 'Montserrat', sans-serif;
      font-size: 0.78rem;
      color: var(--bh-dark);
      white-space: nowrap;
    }
    .bh-breadcrumb-sep { font-size: 1rem; color: var(--bh-orange); }
    .bh-breadcrumb-current { font-weight: 600; }

    /* -- Links do topo -- */
    .bh-header-nav { display: none; gap: 2px; }
    .bh-nav-link {
      color: var(--bh-dark);
      text-decoration: none;
      font-family: 'Montserrat', sans-serif;
      font-size: 0.84rem; font-weight: 500;
      padding: 8px 10px;
      border-bottom: 2px solid transparent;
      transition: border-color var(--bh-transition);
      white-space: nowrap;
    }
    .bh-nav-link:hover, .bh-nav-link:focus-visible { border-bottom-color: var(--bh-orange); }
    .bh-nav-link.active { border-bottom-color: var(--bh-orange); font-weight: 700; }

    /* -- Área de login -- */
    .bh-header-auth { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

    .bh-login-btn {
      display: flex; align-items: center; gap: 6px;
      min-height: 44px;
      padding: 8px 16px;
      background: var(--bh-white);
      color: var(--bh-dark);
      border: 1.5px solid var(--bh-orange);
      border-radius: 22px;
      font-family: 'Poppins', sans-serif;
      font-size: 13px; font-weight: 600;
      cursor: pointer;
      transition: background var(--bh-transition);
      white-space: nowrap;
    }
    .bh-login-btn:hover, .bh-login-btn:focus-visible { background: var(--bh-soft); }
    .bh-login-btn svg { width: 16px; height: 16px; }

    /* -- Menu do usuário -- */
    .bh-user-menu { display: flex; align-items: center; gap: 8px; position: relative; }
    .bh-user-name {
      font-family: 'Montserrat', sans-serif;
      font-size: 13px; font-weight: 500;
      color: var(--bh-dark);
      max-width: 110px;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .bh-avatar-wrapper { position: relative; cursor: pointer; }
    .bh-user-avatar {
      width: 36px; height: 36px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid var(--bh-orange);
    }
    .bh-user-initials {
      width: 36px; height: 36px;
      border-radius: 50%;
      background: var(--bh-dark);
      color: var(--bh-white);
      display: none;
      align-items: center; justify-content: center;
      font-family: 'Poppins', sans-serif;
      font-size: 14px; font-weight: 700;
    }

    .bh-notification-badge {
      position: absolute;
      top: -2px; right: -2px;
      min-width: 16px; height: 16px;
      background: var(--bh-dark);
      color: var(--bh-white);
      font-size: 10px;
      font-weight: 700;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 4px;
      border: 2px solid var(--bh-white);
      font-family: 'Poppins', sans-serif;
    }

    /* -- Dropdown -- */
    .bh-dropdown {
      display: none;
      position: absolute;
      top: calc(100% + 10px); right: 0;
      background: var(--bh-white);
      border-radius: 16px;
      box-shadow: var(--sombra-elevada);
      min-width: 280px;
      z-index: 1000;
      overflow: hidden;
    }
    .bh-dropdown.active { display: block; }

    .bh-dropdown-profile {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: var(--bh-soft);
    }
    .bh-dropdown-avatar { width: 44px; height: 44px; border-radius: 50%; flex-shrink: 0; overflow: hidden; }
    .bh-dropdown-avatar img { width: 100%; height: 100%; object-fit: cover; }
    .bh-dropdown-initials {
      width: 44px; height: 44px;
      border-radius: 50%;
      background: var(--bh-dark);
      color: var(--bh-white);
      display: flex;
      align-items: center; justify-content: center;
      font-family: 'Poppins', sans-serif;
      font-size: 18px; font-weight: 700;
    }
    .bh-dropdown-info { display: flex; flex-direction: column; min-width: 0; }
    .bh-dropdown-name {
      font-family: 'Poppins', sans-serif;
      font-size: 14px; font-weight: 600;
      color: var(--bh-dark);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .bh-dropdown-email {
      font-family: 'Montserrat', sans-serif;
      font-size: 12px;
      color: var(--bh-muted);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }

    .bh-dropdown-stats {
      display: flex;
      justify-content: space-around;
      padding: 12px 16px;
      border-bottom: 1px solid var(--bh-line);
    }
    .bh-stat { display: flex; flex-direction: column; align-items: center; gap: 2px; }
    .bh-stat-value { font-family: 'Poppins', sans-serif; font-size: 16px; font-weight: 700; color: var(--bh-dark); }
    .bh-stat-label {
      font-family: 'Montserrat', sans-serif;
      font-size: 10px;
      color: var(--bh-muted);
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    .bh-dropdown-item, .bh-dropdown button {
      display: flex; align-items: center; gap: 10px;
      width: 100%;
      padding: 11px 16px;
      border: none; background: none;
      font-family: 'Montserrat', sans-serif;
      font-size: 13px;
      color: var(--bh-dark);
      text-decoration: none;
      cursor: pointer;
      transition: background 0.15s;
    }
    .bh-dropdown-item:hover, .bh-dropdown button:hover { background: var(--bh-soft); }
    .bh-dropdown-divider { height: 1px; background: var(--bh-line); margin: 4px 0; }

    /* === Responsivo ===
       Até 1179px os 7 links não cabem ao lado do logo: ficam no menu lateral
       e o breadcrumb mostra onde a pessoa está. Acima disso, os links ficam
       visíveis em todas as páginas, sempre os mesmos. */
    @media (min-width: 641px) and (max-width: 1179px) {
      .bh-breadcrumb { display: flex; }
    }
    @media (min-width: 1180px) {
      .bh-header-nav { display: flex; }
      .bh-logo { height: 48px; }
    }
    @media (max-width: 640px) {
      .bh-login-btn span { display: none; }
      .bh-login-btn { padding: 8px 12px; }
      .bh-user-name { display: none; }
      .bh-sidenav { width: 280px; left: -290px; }
      .bh-logo { height: 40px; }
      .bh-dropdown { min-width: 260px; right: -8px; }
    }

    @media (prefers-reduced-motion: reduce) {
      .bh-sidenav, .bh-overlay, .bh-header { transition-duration: 0.01ms !important; }
    }
  `;

  // --- Injetar CSS ---
  function injectStyles() {
    if (document.getElementById('bh-styles')) return;
    const style = document.createElement('style');
    style.id = 'bh-styles';
    style.textContent = HEADER_CSS;
    document.head.appendChild(style);
  }

  // --- Injetar HTML ---
  function injectHTML() {
    const root = document.getElementById('benetrip-header-root');
    if (!root) {
      console.warn('[BenetripHeader] #benetrip-header-root não encontrado.');
      return;
    }
    root.innerHTML = HEADER_HTML;
  }

  // --- Destacar link ativo com base na URL atual ---
  function highlightActiveLink() {
    // Primeiro segmento da URL: /escapadas/curitiba marca "Escapadas"
    const atual = (window.location.pathname.split('/').filter(Boolean)[0] || '').replace('.html', '');
    document.querySelectorAll('.bh-nav-link, .bh-nav-item').forEach(link => {
      const href = (link.getAttribute('href') || '');
      if (!href.startsWith('/') || href.includes('#')) return;
      const alvo = href.split('/').filter(Boolean)[0] || '';
      if (alvo === atual) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  // --- Scroll-aware header ---
  function initScrollBehavior() {
    const header = document.getElementById('bh-header');
    if (!header) return;

    let lastScrollY = 0;
    let ticking = false;

    function onScroll() {
      lastScrollY = window.scrollY;
      if (!ticking) {
        requestAnimationFrame(() => {
          if (lastScrollY > 60) {
            header.classList.add('bh-scrolled');
          } else {
            header.classList.remove('bh-scrolled');
          }
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    // Check initial state
    onScroll();
  }

  // --- Controles do sidenav ---
  function initNav() {
    const sidenav  = document.getElementById('bh-sidenav');
    const overlay  = document.getElementById('bh-overlay');
    const menuBtn  = document.getElementById('bh-menu-btn');
    if (!sidenav || !overlay || !menuBtn) return;

    function openNav() {
      sidenav.classList.add('open');
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
      menuBtn.setAttribute('aria-expanded', 'true');
    }
    function closeNav() {
      sidenav.classList.remove('open');
      overlay.classList.remove('active');
      document.body.style.overflow = '';
      menuBtn.setAttribute('aria-expanded', 'false');
    }

    menuBtn.addEventListener('click', () =>
      sidenav.classList.contains('open') ? closeNav() : openNav()
    );
    overlay.addEventListener('click', closeNav);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });

    sidenav.querySelectorAll('.bh-nav-item').forEach(link => {
      link.addEventListener('click', () => setTimeout(closeNav, 150));
    });

    window.BenetripHeader = window.BenetripHeader || {};
    window.BenetripHeader.openNav  = openNav;
    window.BenetripHeader.closeNav = closeNav;
  }

  // --- Carregar stats do usuario para o dropdown ---
  async function loadUserStats() {
    if (typeof BenetripAuth === 'undefined') return;
    try {
      const [searches, destinations, itineraries] = await Promise.all([
        BenetripAuth.getSearchHistory(1, 0).then(r => null).catch(() => null),
        BenetripAuth.getSavedDestinations().catch(() => []),
        BenetripAuth.getSavedItineraries().catch(() => []),
      ]);

      const searchEl = document.getElementById('bh-stat-searches');
      const destEl = document.getElementById('bh-stat-destinations');
      const itinEl = document.getElementById('bh-stat-itineraries');

      if (destEl) destEl.textContent = (destinations || []).length;
      if (itinEl) itinEl.textContent = (itineraries || []).length;
      // Searches count not easily available, leave as dash or update if we get it
    } catch (e) {
      // Stats are non-critical, silently fail
    }
  }

  // --- Integracao com BenetripAuth ---
  function initAuth() {
    const loginBtn  = document.getElementById('bh-login-btn');
    const userMenu  = document.getElementById('bh-user-menu');
    const userAvatar = document.getElementById('bh-user-avatar');
    const userInitials = document.getElementById('bh-user-initials');
    const userName  = document.getElementById('bh-user-name');
    const logoutBtn = document.getElementById('bh-logout-btn');
    const dropdown  = document.getElementById('bh-dropdown');
    const avatarWrapper = document.getElementById('bh-avatar-wrapper');
    const userMenuContainer = document.getElementById('bh-user-menu');

    if (!loginBtn) return;

    function showUser(user) {
      loginBtn.style.display = 'none';
      userMenu.style.display = 'flex';

      // Mostrar grupos "logged-in" no sidenav
      document.querySelectorAll('[data-auth-show="logged-in"]').forEach(el => {
        el.style.display = '';
      });

      if (typeof BenetripAuth !== 'undefined') {
        const name   = BenetripAuth.getUserDisplayName();
        const avatar = BenetripAuth.getUserAvatar();
        const email  = user?.email || '';
        userName.textContent = name;

        // Update dropdown profile
        const dropdownName = document.getElementById('bh-dropdown-name');
        const dropdownEmail = document.getElementById('bh-dropdown-email');
        const dropdownAvatarImg = document.getElementById('bh-dropdown-avatar-img');
        const dropdownInitials = document.getElementById('bh-dropdown-initials');

        if (dropdownName) dropdownName.textContent = name;
        if (dropdownEmail) dropdownEmail.textContent = email;

        if (avatar) {
          userAvatar.src = avatar;
          userAvatar.style.display = 'block';
          userInitials.style.display = 'none';
          if (dropdownAvatarImg) {
            dropdownAvatarImg.src = avatar;
            dropdownAvatarImg.style.display = 'block';
          }
          if (dropdownInitials) dropdownInitials.style.display = 'none';
        } else {
          userAvatar.style.display = 'none';
          userInitials.style.display = 'flex';
          userInitials.textContent = name.charAt(0).toUpperCase();
          if (dropdownAvatarImg) dropdownAvatarImg.style.display = 'none';
          if (dropdownInitials) {
            dropdownInitials.style.display = 'flex';
            dropdownInitials.textContent = name.charAt(0).toUpperCase();
          }
        }

        // Load stats in background
        loadUserStats();
      }
    }

    function showLogin() {
      loginBtn.style.display = 'flex';
      userMenu.style.display = 'none';
      document.querySelectorAll('[data-auth-show="logged-in"]').forEach(el => {
        el.style.display = 'none';
      });
    }

    // Toggle dropdown
    if (avatarWrapper) {
      avatarWrapper.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('active');
      });
      avatarWrapper.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          dropdown.classList.toggle('active');
        }
      });
    }

    // Fechar dropdown ao clicar fora
    document.addEventListener('click', e => {
      if (dropdown && !userMenuContainer.contains(e.target)) {
        dropdown.classList.remove('active');
      }
    });

    // Logout
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        if (typeof BenetripAuth !== 'undefined') {
          try { await BenetripAuth.signOut(); } catch (e) { /* ignore */ }
        }
        window.location.href = '/';
      });
    }

    // Login modal
    loginBtn.addEventListener('click', () => {
      if (typeof BenetripLoginModal !== 'undefined') {
        BenetripLoginModal.open();
      } else {
        window.location.href = '/';
      }
    });

    // Escutar mudancas de auth
    if (typeof BenetripAuth !== 'undefined') {
      BenetripAuth.onAuthChange((event, user) => {
        user ? showUser(user) : showLogin();
      });
      // Estado inicial
      setTimeout(() => {
        const user = BenetripAuth.getUser?.();
        user ? showUser(user) : showLogin();
      }, 300);
    }
  }

  // --- Notificacoes (API publica) ---
  function setNotificationCount(count) {
    const badge = document.getElementById('bh-notification-badge');
    if (!badge) return;
    if (count > 0) {
      badge.textContent = count > 9 ? '9+' : count;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }

  // --- Bootstrap ---
  function init() {
    injectStyles();
    injectHTML();
    initNav();
    highlightActiveLink();
    initScrollBehavior();

    if (typeof BenetripAuth !== 'undefined') {
      initAuth();
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        setTimeout(initAuth, 500);
      });
    }

    // Expor API publica
    window.BenetripHeader = window.BenetripHeader || {};
    window.BenetripHeader.setNotificationCount = setNotificationCount;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
