// Config Editor nativo da aba ⚙️ Configuração do crm.html (issue #568, épico #533).
//
// Formulário com campos, sem JSON. Lê e grava pela API (`GET/POST /config/{nome}` e
// `GET /config/{nome}/historico`), nunca pelo Firestore: a validação é do SERVIDOR
// (`functions/config-validar.js`). A tela só mostra, debaixo do campo certo, os erros que o
// servidor devolve (`erros: [{campo, mensagem}]`, `campo` = caminho com pontos dentro do doc).
//
// SEÇÃO NOVA (#564 a #567): acrescente UMA entrada em `SECOES` abaixo, com a lista de campos.
// O renderizador não muda. Tipos de campo: texto, textoLongo, reais, numero, data, simNao,
// grupo, lista e mapa.
//
// O editor parte de uma CÓPIA PROFUNDA do doc lido e só escreve nos caminhos que mostra: campo
// desconhecido sobrevive e o `POST` leva o doc inteiro. Tudo que vem do servidor entra por
// `textContent` (nunca `innerHTML` com dado cru).
//
// Script clássico, sem build, sem dependência: o `crm.html` o carrega por `<script src>`.
const CrmConfigEditor = (function () {
  'use strict';

  const ROTULO_UNIDADE = {
    nome: 'Nome da unidade',
    cidade: 'Cidade',
    whatsapp: 'WhatsApp (só dígitos, com DDD)',
    address: 'Endereço',
    instagram: 'Instagram',
    recebedor: 'Recebedor do PIX',
    chavePix: 'Chave PIX (deixe vazia para desligar o modo chave PIX)',
    email: 'E-mail',
  };

  const CAMPOS_PLANO = [
    { caminho: 'parcelas', rotulo: 'Número de parcelas', tipo: 'numero' },
    {
      caminho: 'frequencias',
      rotulo: 'Frequências',
      tipo: 'lista',
      rotuloItem: 'Frequência',
      novo: () => ({ freq: '', preco: null, pix: null, porAula: null }),
      itens: [
        { caminho: 'freq', rotulo: 'Frequência (1x, 2x ou 3x)', tipo: 'texto' },
        { caminho: 'preco', rotulo: 'Valor da parcela', tipo: 'reais' },
        { caminho: 'pix', rotulo: 'Total à vista no PIX', tipo: 'reais' },
        { caminho: 'porAula', rotulo: 'Valor por aula', tipo: 'reais' },
      ],
    },
  ];

  const grupoPlano = (caminho, rotulo) => ({
    caminho,
    rotulo,
    tipo: 'grupo',
    removivel: true,
    novo: () => ({ parcelas: null, frequencias: [] }),
    campos: CAMPOS_PLANO,
  });

  // ── As seções. Uma entrada por doc de `config/` (nomes de `DOCS_EDITAVEIS` do servidor). ──
  const SECOES = [
    {
      id: 'messages',
      rotulo: 'Mensagens',
      campos: [
        {
          caminho: '',
          rotulo: 'Textos',
          tipo: 'mapa',
          item: 'auto',
          variaveis: true,
          adicionar: true,
          novo: () => '',
        },
      ],
    },
    {
      id: 'planos',
      rotulo: 'Planos',
      campos: [
        grupoPlano('anual', 'Plano anual'),
        grupoPlano('semestral', 'Plano semestral'),
        grupoPlano('trimestral', 'Plano trimestral'),
        {
          caminho: 'avulsa',
          rotulo: 'Aula avulsa',
          tipo: 'grupo',
          removivel: true,
          novo: () => ({ preco: null }),
          campos: [{ caminho: 'preco', rotulo: 'Valor da aula avulsa', tipo: 'reais' }],
        },
        {
          caminho: 'primeiraExp',
          rotulo: 'Primeira Experiência',
          tipo: 'grupo',
          removivel: true,
          novo: () => ({}),
          campos: [
            { caminho: 'pago', rotulo: 'A Primeira Experiência é paga', tipo: 'simNao' },
            { caminho: 'valor', rotulo: 'Valor padrão', tipo: 'reais' },
            {
              caminho: 'ofertas',
              rotulo: 'Ofertas com início e fim',
              tipo: 'lista',
              rotuloItem: 'Oferta',
              novo: () => ({ id: '', nome: '', valor: null, inicio: '' }),
              itens: [
                { caminho: 'id', rotulo: 'Código', tipo: 'texto' },
                { caminho: 'nome', rotulo: 'Nome', tipo: 'texto' },
                { caminho: 'valor', rotulo: 'Valor', tipo: 'reais' },
                { caminho: 'inicio', rotulo: 'Início', tipo: 'data' },
                {
                  caminho: 'fim',
                  rotulo: 'Fim (vazio = a partir de)',
                  tipo: 'data',
                  opcional: true,
                },
              ],
            },
          ],
        },
        {
          caminho: 'extras',
          rotulo: 'Itens adicionais',
          tipo: 'mapa',
          adicionar: true,
          removivel: true,
          novo: () => ({ label: '', emoji: '', preco: 0 }),
          item: [
            { caminho: 'label', rotulo: 'Nome', tipo: 'texto' },
            { caminho: 'emoji', rotulo: 'Emoji', tipo: 'texto' },
            { caminho: 'preco', rotulo: 'Valor', tipo: 'reais' },
            { caminho: 'imgUrl', rotulo: 'Endereço da imagem', tipo: 'texto', opcional: true },
          ],
        },
      ],
    },
    {
      id: 'horarios',
      rotulo: 'Horários',
      campos: [
        {
          caminho: '',
          rotulo: 'Turmas',
          tipo: 'mapa',
          // Tirar uma turma da grade é raro, mas acontece (o Super Gym saiu assim).
          removivel: true,
          item: [
            {
              caminho: 'turmas',
              rotulo: 'Dias e horários',
              tipo: 'lista',
              rotuloItem: 'Dia',
              novo: () => ({ dias: '', horarios: [] }),
              itens: [
                { caminho: 'dias', rotulo: 'Dia da semana', tipo: 'texto' },
                {
                  caminho: 'horarios',
                  rotulo: 'Horários (exemplo: 09h)',
                  tipo: 'lista',
                  rotuloItem: 'Horário',
                  itens: 'texto',
                  novo: () => '',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'faq',
      rotulo: 'FAQ',
      campos: [
        {
          caminho: 'items',
          rotulo: 'Perguntas',
          tipo: 'lista',
          rotuloItem: 'Pergunta',
          novo: () => ({ pergunta: '', resposta: '' }),
          itens: [
            { caminho: 'pergunta', rotulo: 'Pergunta', tipo: 'texto' },
            { caminho: 'resposta', rotulo: 'Resposta', tipo: 'textoLongo' },
          ],
        },
      ],
    },
    {
      id: 'dadosUnidade',
      rotulo: 'Dados da Unidade',
      campos: (typeof BGL_UNIDADE_CAMPOS !== 'undefined' ? BGL_UNIDADE_CAMPOS : []).map((c) => ({
        caminho: c,
        rotulo: ROTULO_UNIDADE[c] || c,
        tipo: 'texto',
      })),
    },
    {
      id: 'turmas',
      rotulo: 'Turmas',
      campos: [
        {
          caminho: 'items',
          rotulo: 'Turmas',
          tipo: 'lista',
          rotuloItem: 'Turma',
          novo: () => ({ id: '', label: '', idade: '', apelidoM: '', apelidoF: '' }),
          itens: [
            { caminho: 'id', rotulo: 'Código', tipo: 'texto' },
            { caminho: 'label', rotulo: 'Nome', tipo: 'texto' },
            { caminho: 'idade', rotulo: 'Idade', tipo: 'texto' },
            { caminho: 'apelidoM', rotulo: 'Apelido (menino)', tipo: 'texto' },
            { caminho: 'apelidoF', rotulo: 'Apelido (menina)', tipo: 'texto' },
            {
              caminho: 'freqs',
              rotulo: 'Frequências oferecidas (1x, 2x, 3x; vazio = todas)',
              tipo: 'lista',
              rotuloItem: 'Frequência',
              itens: 'texto',
              novo: () => '',
            },
          ],
        },
      ],
    },
    {
      id: 'termos',
      rotulo: 'Termos',
      campos: [
        { caminho: 'versao', rotulo: 'Versão dos termos', tipo: 'texto' },
        { caminho: 'texto', rotulo: 'Texto dos termos', tipo: 'textoLongo' },
      ],
    },
  ];

  // ── Utilitários sem DOM ───────────────────────────────────────────────────
  const clonar = (v) => JSON.parse(JSON.stringify(v));
  const ehObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const junta = (prefixo, rel) =>
    prefixo === '' ? rel : rel === '' ? prefixo : prefixo + '.' + rel;

  function lerCaminho(obj, caminho) {
    if (caminho === '') return obj;
    let atual = obj;
    for (const seg of caminho.split('.')) {
      if (atual === null || atual === undefined || typeof atual !== 'object') return undefined;
      atual = atual[seg];
    }
    return atual;
  }

  /** Escreve em `caminho`, criando os níveis que faltam. `valor === undefined` apaga a chave. */
  function gravarCaminho(obj, caminho, valor) {
    const segs = caminho.split('.');
    let atual = obj;
    for (let i = 0; i < segs.length - 1; i++) {
      if (atual[segs[i]] === null || typeof atual[segs[i]] !== 'object') {
        atual[segs[i]] = /^\d+$/.test(segs[i + 1]) ? [] : {};
      }
      atual = atual[segs[i]];
    }
    const ultima = segs[segs.length - 1];
    if (valor === undefined) {
      if (Array.isArray(atual)) atual.splice(Number(ultima), 1);
      else delete atual[ultima];
    } else {
      atual[ultima] = valor;
    }
  }

  /** Variáveis `[assim]` que um texto usa, sem repetir. */
  function variaveisDoTexto(texto) {
    if (typeof texto !== 'string') return [];
    return [...new Set(texto.match(/\[[^[\]\s]+\]/g) || [])];
  }

  function formatarData(valor) {
    const d = new Date(valor);
    if (valor === null || valor === undefined || Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // ── DOM ───────────────────────────────────────────────────────────────────
  /** Cria um elemento. Texto sempre por `textContent`. */
  function h(tag, attrs, ...filhos) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k === 'texto') el.textContent = v;
      else if (k === 'classe') el.className = v;
      else el.setAttribute(k, v === true ? '' : String(v));
    });
    filhos.flat().forEach((f) => {
      if (f === null || f === undefined || f === false) return;
      el.appendChild(typeof f === 'string' ? document.createTextNode(f) : f);
    });
    return el;
  }

  function montar(container, opcoes) {
    if (container._cfgEditor) return container._cfgEditor;
    const { api } = opcoes;
    const env = opcoes.env === 'hml' ? 'hml' : 'prod';

    let secao = null; // entrada de SECOES aberta
    let salvo = null; // cópia do doc como está gravado
    let estado = null; // cópia que a equipe edita
    let historico = [];
    let pedido = 0;
    let salvando = false;

    // ── Esqueleto fixo ──
    const selo = h('span', {
      id: 'cfg-env-badge',
      classe: env,
      texto: env === 'hml' ? 'HML' : 'PROD',
    });
    const nav = h('nav', { classe: 'cfg-nav', 'aria-label': 'Seções da configuração' });
    SECOES.forEach((s) =>
      nav.appendChild(
        h('button', {
          type: 'button',
          classe: 'cfg-secao-btn',
          'data-secao': s.id,
          texto: s.rotulo,
        }),
      ),
    );
    const titulo = h('h3', { classe: 'cfg-titulo' });
    const sujo = h('span', {
      id: 'cfg-sujo',
      classe: 'cfg-sujo',
      texto: 'Alterações não salvas',
      hidden: true,
    });
    const aviso = h('div', { id: 'cfg-aviso', classe: 'cfg-aviso', hidden: true });
    const formulario = h('div', { id: 'cfg-form', classe: 'cfg-form' });
    const btnSalvar = h('button', {
      type: 'button',
      id: 'cfg-salvar',
      classe: 'cfg-salvar',
      texto: '💾 Salvar',
    });
    const listaHist = h('div', { id: 'cfg-historico-lista', classe: 'cfg-hist-lista' });
    const raiz = h(
      'div',
      { classe: 'cfg-editor' },
      h('div', { classe: 'cfg-cabeca' }, h('h2', { texto: '⚙️ Configuração' }), selo),
      h(
        'div',
        { classe: 'cfg-corpo' },
        nav,
        h(
          'div',
          { classe: 'cfg-principal' },
          h('div', { classe: 'cfg-titulo-linha' }, titulo, sujo),
          aviso,
          formulario,
          h('div', { classe: 'cfg-rodape' }, btnSalvar),
          h(
            'section',
            { classe: 'cfg-historico' },
            h('h4', { texto: 'Histórico de alterações' }),
            h('p', {
              classe: 'cfg-nota',
              texto:
                'Cada Salvar guarda aqui a versão que existia ANTES dele. ↩️ Restaurar só carrega a versão no formulário: nada muda até você clicar em Salvar.',
            }),
            listaHist,
          ),
        ),
      ),
    );
    container.textContent = '';
    container.appendChild(raiz);

    // ── Estado ──
    const estaSujo = () => estado !== null && JSON.stringify(estado) !== JSON.stringify(salvo);
    function atualizarSujo() {
      sujo.hidden = !estaSujo();
    }

    function mostrarAviso(texto, tipo) {
      aviso.textContent = texto || '';
      aviso.hidden = !texto;
      aviso.className = 'cfg-aviso' + (tipo ? ' ' + tipo : '');
      aviso.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
    }

    function slotDe(el) {
      const dono = el.matches('input, textarea, select') ? el.closest('.cfg-campo') : el;
      return dono ? dono.querySelector(':scope > .cfg-erro') : null;
    }

    function limparErros() {
      formulario.querySelectorAll('.cfg-erro').forEach((e) => {
        e.textContent = '';
      });
    }

    function editou(caminho, valor) {
      gravarCaminho(estado, caminho, valor);
      atualizarSujo();
    }

    // ── Renderizadores ──
    function folha(campo, abs, valor) {
      let entrada;
      const comum = { 'data-caminho': abs, id: 'cfg-' + abs.replace(/[^\w-]/g, '_') };
      if (campo.tipo === 'textoLongo') {
        entrada = h('textarea', { ...comum, rows: 4, spellcheck: 'false' });
        entrada.value = typeof valor === 'string' ? valor : '';
        entrada.addEventListener('input', () => editou(abs, entrada.value));
      } else if (campo.tipo === 'simNao') {
        entrada = h('input', { ...comum, type: 'checkbox' });
        entrada.checked = valor === true;
        entrada.addEventListener('change', () => editou(abs, entrada.checked));
      } else if (campo.tipo === 'reais' || campo.tipo === 'numero') {
        entrada = h('input', {
          ...comum,
          type: 'number',
          step: campo.tipo === 'reais' ? '0.01' : '1',
          min: '0',
          inputmode: 'decimal',
        });
        entrada.value = typeof valor === 'number' ? String(valor) : '';
        entrada.addEventListener('input', () => {
          const n = entrada.valueAsNumber;
          editou(
            abs,
            Number.isNaN(n) ? null : campo.tipo === 'reais' ? Math.round(n * 100) / 100 : n,
          );
        });
      } else {
        entrada = h('input', {
          ...comum,
          type: campo.tipo === 'data' ? 'date' : 'text',
          spellcheck: 'false',
        });
        entrada.value = typeof valor === 'string' ? valor : '';
        entrada.addEventListener('input', () => {
          editou(abs, campo.opcional && entrada.value === '' ? undefined : entrada.value);
        });
      }
      entrada.addEventListener('input', () => {
        const slot = slotDe(entrada);
        if (slot) slot.textContent = '';
      });
      const prefixo =
        campo.tipo === 'reais' ? h('span', { classe: 'cfg-prefixo', texto: 'R$' }) : null;
      const rotulo = h('label', { for: comum.id, classe: 'cfg-rotulo', texto: campo.rotulo });
      const ordem =
        campo.tipo === 'simNao'
          ? [entrada, rotulo]
          : [rotulo, prefixo ? h('div', { classe: 'cfg-reais-linha' }, prefixo, entrada) : entrada];
      const el = h(
        'div',
        { classe: 'cfg-campo cfg-' + campo.tipo },
        ordem,
        h('div', { classe: 'cfg-erro' }),
      );
      return el;
    }

    function variaveis(texto) {
      const vars = variaveisDoTexto(texto);
      if (!vars.length) return null;
      return h(
        'div',
        { classe: 'cfg-vars' },
        'Variáveis deste texto: ',
        vars.map((v) => h('code', { texto: v })),
      );
    }

    function renderCampos(campos, pai, prefixo) {
      return campos.map((campo) => renderCampo(campo, pai, prefixo));
    }

    function renderCampo(campo, pai, prefixo) {
      const abs = junta(prefixo, campo.caminho);
      const valor = lerCaminho(pai, campo.caminho);
      if (campo.tipo === 'grupo') return renderGrupo(campo, abs, valor);
      if (campo.tipo === 'lista') return renderLista(campo, abs, valor);
      if (campo.tipo === 'mapa') return renderMapa(campo, abs, valor);
      return folha(campo, abs, valor);
    }

    function botao(texto, acao, extras, classe) {
      return h('button', {
        type: 'button',
        classe: 'cfg-btn ' + (classe || ''),
        'data-acao': acao,
        texto,
        ...extras,
      });
    }

    function renderGrupo(campo, abs, valor) {
      const presente = ehObjeto(valor);
      const cabeca = h('div', { classe: 'cfg-grupo-cabeca' }, h('strong', { texto: campo.rotulo }));
      if (campo.removivel && presente) {
        cabeca.appendChild(
          botao('🗑 Remover', 'remover-grupo', { 'data-grupo': abs }, 'cfg-perigo'),
        );
      }
      const el = h(
        'div',
        { classe: 'cfg-grupo', 'data-caminho': abs },
        cabeca,
        h('div', { classe: 'cfg-erro' }),
      );
      if (!presente && campo.removivel) {
        el.appendChild(
          h('p', { classe: 'cfg-nota', texto: 'Não existe no documento (desativado).' }),
        );
        el.appendChild(botao('➕ Adicionar', 'criar-grupo', { 'data-grupo': abs }));
      } else {
        el.appendChild(
          h(
            'div',
            { classe: 'cfg-grupo-corpo' },
            renderCampos(campo.campos, presente ? valor : {}, abs),
          ),
        );
      }
      return el;
    }

    function renderLista(campo, abs, valor) {
      const arr = Array.isArray(valor) ? valor : [];
      const el = h(
        'div',
        { classe: 'cfg-lista', 'data-caminho': abs },
        h('div', { classe: 'cfg-grupo-cabeca' }, h('strong', { texto: campo.rotulo })),
        h('div', { classe: 'cfg-erro' }),
      );
      arr.forEach((item, i) => {
        const absI = abs + '.' + i;
        const remover = botao(
          '🗑 Remover',
          'remover',
          {
            'data-item': absI,
            'aria-label': 'Remover ' + (campo.rotuloItem || 'linha') + ' ' + (i + 1),
          },
          'cfg-perigo',
        );
        if (campo.itens === 'texto') {
          el.appendChild(
            h(
              'div',
              { classe: 'cfg-linha cfg-linha-simples' },
              folha(
                { tipo: 'texto', rotulo: (campo.rotuloItem || 'Item') + ' ' + (i + 1) },
                absI,
                item,
              ),
              remover,
            ),
          );
        } else {
          el.appendChild(
            h(
              'div',
              { classe: 'cfg-linha', 'data-caminho': absI },
              h('div', { classe: 'cfg-erro' }),
              h(
                'div',
                { classe: 'cfg-linha-campos' },
                renderCampos(campo.itens, ehObjeto(item) ? item : {}, absI),
              ),
              remover,
            ),
          );
        }
      });
      el.appendChild(botao('➕ Adicionar', 'adicionar', { 'data-lista': abs }));
      return el;
    }

    function renderMapa(campo, abs, valor) {
      const obj = ehObjeto(valor) ? valor : {};
      const el = h(
        'div',
        { classe: 'cfg-mapa', 'data-caminho': abs === '' ? null : abs },
        h('div', { classe: 'cfg-erro' }),
      );
      Object.keys(obj).forEach((chave) => {
        const absC = junta(abs, chave);
        const v = obj[chave];
        const rotulo = chave;
        let corpo = null;
        if (campo.item === 'auto') {
          if (typeof v === 'string') {
            corpo = folha({ tipo: 'textoLongo', rotulo }, absC, v);
            const vars = campo.variaveis ? variaveis(salvoDe(absC)) : null;
            if (vars) corpo.appendChild(vars);
          } else if (typeof v === 'number') corpo = folha({ tipo: 'numero', rotulo }, absC, v);
          else if (typeof v === 'boolean') corpo = folha({ tipo: 'simNao', rotulo }, absC, v);
          else if (ehObjeto(v)) {
            corpo = h(
              'div',
              { classe: 'cfg-grupo', 'data-caminho': absC },
              h('div', { classe: 'cfg-grupo-cabeca' }, h('strong', { texto: rotulo })),
              h('div', { classe: 'cfg-erro' }),
              renderMapa({ item: 'auto' }, absC, v),
            );
          }
        } else {
          const cabeca = h('div', { classe: 'cfg-grupo-cabeca' }, h('strong', { texto: rotulo }));
          if (campo.removivel) {
            cabeca.appendChild(
              botao('🗑 Remover', 'remover-chave', { 'data-chave': absC }, 'cfg-perigo'),
            );
          }
          corpo = h(
            'div',
            { classe: 'cfg-grupo', 'data-caminho': absC },
            cabeca,
            h('div', { classe: 'cfg-erro' }),
            h(
              'div',
              { classe: 'cfg-grupo-corpo' },
              renderCampos(campo.item, ehObjeto(v) ? v : {}, absC),
            ),
          );
        }
        if (corpo) el.appendChild(corpo);
      });
      if (campo.adicionar) {
        const campoChave = h('input', {
          type: 'text',
          classe: 'cfg-chave-nova',
          'data-mapa-chave': abs,
          placeholder: 'Código do novo item',
          spellcheck: 'false',
        });
        el.appendChild(
          h(
            'div',
            { classe: 'cfg-adicionar-chave' },
            campoChave,
            botao('➕ Adicionar', 'adicionar-chave', { 'data-mapa': abs }),
          ),
        );
      }
      return el;
    }

    /** Texto como está SALVO: as variáveis listadas ao lado seguem o que o servidor guarda. */
    function salvoDe(caminho) {
      return lerCaminho(salvo, caminho);
    }

    function desenhar() {
      formulario.textContent = '';
      secao.campos.forEach((campo) => {
        formulario.appendChild(renderCampo(campo, estado, ''));
      });
      atualizarSujo();
    }

    // ── Histórico ──
    function desenharHistorico() {
      listaHist.textContent = '';
      if (!historico.length) {
        listaHist.appendChild(
          h('div', { classe: 'cfg-nota', texto: 'Nenhuma alteração registrada ainda.' }),
        );
        return;
      }
      historico.forEach((e) => {
        listaHist.appendChild(
          h(
            'div',
            { classe: 'cfg-hist-item' },
            h('span', { classe: 'cfg-hist-quem', texto: e.savedBy || '?' }),
            h('span', { classe: 'cfg-hist-quando', texto: formatarData(e.savedAt) }),
            botao('↩️ Restaurar', 'restaurar', {
              'data-hid': e.id,
              title: 'Carregar esta versão no formulário',
            }),
          ),
        );
      });
    }

    async function carregarHistorico(nome, meuPedido) {
      try {
        const r = await api.get('/config/' + nome + '/historico');
        if (meuPedido !== pedido) return;
        historico = Array.isArray(r && r.itens) ? r.itens : [];
        desenharHistorico();
      } catch (e) {
        if (meuPedido !== pedido) return;
        historico = [];
        listaHist.textContent = '';
        listaHist.appendChild(
          h('div', { classe: 'cfg-nota', texto: 'Não foi possível carregar o histórico.' }),
        );
      }
    }

    async function abrir(id) {
      const alvo = SECOES.find((s) => s.id === id);
      if (!alvo) return;
      const meuPedido = ++pedido;
      secao = alvo;
      nav.querySelectorAll('.cfg-secao-btn').forEach((b) => {
        b.classList.toggle('ativa', b.dataset.secao === id);
        b.setAttribute('aria-current', b.dataset.secao === id ? 'true' : 'false');
      });
      titulo.textContent = alvo.rotulo;
      formulario.textContent = '';
      historico = [];
      listaHist.textContent = '';
      salvo = null;
      estado = null;
      sujo.hidden = true;
      btnSalvar.disabled = true;
      mostrarAviso('Carregando...', '');
      try {
        const r = await api.get('/config/' + id);
        if (meuPedido !== pedido) return;
        const dados = r && ehObjeto(r.dados) ? r.dados : {};
        salvo = clonar(dados);
        estado = clonar(dados);
        mostrarAviso('', '');
        btnSalvar.disabled = false;
        desenhar();
      } catch (e) {
        if (meuPedido !== pedido) return;
        mostrarAviso('Erro ao carregar: ' + e.message, 'erro');
        return;
      }
      await carregarHistorico(id, meuPedido);
    }

    function trocarSecao(id) {
      if (secao && secao.id === id) return;
      if (
        estaSujo() &&
        !window.confirm('Há alterações não salvas nesta seção. Descartar e trocar de seção?')
      ) {
        return;
      }
      abrir(id);
    }

    // ── Erros do servidor ──
    function acharElemento(campo) {
      const segs = campo.split('.');
      while (segs.length) {
        const cam = segs.join('.');
        const el = [...formulario.querySelectorAll('[data-caminho]')].find(
          (e) => e.dataset.caminho === cam,
        );
        if (el) return el;
        segs.pop();
      }
      return null;
    }

    function mostrarErros(erros) {
      limparErros();
      const gerais = [];
      let primeiro = null;
      erros.forEach((e) => {
        const el = acharElemento(String(e.campo || ''));
        const slot = el && slotDe(el);
        if (!slot) {
          gerais.push((e.campo ? e.campo + ': ' : '') + e.mensagem);
          return;
        }
        slot.textContent = slot.textContent ? slot.textContent + ' ' + e.mensagem : e.mensagem;
        if (!primeiro) primeiro = el;
      });
      mostrarAviso(
        gerais.length
          ? 'Corrija antes de salvar. ' + gerais.join(' ')
          : 'Corrija os campos marcados e salve de novo. Nada foi gravado.',
        'erro',
      );
      if (primeiro) {
        const foco = primeiro.matches('input, textarea, select')
          ? primeiro
          : primeiro.querySelector('input, textarea, select');
        if (foco) foco.focus();
      }
    }

    async function salvar() {
      if (salvando || !secao || estado === null) return;
      salvando = true;
      btnSalvar.disabled = true;
      limparErros();
      mostrarAviso('Salvando...', '');
      const id = secao.id;
      const meuPedido = pedido;
      try {
        await api.post('/config/' + id, { dados: estado });
        if (meuPedido !== pedido) return;
        salvo = clonar(estado);
        mostrarAviso('✅ Salvo', 'ok');
        desenhar();
        await carregarHistorico(id, meuPedido);
      } catch (e) {
        if (meuPedido !== pedido) return;
        const erros = e && Array.isArray(e.erros) ? e.erros : null;
        if (e && e.codigo === 'invalido' && erros) mostrarErros(erros);
        else
          mostrarAviso(
            'Erro ao salvar: ' + (e && e.message ? e.message : 'tente de novo.'),
            'erro',
          );
      } finally {
        salvando = false;
        btnSalvar.disabled = false;
      }
    }

    function restaurar(hid) {
      const entrada = historico.find((e) => e.id === hid);
      if (!entrada || !ehObjeto(entrada.dados)) return;
      estado = clonar(entrada.dados);
      desenhar();
      mostrarAviso('↩️ Versão carregada no formulário. Clique em Salvar para gravar.', 'ok');
    }

    // ── Ações de estrutura (adicionar/remover linha, grupo, chave) ──
    /** Descobre o descritor de um caminho (ignora os índices de lista e as chaves de mapa). */
    function descritorDe(abs) {
      const segs = abs.split('.');
      function desce(campos, i) {
        for (const c of campos) {
          const rel = c.caminho === '' ? [] : c.caminho.split('.');
          let j = i;
          let bate = true;
          for (const s of rel) {
            if (segs[j] !== s) {
              bate = false;
              break;
            }
            j++;
          }
          if (!bate) continue;
          if (j === segs.length) return c;
          if (c.tipo === 'grupo') {
            const r = desce(c.campos, j);
            if (r) return r;
          } else if (c.tipo === 'lista' && c.itens !== 'texto' && /^\d+$/.test(segs[j])) {
            const r = desce(c.itens, j + 1);
            if (r) return r;
          } else if (c.tipo === 'mapa' && Array.isArray(c.item) && segs[j] !== undefined) {
            if (j + 1 === segs.length) return c;
            const r = desce(c.item, j + 1);
            if (r) return r;
          }
        }
        return null;
      }
      return desce(secao.campos, 0);
    }

    function aoClicar(e) {
      const alvo = e.target.closest('button');
      if (!alvo || !container.contains(alvo)) return;
      if (alvo.dataset.secao) return trocarSecao(alvo.dataset.secao);
      if (alvo === btnSalvar) return salvar();
      const acao = alvo.dataset.acao;
      if (!acao || estado === null) return;
      if (acao === 'restaurar') return restaurar(alvo.dataset.hid);
      if (acao === 'adicionar') {
        const abs = alvo.dataset.lista;
        const campo = descritorDe(abs);
        let arr = lerCaminho(estado, abs);
        if (!Array.isArray(arr)) {
          gravarCaminho(estado, abs, []);
          arr = lerCaminho(estado, abs);
        }
        arr.push(campo.novo());
        desenhar();
        const ultima = abs + '.' + (arr.length - 1);
        const foco = [...formulario.querySelectorAll('[data-caminho]')].find((x) =>
          x.dataset.caminho.startsWith(ultima),
        );
        const el =
          foco && (foco.matches('input, textarea') ? foco : foco.querySelector('input, textarea'));
        if (el) el.focus();
      } else if (acao === 'remover') {
        gravarCaminho(estado, alvo.dataset.item, undefined);
        desenhar();
      } else if (acao === 'criar-grupo') {
        const abs = alvo.dataset.grupo;
        gravarCaminho(estado, abs, descritorDe(abs).novo());
        desenhar();
      } else if (acao === 'remover-grupo') {
        gravarCaminho(estado, alvo.dataset.grupo, undefined);
        desenhar();
      } else if (acao === 'remover-chave') {
        gravarCaminho(estado, alvo.dataset.chave, undefined);
        desenhar();
      } else if (acao === 'adicionar-chave') {
        const abs = alvo.dataset.mapa;
        const campo =
          abs === ''
            ? secao.campos.find((c) => c.tipo === 'mapa' && c.caminho === '')
            : descritorDe(abs);
        const entrada = [...formulario.querySelectorAll('.cfg-chave-nova')].find(
          (x) => x.dataset.mapaChave === abs,
        );
        const chave = entrada ? entrada.value.trim() : '';
        const atual = lerCaminho(estado, abs);
        if (!chave || /[.\s]/.test(chave)) {
          mostrarAviso('Digite o código do novo item, sem espaços nem pontos.', 'erro');
          return;
        }
        if (ehObjeto(atual) && Object.prototype.hasOwnProperty.call(atual, chave)) {
          mostrarAviso('Já existe um item com o código "' + chave + '".', 'erro');
          return;
        }
        mostrarAviso('', '');
        gravarCaminho(estado, junta(abs, chave), campo.novo());
        desenhar();
      }
    }
    container.addEventListener('click', aoClicar);

    const controle = {
      secoes: () => SECOES.map((s) => s.id),
      abrir: (id) => abrir(id),
      sujo: estaSujo,
    };
    container._cfgEditor = controle;
    abrir(SECOES[0].id);
    return controle;
  }

  return { SECOES, montar, variaveisDoTexto };
})();
