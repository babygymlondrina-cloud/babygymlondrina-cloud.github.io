// ─── Baby Gym — Dados da unidade nas páginas públicas ─────────────────────────
// Carregado por index.html, ads.html e privacidade.html (issue #797). As três páginas não têm cópia de nome,
// WhatsApp, endereço, CNPJ ou e-mail: tudo vem do config/dadosUnidade, por GET /publico/unidade.
// Falha fechado: sem o doc, ou com campo obrigatório faltando, a página mostra um aviso neutro e nenhum dado.
//
// Marcação no HTML:
//   data-unidade="campo"        recebe o texto do campo (textContent)
//   data-unidade-link="tipo"    recebe o href: whatsapp, mapa, instagram, email
//   data-unidade-bloco          nasce `hidden` e aparece quando os dados chegam
//   data-unidade-aviso          nasce `hidden` e aparece quando os dados não chegam
//
// Precisa de config.js, crm-config.js e shared.js antes dele. Nunca commite sem rodar: npm run lint && npm test
const PaginaPublica = (function () {
  const TIMEOUT_MS = 10000;

  /** Lê e confere os dados da unidade para `consumidor` (`ConfigNegocio`). Rejeita se algo falta. */
  async function _ler(consumidor) {
    let relogio;
    const limite = new Promise(function (_, rejeitar) {
      relogio = setTimeout(function () {
        rejeitar(new Error('tempo esgotado'));
      }, TIMEOUT_MS);
    });
    try {
      const pedido = ApiHttp.criar({ getToken: null, tag: '[UNIDADE]' }).get('/publico/unidade');
      const corpo = await Promise.race([pedido, limite]);
      const unidade = aplicarDadosUnidade({}, corpo && corpo.unidade);
      const falta = ConfigNegocio.faltando({ unidade }, consumidor);
      if (falta.length) throw new Error('falta ' + falta.join(', '));
      return unidade;
    } finally {
      clearTimeout(relogio);
    }
  }

  /** Os endereços montados com os dados da unidade; `null` = sem link. */
  function links(unidade, campoTexto) {
    const texto = campoTexto ? '?text=' + encodeURIComponent(unidade[campoTexto]) : '';
    const perfil = String(unidade.instagram || '').replace(/^@/, '');
    return {
      whatsapp: 'https://wa.me/' + unidade.whatsapp + texto,
      mapa: /^https:\/\//i.test(unidade.linkMapa || '') ? unidade.linkMapa : null,
      instagram: perfil ? 'https://www.instagram.com/' + encodeURIComponent(perfil) : null,
      email: unidade.email ? 'mailto:' + unidade.email : null,
    };
  }

  function _mostrar(seletor, visivel) {
    document.querySelectorAll(seletor).forEach(function (el) {
      el.hidden = !visivel;
    });
  }

  function _preencher(unidade, campoTexto, titulo) {
    const textos = Object.assign({}, unidade, {
      whatsapp: telefoneParaExibir(unidade.whatsapp),
    });
    document.querySelectorAll('[data-unidade]').forEach(function (el) {
      el.textContent = textos[el.dataset.unidade] || '';
    });
    document.title = titulo(unidade.nome);
    _mostrar('[data-unidade-aviso]', false);
    _mostrar('[data-unidade-bloco]', true);
    const destinos = links(unidade, campoTexto);
    document.querySelectorAll('[data-unidade-link]').forEach(function (el) {
      const href = destinos[el.dataset.unidadeLink];
      if (href) el.setAttribute('href', href);
      else el.hidden = true; // link que não serve não vira botão morto
    });
  }

  /**
   * Liga a página. `consumidor`: o que ela exige (`ConfigNegocio`). `campoTexto`: o campo com o texto do botão do
   * WhatsApp. `titulo(nome)`: o título da aba. `aoAbrirWhatsapp`: o rastreio do clique, chamado só quando o
   * WhatsApp vai abrir (um clique sem destino não é conversão).
   */
  function iniciar({ consumidor, campoTexto, titulo, aoAbrirWhatsapp }) {
    // O mesmo ajuste do planos.html e do crm.html: `/hml/` lê o config de homologação.
    if (window.location.pathname.startsWith('/hml/')) BGL_CONFIG.env = 'hml';

    let carga = null;
    function carregar() {
      if (!carga) {
        carga = _ler(consumidor).then(
          function (unidade) {
            _preencher(unidade, campoTexto, titulo);
          },
          function (err) {
            carga = null; // o próximo clique tenta de novo
            console.warn('[UNIDADE] Dados indisponíveis:', err.message);
            _mostrar('[data-unidade-aviso]', true);
            throw err;
          },
        );
      }
      return carga;
    }

    const botao = document.querySelector('[data-unidade-botao]');
    if (botao) {
      let esperando = false;
      // Sem href o navegador não transforma o Enter em clique.
      botao.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && !botao.hasAttribute('href')) botao.click();
      });
      botao.addEventListener('click', async function (ev) {
        if (botao.hasAttribute('href')) {
          if (aoAbrirWhatsapp) aoAbrirWhatsapp();
          return; // o link segue o caminho normal
        }
        ev.preventDefault();
        if (esperando) return;
        esperando = true;
        botao.setAttribute('aria-busy', 'true');
        try {
          await carregar();
          if (aoAbrirWhatsapp) aoAbrirWhatsapp();
          window.location.href = botao.href;
        } catch {
          // o aviso já está na tela
        } finally {
          esperando = false;
          botao.removeAttribute('aria-busy');
        }
      });
    }

    carregar().catch(function () {});
  }

  return { iniciar, links };
})();
