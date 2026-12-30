// Aba 📣 Marketing do crm.html (issue #550, épico #544): a fila de posts do Instagram.
//
// Lê e grava só pela API (`GET /marketing/posts`, `POST /marketing/importar` e `PATCH /marketing/posts/{id}`),
// nunca pelo Firestore. A regra de quem pode mudar o quê é do SERVIDOR (`functions/marketing-fila.js`): a tela só
// mostra os botões que fazem sentido para o status e repete a recusa que o servidor devolver.
//
// Os três blocos repetem a aba `Pendências` da planilha: 🔧 precisa de ação, ✅ para aprovar e 🗓️ vai sair. Os
// posts já resolvidos dos últimos 30 dias ficam embaixo, só para consulta.
//
// Tudo que vem do servidor entra por `textContent` (nunca `innerHTML` com dado). As miniaturas são do Drive, pelo
// ID que o servidor já conferiu; o link publicado só vira `href` se for `https://`.
//
// Script clássico, sem build, sem dependência: o `crm.html` o carrega por `<script src>`.
const CrmMarketing = (function () {
  'use strict';

  const ST = BGL_CONST.CRM.POST_STATUS;
  const BL = BGL_CONST.CRM.POST_BLOCO;

  const BLOCOS = [
    {
      id: BL.ACAO,
      titulo: '🔧 Precisa de ação',
      vazio: 'Nada bloqueado, com erro ou atrasado.',
    },
    { id: BL.APROVAR, titulo: '✅ Para aprovar', vazio: 'Nenhum post esperando aprovação.' },
    { id: BL.VAI_SAIR, titulo: '🗓️ Vai sair', vazio: 'Nenhum post aprovado na fila.' },
  ];

  const ROTULO_STATUS = {
    [ST.PENDENTE]: 'Pendente',
    [ST.AJUSTAR]: 'Ajustar',
    [ST.APROVADO]: 'Aprovado',
    [ST.BLOQUEADO]: 'Bloqueado',
    [ST.PUBLICANDO]: 'Publicando',
    [ST.PUBLICADO]: 'Publicado',
    [ST.ERRO]: 'Erro',
    [ST.ATRASADO]: 'Atrasado',
    [ST.DESCARTADO]: 'Descartado',
  };

  /** Botões por status. A ordem é a da tela; o servidor recusa o que não valer. */
  const ACOES = {
    [ST.PENDENTE]: ['aprovar', 'ajuste', 'descartar'],
    [ST.AJUSTAR]: ['aprovar', 'descartar'],
    [ST.BLOQUEADO]: ['pendente', 'descartar'],
    [ST.ERRO]: ['republicar', 'descartar'],
    [ST.ATRASADO]: ['republicar', 'descartar'],
    [ST.APROVADO]: ['descartar'],
  };

  const ROTULO_ACAO = {
    aprovar: '✅ Aprovar',
    ajuste: '✏️ Pedir ajuste',
    descartar: '🗑️ Descartar',
    pendente: '↩️ Voltar a pendente',
    republicar: '🔁 Republicar',
  };

  // Ensaio da publicação (issue #551). Os nomes são os de `functions/marketing-ensaio.js`.
  const ROTULO_SITUACAO = {
    igual: '✅ Igual ao Make',
    diferente: '⚠️ Diferente do Make',
    aguardando: '⏳ Aguardando a comparação',
    nao_rodou: '❌ O ensaio não rodou',
  };
  const ROTULO_DIFERENCA = {
    regra: 'Decisão (CRM × planilha)',
    status: 'Resultado',
    sem_link: 'Link do post',
    midias: 'Mídias',
    capa: 'Capa do Reels',
    aviso: 'Aviso à equipe',
    sem_plano: 'Fora do plano',
    preparo: 'Preparo das imagens',
  };

  function h(tag, attrs, filhos) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === false) return;
      if (k === 'texto') el.textContent = v;
      else if (k === 'classe') el.className = v;
      else el.setAttribute(k, v === true ? '' : String(v));
    });
    (filhos || []).forEach((f) => f && el.appendChild(f));
    return el;
  }

  function linkHttps(url) {
    return typeof url === 'string' && /^https:\/\/[^\s"'<>]+$/.test(url) ? url : null;
  }

  function mensagemDoErro(e) {
    if (e && e.status === 502)
      return 'A planilha da fila não respondeu e talvez não tenha gravado. Clique em "Atualizar da planilha" e confira.';
    if (e && e.status === 503 && e.codigo === 'a planilha da fila não está configurada')
      return 'A planilha da fila não está configurada no servidor.';
    return (e && e.amigavel && e.message) || 'Não consegui falar com a API. Tente de novo.';
  }

  function montar(container, opcoes) {
    if (container._marketing) {
      container._marketing.carregar();
      return container._marketing;
    }
    // `podeEditar`/`podeImportar`: as ações do login (issue #841). Só UX: quem recusa é o servidor.
    const { api, podeEditar = () => true, podeImportar = () => true } = opcoes;
    let posts = [];
    let carregando = false;
    let pendente = null; // id do post com PATCH no ar
    let aberto = null; // {id, tipo: 'ajuste'|'republicar'|'descartar'}

    const aviso = h('div', { classe: 'mkt-aviso', id: 'mkt-aviso', role: 'status', hidden: true });
    const btnImportar = h('button', {
      type: 'button',
      classe: 'mkt-btn',
      id: 'mkt-importar',
      texto: '🔄 Atualizar da planilha',
    });
    const corpo = h('div', { classe: 'mkt-corpo', id: 'mkt-corpo' });
    const ensaio = h('div', { id: 'mkt-ensaio' });
    const raiz = h('section', { classe: 'mkt' }, [
      h('div', { classe: 'mkt-cabeca' }, [
        h('h2', { texto: '📣 Fila de posts do Instagram' }),
        btnImportar,
      ]),
      h('p', {
        classe: 'mkt-nota',
        texto:
          'O Make ainda publica a partir da planilha: em produção, aprovar aqui grava a coluna Status dela também. ' +
          'Post novo entra pelo botão "Atualizar da planilha".',
      }),
      aviso,
      corpo,
      ensaio,
    ]);
    container.replaceChildren(raiz);

    function avisar(texto, tipo) {
      aviso.hidden = !texto;
      aviso.textContent = texto || '';
      aviso.className = 'mkt-aviso' + (tipo ? ' ' + tipo : '');
    }

    function render() {
      corpo.replaceChildren();
      btnImportar.disabled = carregando;
      btnImportar.hidden = !podeImportar();
      if (carregando && !posts.length) {
        corpo.appendChild(h('div', { classe: 'vazio', texto: 'Carregando…' }));
        return;
      }
      BLOCOS.forEach((b) => {
        const doBloco = posts.filter((p) => p.bloco === b.id);
        corpo.appendChild(secao(b.id, b.titulo + ' (' + doBloco.length + ')', doBloco, b.vazio));
      });
      const resolvidos = posts.filter((p) => !p.bloco);
      if (resolvidos.length) {
        const det = h('details', { classe: 'mkt-resolvidos', id: 'mkt-resolvidos' }, [
          h('summary', { texto: '📚 Últimos 30 dias (' + resolvidos.length + ')' }),
        ]);
        resolvidos
          .slice()
          .reverse()
          .forEach((p) => det.appendChild(cartao(p)));
        corpo.appendChild(det);
      }
    }

    function secao(id, titulo, lista, vazio) {
      const s = h('section', { classe: 'mkt-bloco', 'data-bloco': id }, [
        h('h3', { texto: titulo }),
      ]);
      if (!lista.length) s.appendChild(h('div', { classe: 'mkt-vazio', texto: vazio }));
      lista.forEach((p) => s.appendChild(cartao(p)));
      return s;
    }

    function cartao(p) {
      const quando = [dataBR(p.data || ''), p.hora || ''].filter(Boolean).join(' · ') || 'sem data';
      const card = h(
        'article',
        { classe: 'mkt-card', 'data-post': p.id, 'data-status': p.status },
        [
          h('div', { classe: 'mkt-card-cabeca' }, [
            h('strong', { texto: quando }),
            h('span', { classe: 'mkt-formato', texto: p.formato || '' }),
            h('span', {
              classe: 'mkt-status mkt-status-' + String(p.status || '').toLowerCase(),
              texto: ROTULO_STATUS[p.status] || p.status || '',
            }),
          ]),
          p.tema ? h('div', { classe: 'mkt-tema', texto: p.tema }) : null,
          p.alertas ? h('div', { classe: 'mkt-alerta', texto: '⚠️ ' + p.alertas }) : null,
          p.erro ? h('div', { classe: 'mkt-erro', texto: '❌ ' + p.erro }) : null,
          p.ajuste && p.status === ST.AJUSTAR
            ? h('div', { classe: 'mkt-ajuste', texto: '✏️ Ajuste pedido: ' + p.ajuste })
            : null,
          miniaturas(p),
          p.legenda
            ? h('details', { classe: 'mkt-legenda' }, [
                h('summary', { texto: 'Legenda' }),
                h('div', { classe: 'mkt-texto', texto: p.legenda }),
                p.comentarioFixo
                  ? h('div', {
                      classe: 'mkt-texto mkt-comentario',
                      texto: '💬 ' + p.comentarioFixo,
                    })
                  : null,
              ])
            : null,
          p.legendaOriginal
            ? h('details', { classe: 'mkt-legenda' }, [
                h('summary', { texto: 'Texto original da franqueadora' }),
                h('div', { classe: 'mkt-texto', texto: p.legendaOriginal }),
              ])
            : null,
          p.aprovadoPor
            ? h('div', {
                classe: 'mkt-meta',
                texto: 'Aprovado por ' + p.aprovadoPor,
              })
            : null,
          linkPublicado(p),
          acoes(p),
        ],
      );
      return card;
    }

    function miniaturas(p) {
      const ids = Array.isArray(p.midias) ? p.midias : [];
      if (!ids.length) return null;
      return h(
        'div',
        { classe: 'mkt-midias' },
        ids.slice(0, 10).map((id) =>
          h('img', {
            src: 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w320',
            alt: 'Mídia do post',
            loading: 'lazy',
            referrerpolicy: 'no-referrer',
          }),
        ),
      );
    }

    function linkPublicado(p) {
      const url = linkHttps(p.linkPublicado);
      if (!url) return null;
      return h('a', {
        classe: 'mkt-link',
        href: url,
        target: '_blank',
        rel: 'noopener',
        texto: '🔗 Ver no Instagram',
      });
    }

    function acoes(p) {
      const lista = podeEditar() ? ACOES[p.status] || [] : [];
      if (!lista.length) return null;
      const ocupado = pendente === p.id;
      const caixa = h('div', { classe: 'mkt-acoes' });
      lista.forEach((a) =>
        caixa.appendChild(
          h('button', {
            type: 'button',
            classe: 'mkt-btn' + (a === 'descartar' ? ' mkt-btn-perigo' : ''),
            'data-acao': a,
            'data-id': p.id,
            disabled: ocupado,
            texto: ROTULO_ACAO[a],
          }),
        ),
      );
      if (aberto && aberto.id === p.id) caixa.appendChild(formulario(p, aberto.tipo, ocupado));
      return caixa;
    }

    function formulario(p, tipo, ocupado) {
      const f = h('form', { classe: 'mkt-form', 'data-form': tipo, 'data-id': p.id });
      if (tipo === 'ajuste') {
        f.appendChild(
          h('label', { texto: 'O que precisa mudar?' }, [
            h('textarea', { name: 'ajuste', rows: '3', maxlength: '1000', required: true }),
          ]),
        );
      } else if (tipo === 'republicar') {
        f.appendChild(
          h('label', { texto: 'Nova data' }, [
            h('input', { type: 'date', name: 'data', required: true }),
          ]),
        );
        f.appendChild(
          h('label', { texto: 'Hora' }, [
            h('input', { type: 'time', name: 'hora', required: true }),
          ]),
        );
      } else {
        f.appendChild(
          h('p', { texto: 'Descartar tira o post da fila. O Make não o publica mais.' }),
        );
      }
      f.appendChild(
        h('div', { classe: 'mkt-form-botoes' }, [
          h('button', {
            type: 'submit',
            classe: 'mkt-btn' + (tipo === 'descartar' ? ' mkt-btn-perigo' : ''),
            disabled: ocupado,
            texto: tipo === 'descartar' ? 'Confirmar descarte' : 'Enviar',
          }),
          h('button', {
            type: 'button',
            classe: 'mkt-btn',
            'data-cancelar': p.id,
            texto: 'Cancelar',
          }),
        ]),
      );
      return f;
    }

    async function carregar() {
      carregando = true;
      render();
      try {
        const r = await api.get('/marketing/posts');
        posts = Array.isArray(r && r.posts) ? r.posts : [];
      } catch (e) {
        avisar(mensagemDoErro(e), 'erro');
      } finally {
        carregando = false;
        render();
      }
    }

    /** O relatório do ensaio é consulta: se ele falha ou não existe, a fila segue sem o bloco. */
    async function carregarEnsaio() {
      let r = null;
      try {
        r = await api.get('/marketing/ensaio');
      } catch {
        r = null;
      }
      const janelas = r && Array.isArray(r.janelas) ? r.janelas : [];
      if (!janelas.length) return ensaio.replaceChildren();
      ensaio.replaceChildren(
        h('details', { classe: 'mkt-resolvidos' }, [
          h('summary', {
            texto:
              '🧪 Ensaio da publicação: ' + r.iguais + ' de ' + r.total + ' janelas iguais ao Make',
          }),
          h('p', {
            classe: 'mkt-nota',
            texto:
              'O CRM calcula o que publicaria em cada janela e compara com o que o Make fez. Nada é publicado por ele.',
          }),
          ...janelas.map(cartaoDaJanela),
        ]),
      );
    }

    function cartaoDaJanela(j) {
      const nomes = (j.publicar || []).map((p) => p.id + ' (' + p.formato + ')');
      return h(
        'article',
        { classe: 'mkt-card', 'data-janela': j.id, 'data-situacao': j.situacao },
        [
          h('div', { classe: 'mkt-card-cabeca' }, [
            h('strong', { texto: dataBR(j.data) + ' · ' + j.hora }),
            h('span', {
              classe: 'mkt-formato',
              texto: ROTULO_SITUACAO[j.situacao] || j.situacao,
            }),
          ]),
          j.situacao === 'nao_rodou'
            ? null
            : h('div', {
                classe: 'mkt-meta',
                texto:
                  'Publicaria: ' + (nomes.join(', ') || 'nada') + ' · Avisos: ' + (j.avisar || 0),
              }),
          ...(j.diferencas || []).map((d) =>
            h('div', {
              classe: 'mkt-erro',
              texto:
                d.id +
                ' · ' +
                (ROTULO_DIFERENCA[d.tipo] || d.tipo) +
                ': ensaio "' +
                (d.previsto || 'nada') +
                '", Make "' +
                (d.feito || 'nada') +
                '"' +
                (d.motivo ? ' (' + d.motivo + ')' : ''),
            }),
          ),
          j.atrasada
            ? h('div', {
                classe: 'mkt-meta',
                texto:
                  'Comparada com atraso: outra janela do Make rodou antes, e a diferença pode ser dela.',
              })
            : null,
        ],
      );
    }

    async function importar() {
      carregando = true;
      avisar('');
      render();
      try {
        const r = await api.post('/marketing/importar', {});
        const recusados = Array.isArray(r.recusados) ? r.recusados : [];
        let texto =
          'Planilha lida: ' +
          (r.criados || 0) +
          ' post(s) novo(s), ' +
          (r.atualizados || 0) +
          ' atualizado(s).';
        if (recusados.length) {
          texto +=
            ' Linhas ignoradas: ' +
            recusados.map((x) => (x.id || '?') + ' (' + x.motivo + ')').join(', ') +
            '.';
        }
        avisar(texto, recusados.length ? 'erro' : 'ok');
        carregando = false;
        await carregar();
      } catch (e) {
        avisar(mensagemDoErro(e), 'erro');
        carregando = false;
        render();
      }
    }

    async function mudar(id, pedido) {
      pendente = id;
      avisar('');
      render();
      try {
        const r = await api.patch('/marketing/posts/' + encodeURIComponent(id), pedido);
        if (r && r.post) posts = posts.map((p) => (p.id === id ? r.post : p));
        aberto = null;
        avisar(
          'Post ' + id + ': ' + (ROTULO_STATUS[r.post && r.post.status] || 'salvo') + '.',
          'ok',
        );
      } catch (e) {
        avisar(mensagemDoErro(e), 'erro');
      } finally {
        pendente = null;
        render();
      }
    }

    raiz.addEventListener('click', (ev) => {
      const alvo = ev.target.closest('button');
      if (!alvo || alvo.disabled) return;
      if (alvo === btnImportar) return importar();
      if (alvo.dataset.cancelar) {
        aberto = null;
        return render();
      }
      const { acao, id } = alvo.dataset;
      if (!acao) return;
      if (acao === 'aprovar') return mudar(id, { status: ST.APROVADO });
      if (acao === 'pendente') return mudar(id, { status: ST.PENDENTE });
      aberto = { id, tipo: acao === 'ajuste' ? 'ajuste' : acao };
      render();
      const campo = raiz.querySelector(
        'form[data-id="' +
          CSS.escape(id) +
          '"] textarea, form[data-id="' +
          CSS.escape(id) +
          '"] input',
      );
      if (campo) campo.focus();
    });

    raiz.addEventListener('submit', (ev) => {
      const f = ev.target.closest('form[data-form]');
      if (!f) return;
      ev.preventDefault();
      const id = f.dataset.id;
      const tipo = f.dataset.form;
      if (tipo === 'ajuste')
        return mudar(id, { status: ST.AJUSTAR, ajuste: f.elements.ajuste.value });
      if (tipo === 'republicar')
        return mudar(id, {
          status: ST.APROVADO,
          data: f.elements.data.value,
          hora: f.elements.hora.value,
        });
      return mudar(id, { status: ST.DESCARTADO });
    });

    const abrir = () => Promise.all([carregar(), carregarEnsaio()]);
    container._marketing = { carregar: abrir };
    abrir();
    return container._marketing;
  }

  return { montar };
})();
