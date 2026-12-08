// ─── Baby Gym Londrina — Formulário nativo da proposta no CRM ────────────────
// Issues #535 e #536 (épico #533). Carregado SÓ pelo crm.html, na aba 📋 Minhas propostas,
// no lugar do `iframe` que embutia o proposta.html.
//
// O que mora aqui: DOM do formulário, "Minhas propostas" e o fluxo gerar → prévia →
// enviar. O que NÃO mora aqui:
//  - preço, desconto e texto da proposta: são do servidor (`POST /leads/{id}/propostas`
//    com `edicao`); a tela não valida nada além do tipo do `input`. O 422 do servidor
//    (`erros: [{campo, mensagem}]`) aparece debaixo do campo;
//  - lógica sem DOM: `PropostaPrefill` e `PropostaForm` (shared.js);
//  - HTTP: o `ApiClient` do crm.html (por cima do `ApiHttp`), injetado em `criar`;
//  - o envio ao cliente: a MESMA prévia (`PreviaDialog`) e a mesma rota `…/enviar`
//    da proposta padrão. Nunca um segundo envio.
//
// Depende dos globais `BGL_CONST`, `normalizeTelefone`, `PropostaPrefill`,
// `PropostaForm` (shared.js e constants.js, carregados antes de `criar` rodar).
//
// Nunca commite sem rodar: npm run lint && npm test

const CrmProposta = (function () {
  const PLANO = () => BGL_CONST.PLANO;

  const ROTULO_TURMA = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  /** Markup estático do formulário (nenhum dado de família entra aqui). */
  function _html() {
    const turmas = BGL_CONST.TURMAS.map(
      (t) => '<option value="' + t + '">' + ROTULO_TURMA(t) + '</option>',
    ).join('');
    return (
      '<div id="pf-sem-lead" class="aviso aviso-info" hidden>' +
      'Esta proposta não está ligada a um lead. Busque a família ou cadastre-a em ➕ Agendar, ' +
      'e abra a proposta a partir dela. Sem lead, a proposta não é gerada.' +
      '</div>' +
      '<form id="pf-form" class="pf-form" novalidate>' +
      '<h2 class="pf-titulo">🎟️ Gerar link de planos personalizado</h2>' +
      // Tipo e PE
      '<div class="pf-campo">' +
      '<label for="pf-tipo">Tipo de link</label>' +
      '<select id="pf-tipo" class="pe-input">' +
      '<option value="primeira">🎀 Primeira Experiência</option>' +
      '<option value="renovacao">🔄 Renovação</option>' +
      '</select>' +
      '<div class="pf-erro" data-erro="tipo" hidden></div>' +
      '<div id="pf-pe-linha" class="pf-pe">' +
      '<input type="checkbox" id="pf-pe-paga" />' +
      '<label for="pf-pe-paga">PE foi paga — valor da PE abatido no plano</label>' +
      '<input type="text" id="pf-pe-valor" class="pe-input pf-pe-valor" inputmode="decimal" ' +
      'placeholder="valor pago" autocomplete="off" ' +
      'title="Valor que a família PAGOU na PE (R$). Vazio = valor padrão da PE na configuração." />' +
      '</div>' +
      '<div class="pf-erro" data-erro="pe" hidden></div>' +
      '<div class="pf-erro" data-erro="peValor" hidden></div>' +
      '</div>' +
      // Nomes
      '<div class="pf-campo">' +
      '<label for="pf-mae">Nome do pai / mãe</label>' +
      '<input type="text" id="pf-mae" class="pe-input" placeholder="Ex: Ana Paula" autocomplete="off" />' +
      '<div class="pf-erro" data-erro="mae" hidden></div>' +
      '</div>' +
      '<div class="pf-linha">' +
      '<div class="pf-campo">' +
      '<label for="pf-filho">Nome do bebê</label>' +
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
      '</div>' +
      '<div class="pf-campo">' +
      '<label for="pf-turma">Turma</label>' +
      '<select id="pf-turma" class="pe-input"><option value="">— Sem turma —</option>' +
      turmas +
      '</select>' +
      '<div class="pf-erro" data-erro="turma" hidden></div>' +
      '</div>' +
      '<div class="pf-campo">' +
      '<label for="pf-destaque">Plano em destaque</label>' +
      '<select id="pf-destaque" class="pe-input">' +
      '<option value="semestral">Semestral — O Mais Escolhido</option>' +
      '<option value="anual">Anual — Melhor Custo-Benefício</option>' +
      '<option value="trimestral">Trimestral</option>' +
      '</select>' +
      '<div class="pf-erro" data-erro="destaque" hidden></div>' +
      '</div>' +
      '<div class="pf-campo">' +
      '<label for="pf-validade">Link válido por</label>' +
      '<select id="pf-validade" class="pe-input">' +
      '<option value="1">1 dia</option><option value="5">5 dias</option>' +
      '<option value="7">7 dias</option><option value="15">15 dias</option>' +
      '<option value="30" selected>30 dias</option>' +
      '</select>' +
      '<div class="pf-erro" data-erro="validadeDias" hidden></div>' +
      '</div>' +
      // Desconto especial
      '<div class="pf-campo">' +
      '<div class="pf-opcao"><input type="checkbox" id="pf-desc-ligar" />' +
      '<label for="pf-desc-ligar">🎁 Desconto especial</label></div>' +
      '<div id="pf-desc-campos" class="pf-desc" hidden>' +
      '<div class="pf-linha">' +
      '<div class="pf-campo pf-estreito"><label for="pf-desc-pct">% Off</label>' +
      '<input type="number" id="pf-desc-pct" class="pe-input" placeholder="Ex: 10" />' +
      '<div class="pf-erro" data-erro="desconto.pct" hidden></div></div>' +
      '<div class="pf-campo"><label for="pf-desc-motivo">Código / Motivo</label>' +
      '<input type="text" id="pf-desc-motivo" class="pe-input" placeholder="Ex: BEMVINDO10" autocomplete="off" />' +
      '<div class="pf-erro" data-erro="desconto.motivo" hidden></div></div>' +
      '</div>' +
      '<div class="pf-campo"><label for="pf-desc-modo">Aplicar o % em</label>' +
      '<select id="pf-desc-modo" class="pe-input">' +
      '<option value="todas" selected>Todas as parcelas</option>' +
      '<option value="primeira_parcela">Só na 1ª parcela</option>' +
      '</select>' +
      '<div class="pf-erro" data-erro="desconto.modo" hidden></div></div>' +
      '<div class="pf-campo"><label for="pf-desc-dias">Válido por (dias)</label>' +
      '<select id="pf-desc-dias" class="pe-input">' +
      '<option value="1">1 dia</option><option value="5">5 dias</option>' +
      '<option value="7" selected>7 dias</option><option value="15">15 dias</option>' +
      '<option value="30">30 dias</option>' +
      '</select>' +
      '<div class="pf-erro" data-erro="desconto.dias" hidden></div></div>' +
      '<div class="pf-campo"><span class="pf-rotulo">Aplicar em</span>' +
      '<div class="pf-chips">' +
      '<label class="pf-chip"><input type="checkbox" id="pf-desc-anual" checked /> Anual</label>' +
      '<label class="pf-chip"><input type="checkbox" id="pf-desc-semestral" checked /> Semestral</label>' +
      '<label class="pf-chip"><input type="checkbox" id="pf-desc-trimestral" /> Trimestral</label>' +
      '</div>' +
      '<div class="pf-erro" data-erro="desconto.planos" hidden></div></div>' +
      '<div class="pf-dica">⚠️ Substitui o 5% do primeiro dia · Não cumulativo com PIX</div>' +
      '<div class="pf-erro" data-erro="desconto" hidden></div>' +
      '</div>' +
      '</div>' +
      // Avulsa e extras
      '<div id="pf-avulsa-linha" class="pf-campo"><div class="pf-opcao">' +
      '<input type="checkbox" id="pf-avulsa" />' +
      '<label for="pf-avulsa">Mostrar opção de aula avulsa</label></div>' +
      '<div class="pf-erro" data-erro="avulsa" hidden></div></div>' +
      '<div id="pf-extras" class="pf-campo"><span class="pf-rotulo">🛍️ Itens adicionais (opcional)</span>' +
      '<div class="pf-opcao"><input type="checkbox" id="pf-extra-avental" />' +
      '<label for="pf-extra-avental">🧥 Avental (criança)</label></div>' +
      '<div class="pf-opcao"><input type="checkbox" id="pf-extra-camiseta" />' +
      '<label for="pf-extra-camiseta">👚 Camiseta (criança)</label></div>' +
      '<div class="pf-opcao"><input type="checkbox" id="pf-extra-meia" />' +
      '<label for="pf-extra-meia">🧦 Meia antiderrapante (mamãe)</label></div>' +
      '<div class="pf-erro" data-erro="extras" hidden></div></div>' +
      '<div class="pf-erro" data-erro="edicao" hidden></div>' +
      '<div class="aviso aviso-erro" id="pf-aviso" role="alert" hidden></div>' +
      '<div class="pf-botoes">' +
      '<button type="submit" class="btn-presenca pf-gerar" id="pf-gerar">✨ Gerar link personalizado</button>' +
      '<button type="button" class="btn-presenca-cancelar" id="pf-limpar">🗑️ Limpar formulário</button>' +
      '</div>' +
      '</form>' +
      // Resultado
      '<div id="pf-resultado" class="pf-resultado" hidden>' +
      '<div class="pf-status" id="pf-status" role="status"></div>' +
      '<div class="pf-link-linha">🔗 <a id="pf-link" target="_blank" rel="noopener noreferrer"></a>' +
      '<span id="pf-link-texto"></span></div>' +
      '<div class="pf-botoes">' +
      '<button type="button" class="btn-acao" id="pf-copiar">📋 Copiar link</button>' +
      '<button type="button" class="btn-acao" id="pf-reenviar">📤 Enviar pela Alice</button>' +
      '<a class="btn-acao" id="pf-whatsapp" target="_blank" rel="noopener noreferrer" hidden>' +
      '📲 Abrir no WhatsApp Web</a>' +
      '</div>' +
      '</div>'
    );
  }

  /** Markup estático de "Minhas propostas". */
  function _htmlHistorico() {
    return (
      '<h2 class="pf-titulo">📋 Minhas propostas</h2>' +
      '<form id="pf-hist-form" class="pf-hist-filtro" novalidate>' +
      '<label for="pf-hist-de">De</label><input type="date" id="pf-hist-de" class="pe-input" />' +
      '<label for="pf-hist-ate">Até</label><input type="date" id="pf-hist-ate" class="pe-input" />' +
      '<button type="submit" class="btn-presenca" id="pf-hist-filtrar">Filtrar</button>' +
      '</form>' +
      '<div class="aviso aviso-erro" id="pf-hist-erro" role="alert" hidden></div>' +
      '<div class="pe-dica" id="pf-hist-vazio" hidden>Nenhuma proposta neste período.</div>' +
      '<div class="pf-hist-tabela"><table class="pf-hist" id="pf-hist-tabela" hidden>' +
      '<thead><tr><th>Quando</th><th>Mãe</th><th>Bebê</th><th>Aberturas</th><th>Vale até</th><th>Link</th></tr></thead>' +
      '<tbody id="pf-hist-linhas"></tbody></table></div>'
    );
  }

  /**
   * @param {object} deps
   * @param {HTMLElement} deps.raiz        contêiner do formulário (`#proposta-form`)
   * @param {HTMLElement} deps.raizHistorico contêiner de "Minhas propostas"
   * @param {{get: Function, post: Function}} deps.api  `ApiClient` do crm.html
   * @param {Function} deps.esc            escapa texto para HTML
   * @param {Function} deps.ou             valor ou travessão
   * @param {Function} deps.linkSeguro     true só para http(s)
   * @param {Function} deps.linkDaEquipe   põe `equipe=1` no link da proposta
   * @param {Function} deps.dataHoraBr     `YYYY-MM-DD` + `HH:mm` → `dd/mm/aaaa HH:mm`
   * @param {{abrir: Function}} deps.previa  `PreviaDialog`
   * @param {Function} deps.linkWhatsApp   `(telefone, texto) → href do WhatsApp Web`
   * @param {Function} deps.expirar        sessão expirada → volta ao login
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
      $('pf-desc-ligar').checked = false;
      $('pf-desc-pct').value = '';
      $('pf-desc-motivo').value = '';
      $('pf-desc-modo').value = BGL_CONST.MODO_DESCONTO.TODAS;
      $('pf-desc-dias').value = '7';
      $('pf-desc-' + PLANO().ANUAL).checked = true;
      $('pf-desc-' + PLANO().SEMESTRAL).checked = true;
      $('pf-desc-' + PLANO().TRIMESTRAL).checked = false;
      _visibilidade();
    }

    /** Regras de visibilidade do formulário (as do `proposta.html`). */
    function _visibilidade() {
      const renovacao = $('pf-tipo').value === BGL_CONST.TIPO.RENOVACAO;
      $('pf-pe-linha').hidden = renovacao;
      $('pf-avulsa-linha').hidden = renovacao;
      $('pf-extras').hidden = renovacao;
      if (renovacao) {
        $('pf-pe-paga').checked = false;
        $('pf-pe-valor').value = '';
        $('pf-avulsa').checked = false;
        [BGL_CONST.EXTRA.AVENTAL, BGL_CONST.EXTRA.CAMISETA, BGL_CONST.EXTRA.MEIA].forEach((x) => {
          $('pf-extra-' + x).checked = false;
        });
      }
      $('pf-desc-campos').hidden = !$('pf-desc-ligar').checked;
      _sincronizarDescDias();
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
      if (BGL_CONST.TURMAS.includes(turma)) $('pf-turma').value = turma;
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
    }

    async function _carregarLead(pedido) {
      try {
        const r = await api.get('/leads/' + encodeURIComponent(_ctx.leadId));
        if (pedido !== _pedido) return;
        const lead = (r && r.lead) || null;
        if (lead && lead.telefone && !_ctx.telefone) _ctx.telefone = lead.telefone;
        const sug = PropostaPrefill.sugestaoDe(lead, _ctx.agendamentoId);
        if (sug) _aplicarSugestao(sug);
      } catch (e) {
        if (e.sessaoExpirada) deps.expirar(e.message);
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
      _padroes();
      _aplicarParametros(p);
      const agendamentoId = (p.get('ag') || '').trim() || null;
      _ctx = {
        leadId: PropostaPrefill.leadIdDoLink(p),
        agendamentoId,
        telefone: normalizeTelefone(p.get('telefone') || ''),
      };
      raiz.dataset.href = href;
      $('pf-sem-lead').hidden = !!_ctx.leadId;
      $('pf-gerar').disabled = !_ctx.leadId;
      if (_ctx.leadId && agendamentoId) _carregarLead(pedido);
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
        $('pf-gerar').disabled = !_ctx.leadId;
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
      await _previa(r.outraEnviada);
    }

    function _status(texto) {
      $('pf-status').textContent = texto;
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
        _status('Proposta gerada, mas não consegui enviar pela Alice. Use o WhatsApp Web.');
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

    // ── Minhas propostas ──
    function _linhaHistorico(p) {
      const link = linkSeguro(p.linkUrl)
        ? '<a href="' +
          esc(linkDaEquipe(p.linkUrl)) +
          '" target="_blank" rel="noopener noreferrer">Abrir</a>'
        : '—';
      return (
        '<tr><td>' +
        esc(ou(dataHoraBr(p.criadoEm, p.criadoEmHora))) +
        '</td><td>' +
        esc(ou(p.mae)) +
        '</td><td>' +
        esc(ou(p.filho)) +
        '</td><td>' +
        esc(p.aberturas === null || p.aberturas === undefined ? '—' : String(p.aberturas)) +
        '</td><td>' +
        esc(ou(p.linkExp ? dataHoraBr(p.linkExp) : null)) +
        '</td><td>' +
        link +
        '</td></tr>'
      );
    }

    async function listarHistorico() {
      const params = {};
      const de = $('pf-hist-de').value;
      const ate = $('pf-hist-ate').value;
      if (de) params.de = de;
      if (ate) params.ate = ate;
      const erro = $('pf-hist-erro');
      erro.hidden = true;
      $('pf-hist-filtrar').disabled = true;
      try {
        const r = await api.get('/propostas', Object.keys(params).length ? params : undefined);
        const itens = (r && r.propostas) || [];
        $('pf-hist-linhas').innerHTML = itens.map(_linhaHistorico).join('');
        $('pf-hist-tabela').hidden = !itens.length;
        $('pf-hist-vazio').hidden = !!itens.length;
      } catch (e) {
        if (e.sessaoExpirada) deps.expirar(e.message);
        else {
          erro.textContent = e.amigavel ? e.message : 'Não consegui listar as propostas.';
          erro.hidden = false;
          if (!e.amigavel) console.error('[CRM]', e);
        }
      } finally {
        $('pf-hist-filtrar').disabled = false;
      }
    }

    // ── Ouvintes (UMA vez) ──
    CAMPOS_EDITAVEIS.forEach((id) => {
      const marcar = () => _editados.add(id);
      $(id).addEventListener('input', marcar);
      $(id).addEventListener('change', marcar);
    });
    $('pf-tipo').addEventListener('change', _visibilidade);
    $('pf-validade').addEventListener('change', _sincronizarDescDias);
    $('pf-desc-ligar').addEventListener('change', _visibilidade);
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

    return { abrir, listarHistorico };
  }

  return { criar };
})();
