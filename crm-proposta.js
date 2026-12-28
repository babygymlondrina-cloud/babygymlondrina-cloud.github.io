// ─── Baby Gym Londrina — Formulário nativo da proposta no CRM ────────────────
// Issues #535 e #536 (épico #533). Carregado SÓ pelo crm.html, na aba 📋 Propostas,
// no lugar do `iframe` que embutia o proposta.html.
//
// O que mora aqui: DOM do formulário, "Propostas" e o fluxo gerar → prévia →
// enviar. O que NÃO mora aqui:
//  - preço, desconto e texto da proposta: são do servidor (`POST /leads/{id}/propostas`
//    com `edicao`); a tela não valida nada além do tipo do `input`. Os valores do cartão
//    "A família vai ver" (#751) são só prévia, pelo `BGL_PRECO.resumoDosPlanos`. O 422 do servidor
//    (`erros: [{campo, mensagem}]`) aparece debaixo do campo;
//  - lógica sem DOM: `PropostaPrefill` e `PropostaForm` (shared.js);
//  - HTTP: o `ApiClient` do crm.html (por cima do `ApiHttp`), injetado em `criar`;
//  - o envio ao cliente: a MESMA prévia (`PreviaDialog`) e a mesma rota `…/enviar`
//    da proposta padrão. Nunca um segundo envio.
//
// Depende dos globais `BGL_CONST`, `normalizeTelefone`, `parseValorBRL`, `PropostaPrefill`,
// `PropostaForm` (shared.js e constants.js, carregados antes de `criar` rodar).
//
// Nunca commite sem rodar: npm run lint && npm test

const CrmProposta = (function () {
  const PLANO = () => BGL_CONST.PLANO;

  /** Nome do plano para a tela (resumo e atalhos de campanha). */
  const NOME_PLANO = (p) => p.charAt(0).toUpperCase() + p.slice(1);

  /** Markup estático do formulário (nenhum dado de família entra aqui). */
  function _html() {
    const pilula = (id, texto) =>
      '<label class="pf-pilula"><input type="checkbox" id="' + id + '" /> ' + texto + '</label>';
    return (
      '<div id="pf-sem-lead" class="aviso aviso-info" hidden>' +
      'Esta proposta não está ligada a um lead. Busque a família ou cadastre-a em ➕ Agendar, ' +
      'e abra a proposta a partir dela. Sem lead, a proposta não é gerada.' +
      '</div>' +
      '<form id="pf-form" class="pf-form" novalidate>' +
      '<div class="pf-colunas">' +
      '<div class="pf-principal">' +
      // ── Família ──
      '<section class="pf-cartao" aria-labelledby="pf-t-familia">' +
      '<h3 id="pf-t-familia" class="pf-cartao-titulo">Família</h3>' +
      '<div class="pf-grade">' +
      '<div class="pf-campo">' +
      '<label for="pf-mae">Pai ou mãe</label>' +
      '<input type="text" id="pf-mae" class="pe-input" placeholder="Ex: Ana Paula" autocomplete="off" />' +
      '<div class="pf-erro" data-erro="mae" hidden></div>' +
      '</div>' +
      '<div class="pf-campo">' +
      '<label for="pf-filho">Bebê</label>' +
      '<input type="text" id="pf-filho" class="pe-input" placeholder="Ex: Pedro" autocomplete="off" />' +
      '<div class="pf-erro" data-erro="filho" hidden></div>' +
      '</div>' +
      '<div class="pf-campo">' +
      '<label for="pf-sexo">Sexo</label>' +
      '<select id="pf-sexo" class="pe-input">' +
      '<option value="m">Menino</option><option value="f">Menina</option>' +
      '</select>' +
      '<div class="pf-erro" data-erro="sexo" hidden></div>' +
      '</div>' +
      '<div class="pf-campo">' +
      '<label for="pf-turma">Turma</label>' +
      // As opções vêm do `config/turmas` (`_montarTurmas`, #564): o select nasce só com "Sem turma".
      '<select id="pf-turma" class="pe-input"><option value="">— Sem turma —</option></select>' +
      '<div id="pf-turmas-aviso" class="pf-dica" hidden>Não consegui carregar as turmas agora. Sem elas não dá para gerar a proposta: feche e abra de novo.</div>' +
      '<div class="pf-erro" data-erro="turma" hidden></div>' +
      '</div>' +
      '</div>' +
      '</section>' +
      // ── O link ──
      '<section class="pf-cartao" aria-labelledby="pf-t-link">' +
      '<h3 id="pf-t-link" class="pf-cartao-titulo">O link</h3>' +
      '<div class="pf-campo">' +
      '<label for="pf-tipo">Tipo</label>' +
      '<select id="pf-tipo" class="pe-input">' +
      '<option value="primeira">Primeira Experiência</option>' +
      '<option value="renovacao">Renovação</option>' +
      '</select>' +
      '<div class="pf-erro" data-erro="tipo" hidden></div>' +
      '</div>' +
      '<div id="pf-pe-linha" class="pf-pe">' +
      '<input type="checkbox" id="pf-pe-paga" />' +
      '<label for="pf-pe-paga">Primeira Experiência paga — abater do plano</label>' +
      '<label class="pf-pe-valor-rotulo" for="pf-pe-valor">valor</label>' +
      '<input type="text" id="pf-pe-valor" class="pe-input pf-pe-valor" inputmode="decimal" ' +
      'placeholder="padrão" autocomplete="off" ' +
      'title="Valor que a família PAGOU na PE (R$). Vazio = valor padrão da PE na configuração." />' +
      '</div>' +
      '<div class="pf-erro" data-erro="pe" hidden></div>' +
      '<div class="pf-erro" data-erro="peValor" hidden></div>' +
      '<div class="pf-campo">' +
      '<label for="pf-destaque">Plano em destaque</label>' +
      '<select id="pf-destaque" class="pe-input">' +
      '<option value="semestral">Semestral</option>' +
      '<option value="anual">Anual</option>' +
      '<option value="trimestral">Trimestral</option>' +
      '</select>' +
      '<div class="pf-erro" data-erro="destaque" hidden></div>' +
      '</div>' +
      '<div class="pf-campo">' +
      '<label for="pf-validade">Link vale por</label>' +
      '<select id="pf-validade" class="pe-input">' +
      '<option value="1">1 dia</option><option value="5">5 dias</option>' +
      '<option value="7">7 dias</option><option value="15">15 dias</option>' +
      '<option value="30" selected>30 dias</option>' +
      '</select>' +
      '<div class="pf-erro" data-erro="validadeDias" hidden></div>' +
      '</div>' +
      '</section>' +
      // ── Desconto especial ──
      '<section class="pf-cartao" aria-labelledby="pf-t-desc">' +
      '<div class="pf-cartao-cabeca">' +
      '<h3 id="pf-t-desc" class="pf-cartao-titulo">Desconto especial</h3>' +
      '<label class="pf-interruptor"><input type="checkbox" id="pf-desc-ligar" /> Dar desconto especial</label>' +
      '</div>' +
      // Atalhos das campanhas vigentes (#565): preenchidos por `GET /campanhas`, nunca fixos no código.
      '<div id="pf-campanhas" class="pf-pilulas pf-campanhas" role="group" ' +
      'aria-label="Campanhas vigentes" hidden></div>' +
      '<p id="pf-desc-padrao" class="pf-dica">Sem desconto especial, vale o de quem fecha em 24 h: ' +
      '5% no Anual e no Semestral.</p>' +
      '<div id="pf-desc-campos" class="pf-desc" hidden>' +
      '<div class="pf-grade">' +
      '<div class="pf-campo"><label for="pf-desc-pct">% de desconto</label>' +
      '<input type="number" id="pf-desc-pct" class="pe-input" placeholder="Ex: 10" />' +
      '<div class="pf-erro" data-erro="desconto.pct" hidden></div></div>' +
      '<div class="pf-campo"><label for="pf-desc-motivo">Código ou motivo</label>' +
      '<input type="text" id="pf-desc-motivo" class="pe-input" placeholder="Ex: BEMVINDO10" autocomplete="off" />' +
      '<div class="pf-erro" data-erro="desconto.motivo" hidden></div></div>' +
      '<div class="pf-campo"><label for="pf-desc-modo">Aplicar o % em</label>' +
      '<select id="pf-desc-modo" class="pe-input">' +
      '<option value="todas" selected>Todas as parcelas</option>' +
      '<option value="primeira_parcela">Só na 1ª parcela</option>' +
      '</select>' +
      '<div class="pf-erro" data-erro="desconto.modo" hidden></div></div>' +
      '<div class="pf-campo"><label for="pf-desc-dias">Desconto vale por</label>' +
      '<select id="pf-desc-dias" class="pe-input">' +
      '<option value="1">1 dia</option><option value="5">5 dias</option>' +
      '<option value="7" selected>7 dias</option><option value="15">15 dias</option>' +
      '<option value="30">30 dias</option>' +
      '</select>' +
      '<div class="pf-erro" data-erro="desconto.dias" hidden></div></div>' +
      '</div>' +
      '<div class="pf-campo"><span class="pf-rotulo">Vale nos planos</span>' +
      '<div class="pf-pilulas">' +
      pilula('pf-desc-anual', 'Anual') +
      pilula('pf-desc-semestral', 'Semestral') +
      pilula('pf-desc-trimestral', 'Trimestral') +
      '</div>' +
      '<div class="pf-erro" data-erro="desconto.planos" hidden></div></div>' +
      '<div class="pf-dica">Substitui os 5% do primeiro dia e não soma com o desconto do PIX.</div>' +
      '<div class="pf-erro" data-erro="desconto" hidden></div>' +
      '</div>' +
      '</section>' +
      // ── Itens extras e aula avulsa ──
      '<section id="pf-extras-cartao" class="pf-cartao" aria-labelledby="pf-t-extras">' +
      '<h3 id="pf-t-extras" class="pf-cartao-titulo">Itens extras</h3>' +
      '<div class="pf-pilulas">' +
      '<div id="pf-extras" class="pf-pilulas">' +
      pilula('pf-extra-avental', '🧥 Avental') +
      pilula('pf-extra-camiseta', '👚 Camiseta') +
      pilula('pf-extra-meia', '🧦 Meia antiderrapante (mãe)') +
      '</div>' +
      '<div id="pf-avulsa-linha" class="pf-pilulas">' +
      pilula('pf-avulsa', 'Aula avulsa') +
      '</div>' +
      '</div>' +
      '<div class="pf-erro" data-erro="extras" hidden></div>' +
      '<div class="pf-erro" data-erro="avulsa" hidden></div>' +
      '</section>' +
      '<div class="pf-erro" data-erro="edicao" hidden></div>' +
      '<div class="aviso aviso-erro" id="pf-aviso" role="alert" hidden></div>' +
      '</div>' +
      // ── Resumo, Gerar e resultado ──
      '<aside class="pf-lado" aria-label="Resumo da proposta">' +
      '<div class="pf-cartao pf-resumo-cartao">' +
      '<div class="pf-resumo-titulo">A FAMÍLIA VAI VER</div>' +
      '<dl id="pf-resumo" class="pf-resumo"></dl>' +
      '<div class="pf-resumo-titulo pf-valores-titulo">VALORES</div>' +
      '<div id="pf-valores" class="pf-valores" aria-live="polite"></div>' +
      '<button type="submit" class="pf-gerar" id="pf-gerar">✨ Gerar link</button>' +
      '<p class="pf-resumo-nota">Depois você revê a mensagem e envia pela Alice.</p>' +
      '</div>' +
      '<div id="pf-resultado" class="pf-cartao pf-resultado" hidden>' +
      '<div class="pf-status" id="pf-status" role="status"></div>' +
      '<div class="pf-link-linha">🔗 <a id="pf-link" target="_blank" rel="noopener noreferrer"></a>' +
      '<span id="pf-link-texto"></span></div>' +
      '<div class="pf-botoes">' +
      '<button type="button" class="btn-acao" id="pf-copiar">📋 Copiar link</button>' +
      '<button type="button" class="btn-acao" id="pf-reenviar">📤 Enviar pela Alice</button>' +
      '<a class="btn-acao" id="pf-whatsapp" target="_blank" rel="noopener noreferrer" hidden>' +
      '📲 Abrir no WhatsApp Web</a>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="pf-limpar" id="pf-limpar">Limpar formulário</button>' +
      '</aside>' +
      '</div>' +
      '</form>'
    );
  }

  /** Markup estático de "Propostas". */
  function _htmlHistorico() {
    const botao = (atributo) => (valor, texto, pressionado) =>
      '<button type="button" class="pf-chip-periodo" data-' +
      atributo +
      '="' +
      valor +
      '" aria-pressed="' +
      (pressionado ? 'true' : 'false') +
      '">' +
      texto +
      '</button>';
    const chip = botao('periodo');
    const chipQuem = botao('quem');
    return (
      '<div class="pf-hist-cabeca">' +
      '<h2 class="pf-titulo">Propostas</h2>' +
      '<p class="pf-sub"><span id="pf-hist-de-quem">As propostas que você gerou.</span> Para gerar uma nova, abra a família em 🔎 Buscar ou na agenda e toque em ' +
      '📄 Gerar proposta.</p>' +
      '</div>' +
      '<div class="pf-hist-barra">' +
      '<div class="pf-chips-periodo pf-hist-quem" id="pf-hist-quem" role="group" aria-label="De quem" hidden>' +
      chipQuem('', 'As minhas', true) +
      chipQuem('todos', 'De toda a equipe') +
      '</div>' +
      '<div class="pf-chips-periodo" role="group" aria-label="Período">' +
      chip('todas', 'Todas', true) +
      chip('hoje', 'Hoje') +
      chip('7', '7 dias') +
      chip('30', '30 dias') +
      chip('escolher', 'Escolher período') +
      '</div>' +
      '<input type="search" id="pf-hist-busca" class="pe-input pf-hist-busca" ' +
      'placeholder="Buscar por nome…" aria-label="Buscar por nome da mãe ou do bebê" autocomplete="off" />' +
      '</div>' +
      '<form id="pf-hist-form" class="pf-hist-filtro" novalidate hidden>' +
      '<label for="pf-hist-de">De</label><input type="date" id="pf-hist-de" class="pe-input" />' +
      '<label for="pf-hist-ate">Até</label><input type="date" id="pf-hist-ate" class="pe-input" />' +
      '<button type="submit" class="pf-filtrar" id="pf-hist-filtrar">Filtrar</button>' +
      '</form>' +
      '<div class="aviso aviso-erro" id="pf-hist-erro" role="alert" hidden></div>' +
      '<div class="pe-dica" id="pf-hist-vazio" hidden></div>' +
      '<div class="pf-hist-tabela"><table class="pf-hist" id="pf-hist-tabela" hidden>' +
      '<thead><tr><th>Criada</th><th>Família</th><th>Abriu o link</th><th>Link vale até</th>' +
      '<th class="pf-hist-acoes">Ações</th></tr></thead>' +
      '<tbody id="pf-hist-linhas"></tbody></table></div>' +
      '<p class="pf-hist-contagem" id="pf-hist-contagem" role="status"></p>'
    );
  }

  /**
   * @param {object} deps
   * @param {HTMLElement} deps.raiz        contêiner do formulário (`#proposta-form`)
   * @param {HTMLElement} deps.raizHistorico contêiner de "Propostas"
   * @param {{get: Function, post: Function}} deps.api  `ApiClient` do crm.html
   * @param {Function} deps.esc            escapa texto para HTML
   * @param {Function} deps.ou             valor ou travessão
   * @param {Function} deps.linkSeguro     true só para http(s)
   * @param {Function} deps.linkDaEquipe   põe `equipe=1` no link da proposta
   * @param {Function} deps.dataHoraBr     `YYYY-MM-DD` + `HH:mm` → `dd/mm/aaaa HH:mm`
   * @param {{abrir: Function}} deps.previa  `PreviaDialog`
   * @param {Function} deps.linkWhatsApp   `(telefone, texto) → href do WhatsApp Web`
   * @param {Function} [deps.podeListarTodas] `() → boolean`: a ação `propostas.ver_todas` (#876)
   * @param {Function} deps.expirar        sessão expirada → volta ao login
   * @param {Function} deps.turmas         `() → [{id, label}] | null`: as turmas do `config/turmas` (`TurmasConfig`, #564)
   * @param {Function} deps.carregarTurmas `() → Promise`: carrega a lista se ainda não veio
   * @param {Function} deps.hoje           `() → YYYY-MM-DD` na data de Londrina (`Relogio.hojeISO`)
   * @param {Function} deps.somaDias       `(YYYY-MM-DD, n) → YYYY-MM-DD` (`Relogio.somaDias`)
   */
  function criar(deps) {
    const { raiz, raizHistorico, api, esc, ou, linkSeguro, linkDaEquipe, dataHoraBr, previa } =
      deps;
    raiz.innerHTML = _html();
    raizHistorico.innerHTML = _htmlHistorico();

    const $ = (id) => document.getElementById(id);
    const CAMPOS_EDITAVEIS = [
      'pf-tipo',
      'pf-pe-paga',
      'pf-pe-valor',
      'pf-mae',
      'pf-filho',
      'pf-sexo',
      'pf-turma',
    ];
    const _editados = new Set();
    // Contexto do link aberto: elo com o lead, agendamento e telefone para o WhatsApp Web.
    let _ctx = { leadId: null, agendamentoId: null, telefone: null };
    // O pedido mais novo vence: resposta tardia do GET do lead de um link anterior é descartada.
    let _pedido = 0;
    let _tentativa = null;
    let _enviando = false;
    // Última proposta gerada: base do "Enviar pela Alice" e do WhatsApp Web.
    let _ultima = null;
    // Campanhas vigentes que o servidor devolveu para o formulário aberto (#565).
    let _campanhas = [];
    // Config de planos do cartão de valores (#751): `undefined` = carregando; `null` = não veio.
    let _planosConfig;
    let _carregandoPlanos = false;

    // ── Leitura e escrita dos campos ──
    function _ler() {
      const extras = [BGL_CONST.EXTRA.AVENTAL, BGL_CONST.EXTRA.CAMISETA, BGL_CONST.EXTRA.MEIA];
      const planos = [PLANO().ANUAL, PLANO().SEMESTRAL, PLANO().TRIMESTRAL];
      return {
        mae: $('pf-mae').value,
        filho: $('pf-filho').value,
        sexo: $('pf-sexo').value,
        turma: $('pf-turma').value,
        tipo: $('pf-tipo').value,
        destaque: $('pf-destaque').value,
        validadeDias: $('pf-validade').value,
        avulsa: $('pf-avulsa').checked,
        extras: extras.filter((x) => $('pf-extra-' + x).checked),
        pe: $('pf-pe-paga').checked,
        peValor: $('pf-pe-valor').value,
        desconto: $('pf-desc-ligar').checked
          ? {
              pct: $('pf-desc-pct').value,
              motivo: $('pf-desc-motivo').value,
              dias: $('pf-desc-dias').value,
              planos: planos.filter((p) => $('pf-desc-' + p).checked),
              modo: $('pf-desc-modo').value,
            }
          : null,
      };
    }

    // ── Turmas (`config/turmas`, #564) ──
    const _turmas = () => (deps.turmas && deps.turmas()) || [];
    // Turma do link que a lista ainda não conhecia (a lista chega depois): aplica quando ela vier.
    let _turmaDoLink = '';
    // Lead da última sugestão: reaplica a turma sugerida se a lista de turmas chegar depois dele.
    let _leadCarregado = null;

    function _montarTurmas(valor) {
      const sel = $('pf-turma');
      const atual = valor === undefined ? sel.value : valor;
      const lista = _turmas();
      sel.innerHTML =
        '<option value="">— Sem turma —</option>' +
        lista
          .map((t) => '<option value="' + esc(t.id) + '">' + esc(t.label) + '</option>')
          .join('');
      sel.value = lista.some((t) => t.id === atual) ? atual : '';
      $('pf-turmas-aviso').hidden = lista.length > 0;
      _atualizarGerar();
    }

    /** O Gerar só vale com lead e com a lista de turmas (o servidor recusa proposta sem turma). */
    function _atualizarGerar() {
      $('pf-gerar').disabled = _enviando || !_ctx.leadId || !_turmas().length;
    }

    function _padroes() {
      $('pf-tipo').value = 'primeira';
      $('pf-mae').value = '';
      $('pf-filho').value = '';
      $('pf-sexo').value = 'm';
      $('pf-turma').value = '';
      $('pf-destaque').value = PLANO().SEMESTRAL;
      $('pf-validade').value = '30';
      $('pf-avulsa').checked = false;
      [BGL_CONST.EXTRA.AVENTAL, BGL_CONST.EXTRA.CAMISETA, BGL_CONST.EXTRA.MEIA].forEach((x) => {
        $('pf-extra-' + x).checked = false;
      });
      $('pf-pe-paga').checked = false;
      $('pf-pe-valor').value = '';
      $('pf-desc-dias').value = '7';
      _descontoInicial();
      _visibilidade();
    }

    /** Bloco do desconto especial no estado inicial (os dias ficam como estão). */
    function _descontoInicial() {
      $('pf-desc-ligar').checked = false;
      $('pf-desc-pct').value = '';
      $('pf-desc-motivo').value = '';
      $('pf-desc-modo').value = BGL_CONST.MODO_DESCONTO.TODAS;
      $('pf-desc-' + PLANO().ANUAL).checked = true;
      $('pf-desc-' + PLANO().SEMESTRAL).checked = true;
      $('pf-desc-' + PLANO().TRIMESTRAL).checked = false;
      _desmarcarCampanhas();
    }

    function _desmarcarCampanhas() {
      raiz.querySelectorAll('[data-campanha]').forEach((c) => {
        c.checked = false;
      });
    }

    // ── Campanhas (#565): um atalho por campanha vigente, que só PREENCHE o desconto especial ──
    function _rotuloCampanha(c) {
      return (
        '🛍️ ' +
        c.nome +
        ' — ' +
        c.pct +
        '% ' +
        (c.modo === BGL_CONST.MODO_DESCONTO.PRIMEIRA_PARCELA
          ? 'na 1ª parcela'
          : 'em todas as parcelas') +
        ' · ' +
        c.planos.map(NOME_PLANO).join(', ')
      );
    }

    /** Desenha os atalhos. Tudo que vem do servidor entra por `textContent`. */
    function _desenharCampanhas(lista) {
      _campanhas = Array.isArray(lista) ? lista : [];
      const caixa = $('pf-campanhas');
      caixa.textContent = '';
      _campanhas.forEach((c) => {
        const rotulo = document.createElement('label');
        rotulo.className = 'pf-pilula';
        const marca = document.createElement('input');
        marca.type = 'checkbox';
        marca.dataset.campanha = c.id;
        rotulo.append(marca, ' ' + _rotuloCampanha(c));
        caixa.appendChild(rotulo);
      });
      caixa.hidden = !_campanhas.length;
    }

    /** Marcar preenche o desconto com a campanha; desmarcar devolve o bloco ao inicial. */
    function _escolherCampanha(marca) {
      const c = _campanhas.find((x) => x.id === marca.dataset.campanha);
      const ligar = marca.checked && !!c;
      _descontoInicial();
      if (ligar) {
        marca.checked = true;
        $('pf-desc-ligar').checked = true;
        $('pf-desc-pct').value = String(c.pct);
        $('pf-desc-motivo').value = c.nome;
        $('pf-desc-modo').value = c.modo;
        [PLANO().ANUAL, PLANO().SEMESTRAL, PLANO().TRIMESTRAL].forEach((p) => {
          $('pf-desc-' + p).checked = c.planos.includes(p);
        });
      }
      _visibilidade();
    }

    /** Sem resposta da rota, nenhum atalho: a campanha nunca vem de um padrão do código. */
    async function _carregarCampanhas(pedido) {
      try {
        const r = await api.get('/campanhas');
        if (pedido !== _pedido) return;
        _desenharCampanhas(r && r.campanhas);
      } catch (e) {
        if (pedido !== _pedido) return;
        _desenharCampanhas([]);
        if (!e.sessaoExpirada) console.warn('[CRM proposta] campanhas indisponíveis:', e);
      }
    }

    /** Regras de visibilidade do formulário (as do `proposta.html`). */
    function _visibilidade() {
      const renovacao = $('pf-tipo').value === BGL_CONST.TIPO.RENOVACAO;
      $('pf-pe-linha').hidden = renovacao;
      $('pf-avulsa-linha').hidden = renovacao;
      $('pf-extras').hidden = renovacao;
      $('pf-extras-cartao').hidden = renovacao;
      if (renovacao) {
        $('pf-pe-paga').checked = false;
        $('pf-pe-valor').value = '';
        $('pf-avulsa').checked = false;
        [BGL_CONST.EXTRA.AVENTAL, BGL_CONST.EXTRA.CAMISETA, BGL_CONST.EXTRA.MEIA].forEach((x) => {
          $('pf-extra-' + x).checked = false;
        });
      }
      $('pf-desc-campos').hidden = !$('pf-desc-ligar').checked;
      $('pf-desc-padrao').hidden = renovacao || $('pf-desc-ligar').checked;
      _sincronizarDescDias();
      _atualizarResumo();
    }

    /** Os dias do desconto nunca passam da validade do link. */
    function _sincronizarDescDias() {
      const linkDias = parseInt($('pf-validade').value, 10);
      const sel = $('pf-desc-dias');
      const atual = parseInt(sel.value, 10);
      Array.from(sel.options).forEach((o) => {
        o.disabled = parseInt(o.value, 10) > linkDias;
      });
      if (atual > linkDias) {
        sel.value = String(linkDias);
        if (parseInt(sel.value, 10) !== linkDias) {
          const livres = Array.from(sel.options).filter((o) => !o.disabled);
          if (livres.length) sel.value = livres[livres.length - 1].value;
        }
      }
    }

    // ── Botões segmentados (#638): o `<select>` continua sendo a fonte do valor ──
    // Os botões só mudam o select e disparam o `change` dele: nenhuma regra muda de lugar.
    const SEGMENTADOS = ['pf-tipo', 'pf-sexo', 'pf-destaque', 'pf-validade'];
    function _segmentar(id) {
      const sel = $(id);
      const grupo = document.createElement('div');
      grupo.className = 'pf-seg';
      grupo.setAttribute('role', 'group');
      grupo.setAttribute('aria-labelledby', id + '-rotulo');
      grupo.dataset.seg = id;
      Array.from(sel.options).forEach((o) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pf-seg-btn';
        b.dataset.valor = o.value;
        b.textContent = o.textContent;
        b.addEventListener('click', () => {
          if (sel.value === o.value) return;
          sel.value = o.value;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        });
        grupo.appendChild(b);
      });
      const rotulo = raiz.querySelector('label[for="' + id + '"]');
      if (rotulo) rotulo.id = id + '-rotulo';
      sel.classList.add('pf-seg-nativo');
      sel.tabIndex = -1;
      sel.setAttribute('aria-hidden', 'true');
      sel.insertAdjacentElement('afterend', grupo);
    }
    function _sincronizarSegmentos() {
      SEGMENTADOS.forEach((id) => {
        const valor = $(id).value;
        raiz.querySelectorAll('[data-seg="' + id + '"] .pf-seg-btn').forEach((b) => {
          b.setAttribute('aria-pressed', b.dataset.valor === valor ? 'true' : 'false');
        });
      });
    }

    // ── Resumo "A família vai ver" (#638): descreve o formulário; os valores (#751) vêm do BGL_PRECO ──
    const _textoDaOpcao = (id) => {
      const o = $(id).selectedOptions[0];
      return o ? o.textContent : '';
    };
    /** Valor digitado da PE no formato da tela; ilegível fica como veio (o servidor recusa, com o teto). */
    const _reais = (texto) => {
      const n = parseValorBRL(texto);
      return n === null
        ? 'R$ ' + texto.trim()
        : 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };
    function _atualizarResumo() {
      _sincronizarSegmentos();
      const d = _ler();
      const primeira = d.tipo !== BGL_CONST.TIPO.RENOVACAO;
      const linhas = [
        ['Família', (d.mae.trim() || '—') + ' · bebê ' + (d.filho.trim() || '—')],
        ['Tipo', _textoDaOpcao('pf-tipo')],
        ['Turma', d.turma ? rotuloTurma(d.turma, _turmas()) : 'Sem turma'],
        ['Destaque', _textoDaOpcao('pf-destaque')],
      ];
      let desconto = 'Nenhum';
      if (d.desconto) {
        desconto =
          (String(d.desconto.pct).trim() || '?') +
          '% ' +
          (d.desconto.modo === BGL_CONST.MODO_DESCONTO.PRIMEIRA_PARCELA
            ? 'só na 1ª parcela'
            : 'em todas as parcelas') +
          ' · ' +
          (d.desconto.planos.length
            ? d.desconto.planos.map(NOME_PLANO).join(', ')
            : 'nenhum plano') +
          ' · por ' +
          _textoDaOpcao('pf-desc-dias');
      } else if (primeira) {
        desconto = '5% no Anual e no Semestral se fechar em 24 h';
      }
      linhas.push(['Desconto', desconto]);
      if (primeira) {
        linhas.push([
          'PE abatida',
          d.pe ? (d.peValor.trim() ? _reais(d.peValor) : 'valor padrão da configuração') : 'Não',
        ]);
        const extras = Array.from(raiz.querySelectorAll('#pf-extras-cartao input:checked')).map(
          (x) => x.parentElement.textContent.trim(),
        );
        linhas.push(['Extras', extras.length ? extras.join(', ') : 'Nenhum']);
      }
      linhas.push(['Link vale', _textoDaOpcao('pf-validade')]);
      const dl = $('pf-resumo');
      dl.textContent = '';
      linhas.forEach(([rotulo, valor]) => {
        const dt = document.createElement('dt');
        dt.textContent = rotulo;
        const dd = document.createElement('dd');
        dd.textContent = valor;
        dl.append(dt, dd);
      });
      _desenharValores(d);
    }

    // ── Valores por plano (#751): a conta é do `BGL_PRECO.resumoDosPlanos`, nunca da tela ──
    async function _carregarPlanos() {
      try {
        const r = await api.get('/publico/config');
        const planos = r && r.config && r.config.planos;
        _planosConfig = planos && typeof planos === 'object' ? planos : null;
      } catch (e) {
        _planosConfig = null;
        if (!e.amigavel) console.warn('[CRM proposta] preços não carregaram:', e);
      }
      _carregandoPlanos = false;
      _atualizarResumo();
    }
    function _desenharValores(d) {
      const caixa = $('pf-valores');
      caixa.textContent = '';
      const nota = (texto) => {
        const p = document.createElement('p');
        p.className = 'pf-valores-nota';
        p.textContent = texto;
        caixa.append(p);
      };
      if (_planosConfig === undefined) return nota('Carregando os preços…');
      const agora = Date.now();
      // Teto do valor da PE: vem do `config/regrasCrm` (#566); sem ele o valor digitado fica fora da prévia.
      const tetoPE = typeof RegrasCrm !== 'undefined' ? RegrasCrm.valorPeMaximo() : null;
      const resumo =
        _planosConfig && typeof BGL_PRECO !== 'undefined'
          ? BGL_PRECO.resumoDosPlanos({
              planos: _planosConfig,
              data: PropostaForm.previaDoLink(d, agora, tetoPE),
              agora,
            })
          : null;
      if (!resumo || !resumo.length) return nota('Não consegui carregar os preços dos planos.');
      const nomePlano = (p) => p.charAt(0).toUpperCase() + p.slice(1);
      /** "de → por": o cheio riscado só quando o módulo o manda (final menor). */
      const valor = (cheio, final) => {
        const span = document.createElement('span');
        if (cheio && cheio !== final) {
          const s = document.createElement('s');
          s.textContent = cheio;
          span.append(s, ' ');
        }
        const b = document.createElement('strong');
        b.textContent = final;
        span.append(b);
        return span;
      };
      resumo.forEach((p) => {
        const bloco = document.createElement('div');
        bloco.className = 'pf-valores-plano';
        bloco.dataset.plano = p.plano;
        const titulo = document.createElement('div');
        titulo.className = 'pf-valores-nome';
        if (p.plano === BGL_CONST.PLANO.AVULSA) {
          titulo.textContent = 'Aula avulsa';
          bloco.append(titulo, valor(p.texto, p.texto));
          caixa.append(bloco);
          return;
        }
        titulo.textContent = nomePlano(p.plano);
        bloco.append(titulo);
        p.frequencias.forEach((f) => {
          const linha = document.createElement('div');
          linha.className = 'pf-valores-freq';
          linha.dataset.freq = String(f.freq);
          const rotulo = document.createElement('span');
          rotulo.className = 'pf-valores-rotulo';
          rotulo.textContent = f.freq + '/semana';
          const forma = (nome, cheio, final) => {
            const div = document.createElement('div');
            div.className = 'pf-valores-forma';
            div.append(nome + ' ', valor(cheio, final));
            return div;
          };
          linha.append(
            rotulo,
            forma('Cartão', f.cheio.cartao, f.cartao),
            forma('PIX', f.cheio.pix, f.pix),
          );
          bloco.append(linha);
        });
        caixa.append(bloco);
      });
    }

    // ── Erros ──
    function _limparErros() {
      raiz.querySelectorAll('[data-erro]').forEach((el) => {
        el.hidden = true;
        el.textContent = '';
      });
      _aviso('');
    }

    function _aviso(texto) {
      const el = $('pf-aviso');
      el.textContent = texto;
      el.hidden = !texto;
    }

    /** Erro do servidor por campo; o que não tem campo conhecido vai para o aviso geral. */
    function _mostrarErros(erros) {
      let primeiro = null;
      const soltos = [];
      erros.forEach((e) => {
        const el = raiz.querySelector('[data-erro="' + e.campo + '"]');
        if (!el) {
          soltos.push(e.mensagem);
          return;
        }
        el.textContent = e.mensagem;
        el.hidden = false;
        if (!primeiro) primeiro = el;
      });
      if (soltos.length) _aviso(soltos.join(' '));
      if (primeiro && primeiro.scrollIntoView) primeiro.scrollIntoView({ block: 'center' });
    }

    function _erroDaApi(e) {
      if (e.sessaoExpirada) {
        deps.expirar(e.message);
        return;
      }
      if (e.erros && e.erros.length) {
        _mostrarErros(e.erros);
        return;
      }
      if (e.codigo === 'config_indisponivel') {
        _aviso(
          'A configuração de planos ou de mensagens está incompleta e a proposta não foi gerada. ' +
            'Avise quem cuida da aba ⚙️ Configuração.',
        );
        return;
      }
      if (e.naoEncontrado) {
        _aviso('Não achei este lead. Busque a família de novo e abra a proposta a partir dela.');
        return;
      }
      _aviso(e.amigavel ? e.message : 'Não consegui gerar a proposta. Tente de novo.');
      if (!e.amigavel) console.error('[CRM]', e);
    }

    // ── Preenchimento ──
    const _livre = (id) => !_editados.has(id);

    function _aplicarParametros(p) {
      const set = (id, v) => {
        if (v) $(id).value = v;
      };
      set('pf-mae', p.get('mae'));
      set('pf-filho', p.get('filho'));
      const sexo = (p.get('sexo') || '').toLowerCase();
      if (sexo === 'm' || sexo === 'f') $('pf-sexo').value = sexo;
      const turma = (p.get('turma') || '').toLowerCase();
      if (_turmas().some((t) => t.id === turma)) $('pf-turma').value = turma;
      else _turmaDoLink = turma;
      if ((p.get('tipo') || '').toLowerCase() === BGL_CONST.TIPO.RENOVACAO) {
        $('pf-tipo').value = BGL_CONST.TIPO.RENOVACAO;
      }
      if (p.get('pe') === '1') $('pf-pe-paga').checked = true;
      // Valor PAGO da PE (#358): só vale com PE paga. O servidor recusa o ilegível (422).
      if (p.get('pev') !== null && p.get('pe') === '1') $('pf-pe-valor').value = p.get('pev');
      const descpct = p.get('descpct');
      const descmotivo = p.get('descmotivo');
      if (descpct !== null || descmotivo !== null) {
        $('pf-desc-ligar').checked = true;
        if (descpct !== null) $('pf-desc-pct').value = descpct;
        if (descmotivo !== null) $('pf-desc-motivo').value = descmotivo;
      }
      _visibilidade();
    }

    /** Sugestão da API: nunca sobrescreve campo mexido; em PE, só ACRESCENTA (nunca desmarca). */
    function _aplicarSugestao(sug) {
      const set = (id, v) => {
        if (v && _livre(id)) $(id).value = v;
      };
      set('pf-mae', sug.mae);
      set('pf-filho', sug.filho);
      set('pf-sexo', sug.sexo);
      set('pf-turma', sug.turma);
      const renovacao = $('pf-tipo').value === BGL_CONST.TIPO.RENOVACAO;
      if (sug.pePaga && !renovacao) {
        if (_livre('pf-pe-paga')) $('pf-pe-paga').checked = true;
        if (sug.valorPE !== null && _livre('pf-pe-valor'))
          $('pf-pe-valor').value = String(sug.valorPE);
      }
      _atualizarResumo();
    }

    async function _carregarLead(pedido) {
      try {
        const r = await api.get('/leads/' + encodeURIComponent(_ctx.leadId));
        if (pedido !== _pedido) return;
        const lead = (r && r.lead) || null;
        _leadCarregado = lead;
        if (lead && lead.telefone && !_ctx.telefone) _ctx.telefone = lead.telefone;
        // Sem `ag`, o lead só é CONFERIDO: nada do agendamento é sugerido.
        const sug = _ctx.agendamentoId
          ? PropostaPrefill.sugestaoDe(lead, _ctx.agendamentoId, _turmas())
          : null;
        if (sug) _aplicarSugestao(sug);
      } catch (e) {
        if (e.sessaoExpirada) deps.expirar(e.message);
        // Resposta de um formulário já trocado por outro: não mexe no formulário atual.
        else if (pedido !== _pedido) return;
        // 404: o elo veio de um telefone que não é de lead nenhum (#537). Sem lead, não gera.
        else if (e.naoEncontrado) {
          _ctx.leadId = null;
          $('pf-sem-lead').hidden = false;
          $('pf-gerar').disabled = true;
        }
        // Qualquer outra falha é o plano B: o que o link preencheu já está na tela.
        else if (!e.amigavel) console.warn('[CRM proposta] plano B pelos parâmetros do link:', e);
      }
    }

    // ── Abrir ──
    /** Abre o formulário para o link (`href` do `LinkBuilder.proposta`). */
    function abrir(href) {
      const pedido = ++_pedido;
      const p = new URL(href, window.location.href).searchParams;
      _editados.clear();
      _tentativa = null;
      _ultima = null;
      _limparErros();
      $('pf-resultado').hidden = true;
      _desenharCampanhas([]);
      _padroes();
      _turmaDoLink = '';
      _leadCarregado = null;
      _montarTurmas('');
      _aplicarParametros(p);
      // Lista ainda não carregada (ou que falhou antes): tenta de novo e refaz o select sem perder o que foi digitado.
      if (!_turmas().length && deps.carregarTurmas) {
        Promise.resolve(deps.carregarTurmas()).then(() => {
          if (pedido !== _pedido || !_turmas().length) return;
          _montarTurmas();
          if (_livre('pf-turma') && _turmaDoLink && !$('pf-turma').value) {
            if (_turmas().some((t) => t.id === _turmaDoLink)) $('pf-turma').value = _turmaDoLink;
          }
          // A sugestão do lead sem turma (a lista ainda não existia): reaplica, só com o campo livre.
          if (_leadCarregado && _ctx.agendamentoId && _livre('pf-turma') && !$('pf-turma').value) {
            const sug = PropostaPrefill.sugestaoDe(_leadCarregado, _ctx.agendamentoId, _turmas());
            if (sug && sug.turma) $('pf-turma').value = sug.turma;
          }
          _atualizarResumo();
        });
      }
      const agendamentoId = (p.get('ag') || '').trim() || null;
      _ctx = {
        leadId: PropostaPrefill.leadIdDoLink(p),
        agendamentoId,
        telefone: normalizeTelefone(p.get('telefone') || ''),
      };
      raiz.dataset.href = href;
      $('pf-sem-lead').hidden = !!_ctx.leadId;
      _atualizarGerar();
      if (_ctx.leadId) _carregarLead(pedido);
      _carregarCampanhas(pedido);
      // Os preços do cartão de valores (#751): lidos de novo a cada abertura do
      // formulário, para pegar preço salvo na ⚙️ e tentar de novo depois de falha.
      if (!_carregandoPlanos) {
        _carregandoPlanos = true;
        _carregarPlanos();
      }
      _atualizarResumo();
    }

    // ── Gerar ──
    function _tentativaAtual() {
      const edicao = PropostaForm.corpo(_ler());
      const corpo = { agendamentoId: _ctx.agendamentoId || undefined, edicao };
      const caminho = '/leads/' + encodeURIComponent(_ctx.leadId) + '/propostas';
      const json = JSON.stringify(corpo);
      // A chave identifica a INTENÇÃO: repetir o MESMO pedido (retry depois de um timeout) reusa a
      // chave, e o servidor devolve a proposta que já gravou. Mudou qualquer campo, é outra proposta.
      if (!_tentativa || _tentativa.json !== json || _tentativa.caminho !== caminho) {
        _tentativa = { json, caminho, corpo, chave: crypto.randomUUID() };
      }
      return _tentativa;
    }

    async function gerar() {
      if (_enviando || !_ctx.leadId) return;
      _limparErros();
      const t = _tentativaAtual();
      // A resposta só vale para o formulário que pediu: se outro lead foi aberto no meio, ela é descartada.
      const pedido = _pedido;
      _enviando = true;
      $('pf-gerar').disabled = true;
      let r;
      try {
        r = await api.post(t.caminho, t.corpo, { 'Idempotency-Key': t.chave });
      } catch (e) {
        _erroDaApi(e);
        return;
      } finally {
        _enviando = false;
        _atualizarGerar();
      }
      if (pedido !== _pedido) return;
      // A chave só sobrevive a uma FALHA (retry): depois do sucesso, o próximo Gerar é outra proposta.
      _tentativa = null;
      _ultima = {
        proposalId: r.proposta.proposalId,
        linkUrl: r.proposta.linkUrl,
        mensagem: r.mensagem,
        texto: r.mensagem,
        mae: $('pf-mae').value.trim(),
      };
      _mostrarResultado();
      if (r.jaEnviada) {
        _status('Esta proposta já tinha sido enviada — não mandei de novo.');
        return;
      }
      // Quem só cria (issue #841) fica com o link pronto: a prévia é o passo de enviar.
      if (!_podeEnviar()) {
        _status('Proposta gerada. Seu usuário não tem permissão para enviar pela Alice.');
        return;
      }
      await _previa(r.outraEnviada);
    }

    function _status(texto) {
      $('pf-status').textContent = texto;
    }

    function _podeEnviar() {
      return !deps.podeEnviar || deps.podeEnviar();
    }

    function _mostrarResultado() {
      const url = _ultima.linkUrl;
      const link = $('pf-link');
      if (linkSeguro(url)) {
        link.href = linkDaEquipe(url);
        link.textContent = url;
        link.hidden = false;
        $('pf-link-texto').textContent = '';
      } else {
        link.hidden = true;
        $('pf-link-texto').textContent = ou(url, 'sem link');
      }
      _atualizarWhatsApp();
      $('pf-reenviar').hidden = !_podeEnviar();
      $('pf-resultado').hidden = false;
    }

    function _atualizarWhatsApp() {
      const a = $('pf-whatsapp');
      a.hidden = !_ultima;
      if (_ultima) a.href = deps.linkWhatsApp(_ctx.telefone, _ultima.texto);
    }

    // ── Prévia e envio ──
    async function _previa(outraEnviada) {
      if (!_ultima) return;
      const alvo = _ultima;
      const pedido = _pedido;
      const aviso = outraEnviada
        ? '⚠️ Já saiu uma proposta para este agendamento. Se enviar esta, a família recebe DUAS. Confira antes. '
        : '';
      const r = await previa.abrir({
        titulo: 'Proposta para ' + ou(alvo.mae, 'a família'),
        nota:
          aviso +
          'Confira o texto antes de enviar — você pode editar. Sai pela Alice para o WhatsApp da família.',
        texto: alvo.texto,
        rotuloEnviar: '📤 Enviar pela Alice',
        hrefWeb: (texto) => deps.linkWhatsApp(_ctx.telefone, texto),
      });
      if (pedido !== _pedido) return;
      alvo.texto = r.texto;
      _atualizarWhatsApp();
      if (r.acao !== 'enviar') {
        _status('Proposta gerada, mas não enviada. O link continua valendo.');
        return;
      }
      try {
        const env = await api.post(
          '/leads/' +
            encodeURIComponent(_ctx.leadId) +
            '/propostas/' +
            encodeURIComponent(alvo.proposalId) +
            '/enviar',
          { texto: r.texto },
        );
        if (env.jaEnviada) {
          _status('Esta proposta já tinha sido enviada — não mandei de novo.');
        } else if (env.whatsapp && env.whatsapp.ok) {
          _status('Proposta enviada pela Alice para ' + ou(alvo.mae, 'a família') + '. ✓');
        } else {
          _status('Proposta gerada, mas a mensagem automática não saiu. Use o WhatsApp Web.');
        }
      } catch (e) {
        if (e.sessaoExpirada) {
          deps.expirar(e.message);
          return;
        }
        // Perdeu a ação com o cartão aberto (issue #841): o motivo da API, e não uma falha genérica.
        _status(
          e.semAcesso
            ? 'Proposta gerada, mas não enviada. ' + e.message
            : 'Proposta gerada, mas não consegui enviar pela Alice. Use o WhatsApp Web.',
        );
        if (!e.amigavel) console.error('[CRM]', e);
      }
    }

    async function _copiar() {
      if (!_ultima) return;
      try {
        await navigator.clipboard.writeText(_ultima.linkUrl);
        _status('Link copiado. ✓');
      } catch (e) {
        _status('Não consegui copiar. Selecione o link e copie à mão.');
      }
    }

    // ── Propostas ──
    // A lista do último GET: a busca por nome filtra esta lista, sem pedir de novo à API.
    let _propostas = [];
    let _periodo = 'todas';
    // '' = as do login; 'todos' = as de toda a equipe (ação `propostas.ver_todas`, #876).
    let _quem = '';
    // Só a resposta do último pedido entra na lista (clique rápido, troca de filtro ou de login).
    let _consulta = 0;

    const _semAcento = (t) =>
      String(t || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

    /** `YYYY-MM-DD` → "Hoje", "Ontem" ou "dd/mm" (ano só quando não é o atual). */
    function _diaCurto(iso) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return ou(iso);
      const hoje = deps.hoje();
      if (iso === hoje) return 'Hoje';
      if (iso === deps.somaDias(hoje, -1)) return 'Ontem';
      const dm = iso.slice(8, 10) + '/' + iso.slice(5, 7);
      return iso.slice(0, 4) === hoje.slice(0, 4) ? dm : dm + '/' + iso.slice(0, 4);
    }

    function _chip(texto, tipo) {
      return '<span class="pf-estado pf-estado-' + tipo + '">' + esc(texto) + '</span>';
    }

    function _linhaHistorico(p) {
      const seguro = linkSeguro(p.linkUrl);
      const acoes = seguro
        ? '<a class="pf-acao" href="' +
          esc(linkDaEquipe(p.linkUrl)) +
          '" target="_blank" rel="noopener noreferrer">Abrir</a> ' +
          '<button type="button" class="pf-acao" data-copiar="' +
          esc(p.linkUrl) +
          '">Copiar link</button>'
        : '—';
      const n = p.aberturas;
      const abriu =
        n === null || n === undefined
          ? '—'
          : n === 0
            ? _chip('Ainda não', 'neutro')
            : _chip(n === 1 ? '1 vez' : n + ' vezes', 'ok');
      const venceu = p.linkExp && p.linkExp < deps.hoje();
      const vale = !p.linkExp
        ? '—'
        : venceu
          ? _chip('Venceu ' + dataHoraBr(p.linkExp).slice(0, 5), 'aviso')
          : esc(dataHoraBr(p.linkExp));
      return (
        '<tr><td><div class="pf-forte">' +
        esc(_diaCurto(p.criadoEm)) +
        '</div><div class="pf-fraco">' +
        esc(ou(p.criadoEmHora, '')) +
        '</div></td><td><div class="pf-forte">' +
        esc(ou(p.mae)) +
        '</div><div class="pf-fraco">bebê ' +
        esc(ou(p.filho)) +
        '</div>' +
        (_quem ? '<div class="pf-fraco">por ' + esc(ou(p.operatorEmail)) + '</div>' : '') +
        '</td><td>' +
        abriu +
        '</td><td>' +
        vale +
        '</td><td class="pf-hist-acoes">' +
        acoes +
        '</td></tr>'
      );
    }

    const ROTULO_PERIODO = {
      todas: 'mais recentes',
      hoje: 'de hoje',
      7: 'nos últimos 7 dias',
      30: 'nos últimos 30 dias',
      escolher: 'no período escolhido',
    };

    /** Desenha a lista carregada, filtrada pelo nome da mãe ou do bebê (sem acento, sem caixa). */
    function _desenharHistorico() {
      const termo = _semAcento($('pf-hist-busca').value);
      const itens = termo
        ? _propostas.filter((p) => _semAcento(p.mae + ' ' + p.filho).includes(termo))
        : _propostas;
      $('pf-hist-linhas').innerHTML = itens.map(_linhaHistorico).join('');
      $('pf-hist-tabela').hidden = !itens.length;
      const vazio = $('pf-hist-vazio');
      vazio.hidden = !!itens.length;
      vazio.textContent = termo
        ? 'Nenhuma proposta com esse nome.'
        : 'Nenhuma proposta neste período.';
      const total = _propostas.length;
      const rotulo = ROTULO_PERIODO[_periodo] || '';
      $('pf-hist-contagem').textContent = !total
        ? ''
        : termo
          ? itens.length +
            ' de ' +
            total +
            (total === 1 ? ' proposta ' : ' propostas ') +
            rotulo +
            '.'
          : total + (total === 1 ? ' proposta ' : ' propostas ') + rotulo + '.';
    }

    /** Chips de período: Todas (sem filtro), Hoje, 7 e 30 dias contam a partir de hoje em Londrina. */
    function _escolherPeriodo(periodo) {
      _periodo = periodo;
      raizHistorico.querySelectorAll('[data-periodo]').forEach((b) => {
        b.setAttribute('aria-pressed', b.dataset.periodo === periodo ? 'true' : 'false');
      });
      $('pf-hist-form').hidden = periodo !== 'escolher';
      if (periodo === 'escolher') {
        $('pf-hist-de').focus();
        return;
      }
      const hoje = deps.hoje();
      $('pf-hist-ate').value = periodo === 'todas' ? '' : hoje;
      $('pf-hist-de').value =
        periodo === 'todas'
          ? ''
          : periodo === 'hoje'
            ? hoje
            : deps.somaDias(hoje, -(Number(periodo) - 1));
      listarHistorico();
    }

    /** A escolha "De quem" só aparece para quem pode ver as de todos. Sem a ação, vale "As minhas". */
    function _sincronizarQuem() {
      const podeTodas = !!deps.podeListarTodas && deps.podeListarTodas();
      if (!podeTodas) _quem = '';
      $('pf-hist-quem').hidden = !podeTodas;
      raizHistorico.querySelectorAll('[data-quem]').forEach((b) => {
        b.setAttribute('aria-pressed', b.dataset.quem === _quem ? 'true' : 'false');
      });
      $('pf-hist-de-quem').textContent = _quem
        ? 'As propostas de toda a equipe.'
        : 'As propostas que você gerou.';
    }

    /** Tira a lista da página: as linhas não podem ficar debaixo de um filtro que não é o delas. */
    function _esvaziarHistorico() {
      _propostas = [];
      $('pf-hist-linhas').innerHTML = '';
      ['pf-hist-tabela', 'pf-hist-vazio'].forEach((id) => ($(id).hidden = true));
      $('pf-hist-contagem').textContent = '';
    }

    /** Novo login: volta a "As minhas" e esquece as linhas de quem saiu. */
    function esquecerHistorico() {
      _quem = '';
      _consulta++;
      $('pf-hist-filtrar').disabled = false;
      _esvaziarHistorico();
    }

    /** As ações do login mudaram com a lista aberta: quem perdeu a de ver todas volta a "As minhas". */
    function aoMudarAcoes() {
      const antes = _quem;
      _sincronizarQuem();
      if (antes === _quem) return;
      _esvaziarHistorico();
      listarHistorico();
    }

    async function listarHistorico() {
      _sincronizarQuem();
      // Quem só cria proposta não lê a lista (issue #841): pedir daria a recusa da API como erro.
      if (deps.podeListar && !deps.podeListar()) {
        _esvaziarHistorico();
        const aviso = $('pf-hist-erro');
        aviso.textContent =
          'Seu usuário não tem permissão para ver a lista de propostas. Para criar uma, abra a família e use 📄 Gerar proposta.';
        aviso.hidden = false;
        return;
      }
      const params = {};
      const de = $('pf-hist-de').value;
      const ate = $('pf-hist-ate').value;
      if (de) params.de = de;
      if (ate) params.ate = ate;
      if (_quem) params.quem = _quem;
      const consulta = ++_consulta;
      const erro = $('pf-hist-erro');
      erro.hidden = true;
      $('pf-hist-filtrar').disabled = true;
      try {
        const r = await api.get('/propostas', Object.keys(params).length ? params : undefined);
        if (consulta !== _consulta) return;
        _propostas = (r && r.propostas) || [];
        _desenharHistorico();
      } catch (e) {
        if (e.sessaoExpirada) deps.expirar(e.message);
        else if (consulta === _consulta) {
          _esvaziarHistorico();
          erro.textContent = e.amigavel ? e.message : 'Não consegui listar as propostas.';
          erro.hidden = false;
          if (!e.amigavel) console.error('[CRM]', e);
        }
      } finally {
        if (consulta === _consulta) $('pf-hist-filtrar').disabled = false;
      }
    }

    async function _copiarDaLista(botao) {
      const original = botao.textContent;
      try {
        await navigator.clipboard.writeText(botao.dataset.copiar);
        botao.textContent = 'Copiado ✓';
      } catch (e) {
        botao.textContent = 'Não copiou';
      }
      setTimeout(() => {
        botao.textContent = original;
      }, 2000);
    }

    // ── Ouvintes (UMA vez) ──
    SEGMENTADOS.forEach(_segmentar);
    $('pf-form').addEventListener('input', _atualizarResumo);
    $('pf-form').addEventListener('change', _atualizarResumo);
    CAMPOS_EDITAVEIS.forEach((id) => {
      const marcar = () => _editados.add(id);
      $(id).addEventListener('input', marcar);
      $(id).addEventListener('change', marcar);
    });
    $('pf-tipo').addEventListener('change', _visibilidade);
    $('pf-validade').addEventListener('change', _sincronizarDescDias);
    $('pf-desc-ligar').addEventListener('change', () => {
      // Desligar o desconto desmarca o atalho; os campos digitados ficam (como antes da #565).
      if (!$('pf-desc-ligar').checked) {
        _desmarcarCampanhas();
      }
      _visibilidade();
    });
    $('pf-campanhas').addEventListener('change', (e) => {
      if (e.target.matches('[data-campanha]')) _escolherCampanha(e.target);
    });
    // A equipe mudou à mão o %, o modo ou os planos: o desconto já não é o da campanha, e o atalho
    // é desmarcado (o motivo digitado fica). O preenchimento pelo atalho não dispara estes eventos.
    ['pf-desc-pct', 'pf-desc-modo']
      .concat([PLANO().ANUAL, PLANO().SEMESTRAL, PLANO().TRIMESTRAL].map((p) => 'pf-desc-' + p))
      .forEach((id) => {
        $(id).addEventListener('input', _desmarcarCampanhas);
        $(id).addEventListener('change', _desmarcarCampanhas);
      });
    $('pf-form').addEventListener('submit', (e) => {
      e.preventDefault();
      gerar();
    });
    $('pf-limpar').addEventListener('click', () => {
      _editados.clear();
      _tentativa = null;
      _limparErros();
      _padroes();
    });
    $('pf-copiar').addEventListener('click', _copiar);
    $('pf-reenviar').addEventListener('click', () => _previa(null));
    $('pf-hist-form').addEventListener('submit', (e) => {
      e.preventDefault();
      listarHistorico();
    });
    raizHistorico.querySelectorAll('[data-periodo]').forEach((b) => {
      b.addEventListener('click', () => _escolherPeriodo(b.dataset.periodo));
    });
    raizHistorico.querySelectorAll('[data-quem]').forEach((b) => {
      b.addEventListener('click', () => {
        _quem = b.dataset.quem;
        _esvaziarHistorico();
        listarHistorico();
      });
    });
    $('pf-hist-busca').addEventListener('input', _desenharHistorico);
    $('pf-hist-linhas').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-copiar]');
      if (b) _copiarDaLista(b);
    });
    _montarTurmas('');
    _atualizarResumo();

    return { abrir, listarHistorico, esquecerHistorico, aoMudarAcoes };
  }

  return { criar };
})();
