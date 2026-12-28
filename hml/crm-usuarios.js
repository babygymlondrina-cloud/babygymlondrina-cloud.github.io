// Aba 👥 Usuários do crm.html (issue #834, épico #832): quem entra no CRM e o que cada perfil pode fazer.
//
// Lê e grava só pela API (`/usuarios`, `/perfis` e `/usuarios/historico`). As regras (ninguém muda os próprios
// perfis, ninguém dá o que não tem, o Dono não se edita) são do SERVIDOR (`functions/usuarios.js`): a tela
// esconde o que não faz sentido e repete a recusa que vier. O catálogo de ações também vem da API.
//
// Tudo que vem do servidor entra por `textContent` (nunca `innerHTML` com dado).
//
// Script clássico, sem build, sem dependência: o `crm.html` o carrega por `<script src>`.
const CrmUsuarios = (function () {
  'use strict';

  const ACAO = BGL_CONST.CRM.ACAO;
  const SIT = BGL_CONST.CRM.USUARIO_SITUACAO;

  const VISTAS = [
    { id: 'usuarios', rotulo: '👥 Usuários' },
    { id: 'perfis', rotulo: '🔑 Perfis' },
    { id: 'historico', rotulo: '🕓 Histórico' },
  ];

  const ROTULO_SITUACAO = {
    [SIT.CONVIDADO]: 'Convidado',
    [SIT.ATIVO]: 'Ativo',
    [SIT.BLOQUEADO]: 'Bloqueado',
  };

  /** Forma de login: o provedor do Firebase. Outro provedor aparece com o nome cru. */
  const ROTULO_LOGIN = { 'google.com': 'Google' };

  const ROTULO_EVENTO = {
    usuario_criado: 'Usuário criado',
    usuario_convidado: 'Convite',
    convite_renovado: 'Convite renovado',
    convite_cancelado: 'Convite cancelado',
    primeiro_acesso: 'Primeiro acesso',
    usuario_editado: 'Usuário mudado',
    usuario_bloqueado: 'Bloqueio',
    usuario_reativado: 'Reativação',
    sessoes_encerradas: 'Sessões encerradas',
    perfil_criado: 'Perfil criado',
    perfil_editado: 'Perfil mudado',
    perfil_apagado: 'Perfil apagado',
  };

  /** O que pede confirmação: a frase, o botão e a rota. */
  const CONFIRMAR = {
    bloquear: {
      titulo: (x) => 'Bloquear ' + x.nome + '?',
      texto:
        'A pessoa perde o acesso agora, só neste ambiente. O cadastro continua, e dá para reativar.',
      botao: '⛔ Bloquear',
      caminho: (x) => '/usuarios/' + encodeURIComponent(x.id) + '/bloquear',
      feito: (x) => x.nome + ' está sem acesso.',
    },
    sessoes: {
      titulo: (x) => 'Encerrar as sessões de ' + x.nome + '?',
      texto:
        'A pessoa sai do CRM em todos os aparelhos e precisa entrar de novo. ' +
        'Vale na produção e na homologação, porque a conta é a mesma. No outro ambiente leva até 1 hora.',
      botao: '🚪 Encerrar as sessões',
      caminho: (x) => '/usuarios/' + encodeURIComponent(x.id) + '/encerrar-sessoes',
      feito: (x) => 'Sessões de ' + x.nome + ' encerradas.',
    },
    cancelar: {
      titulo: (x) => 'Cancelar o convite de ' + x.nome + '?',
      texto: 'O convite sai da lista e o e-mail não entra mais. O histórico continua.',
      botao: '✖️ Cancelar o convite',
      caminho: (x) => '/usuarios/' + encodeURIComponent(x.id) + '/cancelar-convite',
      feito: (x) => 'Convite de ' + x.nome + ' cancelado.',
    },
    apagar: {
      titulo: (x) => 'Apagar o perfil ' + x.nome + '?',
      texto: 'Só dá para apagar um perfil que ninguém usa. O histórico continua.',
      botao: '🗑️ Apagar',
      caminho: (x) => '/perfis/' + encodeURIComponent(x.id) + '/apagar',
      feito: (x) => 'Perfil ' + x.nome + ' apagado.',
    },
  };

  function h(tag, attrs, filhos) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === false) return;
      if (k === 'texto') el.textContent = v;
      else if (k === 'classe') el.className = v;
      else if (k === 'aoClicar') el.addEventListener('click', v);
      else el.setAttribute(k, v === true ? '' : String(v));
    });
    (filhos || []).forEach((f) => f && el.appendChild(f));
    return el;
  }

  const botao = (texto, aoClicar, mais) =>
    h('button', { type: 'button', classe: 'usr-btn', texto, aoClicar, ...mais });

  function dataHora(iso, comHora = true) {
    const d = new Date(iso || '');
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: BGL_CONST.TZ,
      dateStyle: 'short',
      ...(comHora ? { timeStyle: 'short' } : {}),
    }).format(d);
  }

  /** A recusa da API já vem numa frase para a equipe (`codigo`). */
  function mensagemDoErro(e) {
    const texto = (e && (e.codigo || (e.amigavel && e.message))) || '';
    return texto
      ? texto.charAt(0).toUpperCase() + texto.slice(1) + (/[.!?]$/.test(texto) ? '' : '.')
      : 'Não consegui falar com a API. Tente de novo.';
  }

  /**
   * Só os campos mudados no formulário: o que outra pessoa mudou enquanto ele estava aberto não volta atrás.
   * Listas se comparam sem a ordem.
   */
  function soOQueMudou(antes, depois) {
    const chave = (v) => JSON.stringify(Array.isArray(v) ? [...v].sort() : v || '');
    return Object.fromEntries(
      Object.entries(depois).filter(([campo, valor]) => chave(valor) !== chave(antes[campo])),
    );
  }

  /** O texto que a pessoa convidada recebe por fora do CRM: quem convida copia e manda. */
  function textoDoConvite(u) {
    return (
      'Oi, ' +
      u.nome +
      '! Seu acesso ao CRM da Baby Gym está pronto.\n' +
      'Entre em ' +
      window.location.origin +
      window.location.pathname +
      ' com a conta Google ' +
      u.email +
      '.\n' +
      'O convite vale até ' +
      dataHora(u.conviteExpiraEm) +
      '.'
    );
  }

  /**
   * Monta a aba do zero: quem entrou agora não vê o que outro login deixou aberto.
   * @param {HTMLElement} container
   * @param {{api: object, pode: (acao: string) => boolean, podeVista: (id: string) => boolean,
   *   aoExpirar: (mensagem: string) => void}} opcoes `pode` e `podeVista` só mostram: quem recusa é o servidor
   * @returns {{conferirAcesso: () => void}}
   */
  function montar(container, { api, pode, podeVista, aoExpirar }) {
    let vista = null;
    let dados = null; // a resposta da rota da subaba
    let carregando = false;
    let salvando = false;
    let painel = null; // {tipo, alvo} do formulário ou da confirmação
    const filtro = { busca: '', perfil: '', situacao: '' };

    const subabas = h('div', {
      classe: 'resumo-subabas',
      role: 'group',
      'aria-label': 'O que ver nos usuários',
    });
    const aviso = h('div', { classe: 'usr-aviso', id: 'usr-aviso', role: 'status', hidden: true });
    const caixaPainel = h('div', { id: 'usr-painel' });
    const corpo = h('div', { id: 'usr-corpo' });
    container.replaceChildren(
      h('section', { classe: 'usr' }, [subabas, aviso, caixaPainel, corpo]),
    );

    function avisar(texto, tipo) {
      aviso.hidden = !texto;
      aviso.textContent = texto || '';
      aviso.className = 'usr-aviso' + (tipo ? ' ' + tipo : '');
    }

    const permitidas = () => VISTAS.filter((v) => podeVista(v.id));

    // ─── Leitura ─────────────────────────────────────────────────────────

    const ROTA = { usuarios: '/usuarios', perfis: '/perfis', historico: '/usuarios/historico' };

    /** Devolve se a lista na tela é a de agora. */
    async function carregar() {
      const pedida = vista;
      carregando = true;
      desenhar();
      try {
        const r = await api.get(ROTA[pedida]);
        if (pedida === vista) dados = r;
        return true;
      } catch (e) {
        if (pedida !== vista) return true;
        // Uma lista velha depois de gravar diria o contrário do que foi salvo.
        dados = null;
        tratarErro(e);
        return false;
      } finally {
        if (pedida === vista) {
          carregando = false;
          desenhar();
        }
      }
    }

    function tentarDeNovo() {
      avisar('');
      carregar();
    }

    function tratarErro(e) {
      if (e && e.sessaoExpirada) return aoExpirar(e.message);
      avisar(mensagemDoErro(e), 'erro');
    }

    function mudarVista(id) {
      if (id === vista) return;
      vista = id;
      dados = null;
      painel = null;
      avisar('');
      desenharPainel();
      window.scrollTo({ top: 0 });
      carregar();
    }

    /** Grava e relê a lista. `feito(resposta, lista)` devolve o aviso. */
    async function gravar(metodo, caminho, corpoDoPedido, feito) {
      if (salvando) return;
      salvando = true;
      avisar('');
      travar(true);
      try {
        const r = await api[metodo](caminho, corpoDoPedido);
        painel = null;
        desenharPainel();
        if (!(await carregar())) {
          return avisar('A mudança foi salva, mas não consegui atualizar a lista.', 'erro');
        }
        // A gravação acabou: `feito` pode abrir outro painel (o texto do convite).
        salvando = false;
        const depois = feito(r);
        if (depois) avisar(depois, 'ok');
      } catch (e) {
        tratarErro(e);
      } finally {
        salvando = false;
        travar(false);
      }
    }

    function travar(sim) {
      caixaPainel.querySelectorAll('.usr-btn').forEach((b) => (b.disabled = sim));
    }

    // ─── Desenho ─────────────────────────────────────────────────────────

    function desenhar() {
      const lista = permitidas();
      subabas.hidden = lista.length < 2;
      subabas.replaceChildren(
        ...lista.map((v) =>
          h('button', {
            type: 'button',
            classe: 'resumo-subaba',
            'data-usuarios-vista': v.id,
            'aria-pressed': String(v.id === vista),
            texto: v.rotulo,
            aoClicar: () => mudarVista(v.id),
          }),
        ),
      );
      if (!dados) {
        corpo.replaceChildren(
          h('div', { classe: 'vazio' }, [
            h('p', { texto: carregando ? 'Carregando…' : 'Não consegui ler a lista.' }),
            carregando ? null : botao('🔁 Tentar de novo', tentarDeNovo),
          ]),
        );
        return;
      }
      if (vista === 'usuarios') desenharUsuarios();
      else if (vista === 'perfis') desenharPerfis();
      else desenharHistorico();
    }

    function tabela(id, colunas, linhas) {
      return h('div', { classe: 'usr-tabela' }, [
        h('table', { id }, [
          h('thead', {}, [
            h(
              'tr',
              {},
              colunas.map((c) => h('th', { texto: c })),
            ),
          ]),
          h('tbody', {}, linhas),
        ]),
      ]);
    }

    /** `conteudo`: texto ou elementos. O rótulo aparece no cartão do celular (`td::before`). */
    function celula(rotulo, conteudo) {
      const td = h('td', { 'data-rotulo': rotulo });
      if (Array.isArray(conteudo)) conteudo.forEach((c) => c && td.appendChild(c));
      else td.textContent = conteudo;
      return td;
    }

    const nomeDoPerfil = (id) => (dados.perfis.find((p) => p.id === id) || { nome: id }).nome;

    function desenharUsuarios() {
      const busca = h('input', {
        type: 'search',
        id: 'usr-busca',
        placeholder: 'Buscar por nome ou e-mail',
        'aria-label': 'Buscar por nome ou e-mail',
      });
      busca.value = filtro.busca;
      busca.addEventListener('input', () => {
        filtro.busca = busca.value;
        linhas();
      });
      const escolha = (campo, id, rotulo, opcoes) => {
        const sel = h('select', { id, 'aria-label': rotulo }, [
          h('option', { value: '', texto: rotulo }),
          ...opcoes.map(([valor, texto]) => h('option', { value: valor, texto })),
        ]);
        sel.value = filtro[campo];
        // Opção que sumiu (perfil apagado) não deixa um filtro invisível.
        if (sel.selectedIndex < 0) sel.value = filtro[campo] = '';
        sel.addEventListener('change', () => {
          filtro[campo] = sel.value;
          linhas();
        });
        return sel;
      };
      const caixa = h('div', {});
      const linhas = () => {
        const alvo = semAcento(filtro.busca).trim();
        const lista = dados.usuarios.filter(
          (u) =>
            (!alvo || semAcento(u.nome + ' ' + u.email).includes(alvo)) &&
            (!filtro.perfil || u.perfis.includes(filtro.perfil)) &&
            (!filtro.situacao || u.situacao === filtro.situacao),
        );
        caixa.replaceChildren(
          lista.length
            ? tabela(
                'usr-lista',
                ['Nome', 'E-mail', 'Perfis', 'Login', 'Situação', 'Último acesso', 'Ações'],
                lista.map(linhaDoUsuario),
              )
            : h('div', { classe: 'vazio', texto: 'Nenhum usuário com este filtro.' }),
        );
      };
      corpo.replaceChildren(
        h('div', { classe: 'usr-barra' }, [
          busca,
          escolha(
            'perfil',
            'usr-filtro-perfil',
            'Todos os perfis',
            dados.perfis.map((p) => [p.id, p.nome]),
          ),
          escolha(
            'situacao',
            'usr-filtro-situacao',
            'Todas as situações',
            Object.entries(ROTULO_SITUACAO),
          ),
          pode(ACAO.CONVIDAR_USUARIO)
            ? botao('➕ Convidar', () => abrir('convidar'), {
                id: 'usr-convidar',
                classe: 'usr-btn usr-btn-principal',
              })
            : null,
        ]),
        caixa,
      );
      linhas();
    }

    function linhaDoUsuario(u) {
      const eu = u.id === dados.eu;
      const vencido = u.conviteVencido;
      const situacao = h('span', {
        classe: 'usr-situacao usr-' + (vencido ? 'vencido' : u.situacao),
        texto: vencido ? 'Convite vencido' : ROTULO_SITUACAO[u.situacao] || u.situacao || '',
      });
      const prazo =
        u.situacao === SIT.CONVIDADO && !vencido
          ? h('small', { texto: ' até ' + dataHora(u.conviteExpiraEm, false) })
          : null;
      const acoes = [];
      if (pode(ACAO.EDITAR_USUARIO)) acoes.push(botao('✏️ Editar', () => abrir('editar', u)));
      if (u.situacao === SIT.CONVIDADO && pode(ACAO.CONVIDAR_USUARIO)) {
        if (!vencido) acoes.push(botao('📋 Ver o convite', () => abrir('convite', u)));
        acoes.push(botao('🔁 Renovar o convite', () => renovar(u)));
        acoes.push(botao('✖️ Cancelar o convite', () => abrir('cancelar', u)));
      }
      if (u.situacao !== SIT.CONVIDADO && pode(ACAO.BLOQUEAR_USUARIO)) {
        if (u.situacao === SIT.ATIVO && !eu)
          acoes.push(botao('⛔ Bloquear', () => abrir('bloquear', u)));
        if (u.situacao === SIT.BLOQUEADO) acoes.push(botao('✅ Reativar', () => reativar(u)));
        acoes.push(botao('🚪 Encerrar as sessões', () => abrir('sessoes', u)));
      }
      return h('tr', { 'data-usuario': u.id }, [
        celula('Nome', u.nome + (eu ? ' (você)' : '')),
        celula('E-mail', u.email),
        celula('Perfis', u.perfis.map(nomeDoPerfil).join(', ') || 'nenhum'),
        celula('Login', u.login.map((l) => ROTULO_LOGIN[l] || l).join(', ') || 'ainda não entrou'),
        celula('Situação', [situacao, prazo]),
        celula('Último acesso', dataHora(u.ultimoAcessoEm) || '—'),
        celula('Ações', [h('div', { classe: 'usr-acoes' }, acoes)]),
      ]);
    }

    function desenharPerfis() {
      const editar = pode(ACAO.EDITAR_PERFIL);
      corpo.replaceChildren(
        h('div', { classe: 'usr-barra' }, [
          h('p', {
            classe: 'usr-nota',
            texto:
              'Quem tem mais de um perfil soma as permissões. Uma mudança aqui vale para todos que usam o perfil.',
          }),
          editar
            ? botao(
                '➕ Criar perfil',
                () => abrir('perfil', { nome: '', descricao: '', acoes: [] }),
                {
                  id: 'usr-criar-perfil',
                  classe: 'usr-btn usr-btn-principal',
                },
              )
            : null,
        ]),
        tabela(
          'usr-perfis',
          ['Nome', 'Descrição', 'Permissões', 'Usuários', 'Ações'],
          dados.perfis.map((p) =>
            h('tr', { 'data-perfil': p.id }, [
              celula('Nome', p.nome),
              celula('Descrição', p.descricao),
              celula('Permissões', p.fixo ? 'todas' : String(p.acoes.length)),
              celula('Usuários', String(p.usuarios)),
              celula('Ações', [
                h('div', { classe: 'usr-acoes' }, [
                  botao('🔍 Ver as permissões', () => abrir('ver', p)),
                  editar && !p.fixo ? botao('✏️ Editar', () => abrir('perfil', p)) : null,
                  editar
                    ? botao('📄 Duplicar', () =>
                        abrir('perfil', { ...p, id: undefined, nome: p.nome + ' (cópia)' }),
                      )
                    : null,
                  editar && !p.fixo && !p.usuarios
                    ? botao('🗑️ Apagar', () => abrir('apagar', p))
                    : null,
                ]),
              ]),
            ]),
          ),
        ),
      );
    }

    function desenharHistorico() {
      const nomes = (ids, mapa) => (ids || []).map((id) => mapa[id] || id);
      /** Uma linha por campo que mudou. Listas mostram só o que entrou e o que saiu. */
      function detalhe({ antes, depois }) {
        const a = antes || {};
        const d = depois || {};
        const linhas = [];
        const lista = (campo, rotulo, mapa) => {
          if (!a[campo] && !d[campo]) return;
          const tinha = nomes(a[campo], mapa);
          const tem = nomes(d[campo], mapa);
          const entrou = tem.filter((x) => !tinha.includes(x));
          const saiu = tinha.filter((x) => !tem.includes(x));
          if (entrou.length) linhas.push(rotulo + ' que entraram: ' + entrou.join(', '));
          if (saiu.length) linhas.push(rotulo + ' que saíram: ' + saiu.join(', '));
        };
        const campo = (nome, rotulo, exibir = (x) => x) => {
          const valores = [a, d].map((x) => (x[nome] ? exibir(x[nome]) : ''));
          if (valores[0] === valores[1]) return;
          // Criar e apagar têm só um lado; mudar mostra os dois, também o que ficou vazio.
          const mudou = antes && depois;
          linhas.push(
            rotulo +
              ': ' +
              (mudou ? valores.map((v) => v || '(vazio)').join(' → ') : valores.join('')),
          );
        };
        campo('nome', 'Nome');
        campo('email', 'E-mail');
        campo('descricao', 'Descrição');
        campo('situacao', 'Situação', (s) => ROTULO_SITUACAO[s] || s);
        campo('conviteExpiraEm', 'Prazo', (x) => dataHora(x));
        lista('perfis', 'Perfis', dados.perfis);
        lista('acoes', 'Permissões', dados.acoes);
        return linhas.map((texto) => h('div', { texto }));
      }
      corpo.replaceChildren(
        dados.registros.length
          ? tabela(
              'usr-historico',
              ['Quando', 'O que', 'Em quem', 'Quem fez', 'Mudança'],
              dados.registros.map((r) =>
                h('tr', {}, [
                  celula('Quando', dataHora(r.em)),
                  celula('O que', ROTULO_EVENTO[r.evento] || r.evento),
                  celula('Em quem', r.alvo),
                  celula('Quem fez', r.por),
                  celula('Mudança', detalhe(r)),
                ]),
              ),
            )
          : h('div', { classe: 'vazio', texto: 'Nenhuma mudança ainda.' }),
      );
    }

    // ─── Painel: formulários e confirmações ──────────────────────────────

    function abrir(tipo, alvo) {
      if (salvando) return;
      painel = { tipo, alvo };
      avisar('');
      desenharPainel();
      caixaPainel.firstElementChild.scrollIntoView({ block: 'start' });
      const foco = caixaPainel.querySelector('input, textarea, button');
      if (foco) foco.focus({ preventScroll: true });
    }

    function fechar() {
      painel = null;
      desenharPainel();
    }

    function desenharPainel() {
      if (!painel) return caixaPainel.replaceChildren();
      const { tipo, alvo } = painel;
      const conteudo = CONFIRMAR[tipo]
        ? confirmacao(CONFIRMAR[tipo], alvo)
        : tipo === 'convite'
          ? convite(alvo)
          : tipo === 'ver'
            ? permissoesDoPerfil(alvo)
            : tipo === 'perfil'
              ? formDoPerfil(alvo)
              : formDoUsuario(alvo);
      caixaPainel.replaceChildren(
        h('div', { classe: 'usr-painel', 'data-painel': tipo }, conteudo),
      );
    }

    const titulo = (texto) => h('h3', { texto });
    const rodape = (...botoes) => h('div', { classe: 'usr-acoes' }, botoes);

    function confirmacao(c, alvo) {
      return [
        titulo(c.titulo(alvo)),
        h('p', { texto: c.texto }),
        rodape(
          botao(c.botao, () => gravar('post', c.caminho(alvo), {}, () => c.feito(alvo)), {
            id: 'usr-confirmar',
            classe: 'usr-btn usr-btn-perigo',
          }),
          botao('Voltar', fechar),
        ),
      ];
    }

    function convite(u) {
      const texto = h('textarea', {
        id: 'usr-texto-convite',
        rows: '4',
        readonly: true,
        'aria-label': 'Texto do convite',
      });
      texto.value = textoDoConvite(u);
      return [
        titulo('Convite de ' + u.nome),
        h('p', { texto: 'O CRM não manda o convite. Copie o texto e mande para a pessoa.' }),
        texto,
        rodape(
          botao(
            '📋 Copiar',
            async () => {
              try {
                await navigator.clipboard.writeText(texto.value);
                avisar('Convite copiado.', 'ok');
              } catch {
                texto.select();
                avisar('Não consegui copiar. O texto está selecionado: copie à mão.', 'erro');
              }
            },
            { classe: 'usr-btn usr-btn-principal' },
          ),
          botao('Fechar', fechar),
        ),
      ];
    }

    const campo = (rotulo, el) =>
      h('label', { classe: 'usr-campo' }, [h('span', { texto: rotulo }), el]);

    function entrada(id, valor, mais) {
      const el = h('input', { id, type: 'text', ...mais });
      el.value = valor || '';
      return el;
    }

    /** As ações por grupo do catálogo, só para leitura. */
    function listaDeAcoes(ids) {
      return [...new Set(dados.catalogo.map((a) => a.grupo))]
        .map((grupo) => [
          grupo,
          dados.catalogo.filter((a) => a.grupo === grupo && ids.includes(a.id)),
        ])
        .filter(([, acoes]) => acoes.length)
        .map(([grupo, acoes]) =>
          h('div', { classe: 'usr-grupo' }, [
            h('strong', { texto: grupo }),
            h('div', { texto: acoes.map((a) => a.nome).join(' · ') }),
          ]),
        );
    }

    function permissoesDoPerfil(p) {
      return [
        titulo('Permissões de ' + p.nome),
        ...listaDeAcoes(p.acoes),
        rodape(botao('Fechar', fechar)),
      ];
    }

    function formDoUsuario(u) {
      const novo = !u;
      const eu = !novo && u.id === dados.eu;
      const nome = entrada('usr-nome', u && u.nome, { maxlength: '80', required: true });
      const email = entrada('usr-email', u && u.email, {
        type: 'email',
        required: true,
        disabled: !novo,
      });
      const soma = h('details', { classe: 'usr-soma', id: 'usr-soma' });
      const caixas = dados.perfis.map((p) => {
        const caixa = h('input', { type: 'checkbox', value: p.id, disabled: eu });
        caixa.checked = !novo && u.perfis.includes(p.id);
        caixa.addEventListener('change', somar);
        return { caixa, perfil: p };
      });
      const marcados = () => caixas.filter((c) => c.caixa.checked).map((c) => c.perfil);
      function somar() {
        const ids = new Set(marcados().flatMap((p) => p.acoes));
        const aberta = soma.open;
        soma.replaceChildren(
          h('summary', { texto: 'O que esta pessoa pode fazer (' + ids.size + ')' }),
          ...listaDeAcoes([...ids]),
        );
        soma.open = aberta;
      }
      somar();
      const form = h('form', { id: 'usr-form' }, [
        titulo(novo ? 'Convidar usuário' : 'Editar ' + u.nome),
        campo('Nome', nome),
        campo(novo ? 'E-mail da conta Google' : 'E-mail (não muda)', email),
        h('fieldset', {}, [
          h('legend', { texto: 'Perfis' }),
          eu ? h('p', { classe: 'usr-nota', texto: 'Ninguém muda os próprios perfis.' }) : null,
          ...caixas.map(({ caixa, perfil }) =>
            h('label', { classe: 'usr-caixa' }, [
              caixa,
              h('span', {}, [
                h('strong', { texto: perfil.nome }),
                h('small', { texto: perfil.descricao }),
              ]),
            ]),
          ),
        ]),
        soma,
        rodape(
          h('button', {
            type: 'submit',
            classe: 'usr-btn usr-btn-principal',
            texto: novo ? 'Convidar' : 'Salvar',
          }),
          botao('Cancelar', fechar),
        ),
      ]);
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const perfis = marcados().map((p) => p.id);
        if (!perfis.length) return avisar('Escolha pelo menos um perfil.', 'erro');
        if (novo) {
          return gravar(
            'post',
            '/usuarios',
            { nome: nome.value, email: email.value, perfis },
            (r) => mostrarConvite(r.id, 'Convite criado.'),
          );
        }
        gravar(
          'patch',
          '/usuarios/' + encodeURIComponent(u.id),
          // Em si, só o nome: os perfis estão travados.
          soOQueMudou(u, { nome: nome.value.trim(), ...(eu ? {} : { perfis }) }),
          () => 'Usuário salvo.',
        );
      });
      return [form];
    }

    /** Depois de convidar ou renovar: abre o texto para copiar. */
    function mostrarConvite(id, mensagem) {
      const u = dados && dados.usuarios && dados.usuarios.find((x) => x.id === id);
      if (u) abrir('convite', u);
      return mensagem;
    }

    const renovar = (u) =>
      gravar('post', '/usuarios/' + encodeURIComponent(u.id) + '/renovar-convite', {}, () =>
        mostrarConvite(u.id, 'Convite renovado.'),
      );

    const reativar = (u) =>
      gravar(
        'post',
        '/usuarios/' + encodeURIComponent(u.id) + '/reativar',
        {},
        () => u.nome + ' voltou a ter acesso.',
      );

    function formDoPerfil(p) {
      const novo = !p.id;
      const nome = entrada('usr-perfil-nome', p.nome, { maxlength: '80', required: true });
      const descricao = entrada('usr-perfil-descricao', p.descricao, { maxlength: '200' });
      const caixas = new Map();
      const grupos = [...new Set(dados.catalogo.map((a) => a.grupo))].map((grupo) =>
        h('fieldset', {}, [
          h('legend', { texto: grupo }),
          ...dados.catalogo
            .filter((a) => a.grupo === grupo)
            .map((a) => {
              const caixa = h('input', { type: 'checkbox', value: a.id });
              caixa.checked = p.acoes.includes(a.id);
              // Uma ação que depende de outra marca a outra; tirar a outra tira as que dependem dela.
              caixa.addEventListener('change', () => {
                if (caixa.checked) a.junto.forEach((id) => (caixas.get(id).checked = true));
                else {
                  dados.catalogo
                    .filter((b) => b.junto.includes(a.id))
                    .forEach((b) => (caixas.get(b.id).checked = false));
                }
              });
              caixas.set(a.id, caixa);
              return h('label', { classe: 'usr-caixa' }, [
                caixa,
                h('span', {}, [
                  h('strong', { texto: a.nome.charAt(0).toUpperCase() + a.nome.slice(1) }),
                  h('small', { texto: a.descricao }),
                ]),
              ]);
            }),
        ]),
      );
      const form = h('form', { id: 'usr-form-perfil' }, [
        titulo(novo ? 'Criar perfil' : 'Editar o perfil ' + p.nome),
        !novo && p.usuarios
          ? h('p', { classe: 'usr-nota', texto: 'Usuários com este perfil: ' + p.usuarios + '.' })
          : null,
        campo('Nome', nome),
        campo('Descrição', descricao),
        h('div', { classe: 'usr-grupos' }, grupos),
        rodape(
          h('button', { type: 'submit', classe: 'usr-btn usr-btn-principal', texto: 'Salvar' }),
          botao('Cancelar', fechar),
        ),
      ]);
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const acoes = [...caixas].filter(([, c]) => c.checked).map(([id]) => id);
        if (!acoes.length) return avisar('Marque pelo menos uma permissão.', 'erro');
        const pedido = {
          nome: nome.value.trim(),
          descricao: descricao.value.trim(),
          acoes,
        };
        gravar(
          novo ? 'post' : 'patch',
          novo ? '/perfis' : '/perfis/' + encodeURIComponent(p.id),
          novo ? pedido : soOQueMudou(p, pedido),
          () => 'Perfil salvo.',
        );
      });
      return [form];
    }

    const primeira = permitidas()[0];
    if (primeira) mudarVista(primeira.id);

    const acesso = () =>
      [...permitidas().map((v) => v.id), ...Object.values(ACAO).filter(pode)].join();
    let acessoDesenhado = acesso();

    /**
     * As ações do login mudaram com a aba aberta: a subaba que ele perdeu dá lugar à primeira permitida, e os
     * botões se redesenham. Sem mudança não redesenha, para não tirar o foco da busca.
     */
    function conferirAcesso() {
      const agora = acesso();
      if (agora === acessoDesenhado) return;
      acessoDesenhado = agora;
      const lista = permitidas();
      if (lista.length && !lista.some((v) => v.id === vista)) mudarVista(lista[0].id);
      else desenhar();
    }

    return { conferirAcesso };
  }

  return { montar };
})();
