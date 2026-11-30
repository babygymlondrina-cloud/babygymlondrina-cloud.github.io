// ─── Baby Gym Londrina — Utilitários compartilhados ──────────────────────────
// Módulos usados por planos.html, proposta.html e crm.html.
// Carregado via <script src="shared.js"> após constants.js nos três arquivos.
//
// Nunca commite sem rodar: npm run lint && npm test

// ─── msg ─────────────────────────────────────────────────────────────────────
// Template engine mínimo: substitui [chave] pelos valores de params.
// Parâmetros ausentes permanecem como [chave] sem lançar erro.
function msg(template, params) {
  if (!params) return template;
  return template.replace(/\[(\w+)\]/g, function (_, k) {
    return k in params ? params[k] : '[' + k + ']';
  });
}

// ─── configDocId ─────────────────────────────────────────────────────────────
// Sufixa o id do doc da coleção `config` com "_hml" em homologação, mantendo
// config/planos (prod) e config/planos_hml (hml) como registros independentes
// — mesmo critério já usado para as coleções propostas / propostas_hml.
function configDocId(id) {
  return typeof BGL_CONFIG !== 'undefined' && BGL_CONFIG.env === 'hml' ? id + '_hml' : id;
}

// ─── Dados da unidade (issue #527) ───────────────────────────────────────────
// Campos de config/dadosUnidade que a família vê. Desde a #563 NÃO há padrão no código:
// o doc é a única fonte, e campo que falta faz a página falhar fechado (ConfigNegocio).
const BGL_UNIDADE_CAMPOS = ['nome', 'cidade', 'whatsapp', 'address', 'instagram', 'recebedor'];

// Aplica `dados` (o doc config/dadosUnidade) sobre `config` (BGL_CONFIG). Campo ausente,
// vazio ou que não é texto NÃO é aplicado — e, sem padrão no código (#563), fica faltando, o que
// o ConfigNegocio acusa (um whatsapp vazio daria `wa.me/` sem número). O whatsapp passa por normalizeTelefone: a equipe
// pode digitar com máscara ou sem o DDI, e `wa.me/` só abre a conversa com o número completo.
function aplicarDadosUnidade(config, dados) {
  if (!config || !dados || typeof dados !== 'object') return config;
  BGL_UNIDADE_CAMPOS.forEach(function (campo) {
    if (typeof dados[campo] !== 'string') return;
    // whatsapp: normalizeTelefone (a regra do projeto) põe o DDI 55; sem ele `wa.me/43…` abre
    // outro país. Valor que não normaliza (ou é internacional) mantém o padrão.
    var valor = campo === 'whatsapp' ? normalizeTelefone(dados[campo]) : dados[campo].trim();
    if (valor) config[campo] = valor;
  });
  return config;
}

// O doc que o Config Editor mostra: todos os campos (vazios quando BGL_CONFIG não os tem),
// completados pelo que o doc já tem, para a equipe ver e preencher o que falta.
function dadosUnidadeParaEditor(config, doc) {
  var base = {};
  BGL_UNIDADE_CAMPOS.forEach(function (campo) {
    base[campo] = config[campo] || '';
  });
  return Object.assign(base, doc || {});
}

// ─── normalizeTelefone ───────────────────────────────────────────────────────
// "43 99651-7182" → "5543996517182" | "+55 (43) 3025-0000" → "554330250000"
// `null` quando não dá para normalizar com segurança.
//
// Mesma regra do `functions/normalize.js:normalizeTelefone` — que decide o
// `docId` do lead — **para número brasileiro**, que é o caso desta tela. O
// servidor tem um passo a mais: quando não casa como BR, ele tenta
// `libphonenumber-js` e aceita internacional. Aqui isso não existe de
// propósito: o front é sem build e sem dependência externa (`CLAUDE.md`), e
// carregar a lib só por isso não se paga. **Divergência declarada:** telefone
// internacional devolve `null` aqui, e o link sai sem destinatário — a equipe
// escolhe o contato na mão, que é melhor que abrir um número errado.
//
// Um teste compara as duas implementações nos casos BR (`tests/proposta.spec.js`):
// a duplicação é inevitável, mas divergir em silêncio não é.
//
// Existe porque a falta dela produziu bug: o `proposta.html` assumia que o
// campo de telefone NUNCA vinha com DDI e concatenava `'55'` na mão. Verdade
// para quem digita, falso para o link do `crm.html`, que preenche o campo com
// o telefone já normalizado do lead — e o WhatsApp abria `555543...` (#295).
function normalizeTelefone(raw) {
  if (raw === null || raw === undefined) return null;
  let digits = String(raw).replace(/\D/g, '');
  digits = digits.replace(/^0+/, '');
  if (digits.startsWith('55') && digits.length >= 12 && digits.length <= 13) {
    return digits;
  }
  // DDD + número (fixo 10, celular 11)
  if (digits.length === 10 || digits.length === 11) {
    return '55' + digits;
  }
  return null;
}

/**
 * E-mail no padrão que o Mercado Pago aceita como pagador (issue #433): ASCII, um `@`, parte local
 * sem pontos no começo/fim nem `..`, domínio com ao menos um ponto e rótulos de até 63 caracteres,
 * último rótulo alfabético com 2+ letras. Não prova que a caixa existe: só barra o que seria
 * recusado (`payer.email invalid`). A MESMA regra vive em `functions/normalize.js:emailValido`; um teste compara as duas.
 */
const EMAIL_PADRAO =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
function emailValido(valor) {
  const s = String(valor === null || valor === undefined ? '' : valor).trim();
  if (!s || s.length > 254 || !EMAIL_PADRAO.test(s)) return false;
  const [local, dominio] = s.split('@');
  if (local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..'))
    return false;
  return /^[A-Za-z]{2,}$/.test(dominio.split('.').pop());
}

// ─── parseValorBRL ───────────────────────────────────────────────────────────
// Valor em reais digitado/vindo de URL -> número, ou `null` se ilegível. Aceita
// `47`, `23,5`, `23.5`, `R$ 47,00`, `1.234,50`. Zero é válido (PE cortesia):
// quem testar presença usa `!== null`. Mesma regra do
// `functions/normalize.js:parseValorBRL` (valor da PE, épico #355) — um teste
// compara as duas implementações, porque a duplicação é inevitável (o front é
// sem build) mas divergir em silêncio não é.
function parseValorBRL(v) {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? Math.round(v * 100) / 100 : null;
  if (v === null || v === undefined) return null;
  let s = String(v).replace(/R\$/gi, '').replace(/\s/g, '');
  if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

// Teto do valor da PE (R$): o valor pago vem de célula digitada e vira abatimento
// numa proposta enviada sem revisão — acima de 200 é tratado como ilegível.
// Mesma regra do `functions/normalize.js:parseValorPE`.
function parseValorPE(v) {
  const n = parseValorBRL(v);
  return n !== null && n <= 200 ? n : null;
}

// ─── apiBaseUrl ───────────────────────────────────────────────────────────────
// URL da API de leads do CRM para o ambiente em que ESTA página está rodando.
// São duas Cloud Functions, uma por ambiente (`api` → coleção `leads`,
// `apiHml` → `leads_hml`): quem escolhe passa a ser quem chama, e não o
// `BGL_ENV` da Function — é o que impede a tela servida em /hml/ de escrever em
// produção depois que a Fase 1 fechar (docs/CRM_FASE3_PLANO.md, D6).
//
// Mesmo critério de ambiente do configDocId acima — `BGL_CONFIG.env`, que as
// páginas derivam do pathname /hml/ — em vez de uma segunda detecção aqui.
// Ambiente desconhecido cai em prod, a convenção do resto do projeto.
//
// As URLs vêm de `BGL_CRM_CONFIG` (crm-config.js), carregado só pelo crm.html —
// não de `BGL_CONFIG`, que as páginas públicas também carregam. O `env`, esse
// sim, continua vindo de `BGL_CONFIG`: é o mesmo de todo o resto do projeto.
//
// Barra final é removida antes de devolver. A URL da `apiHml` é colada à mão
// depois do deploy, e copiar da barra de endereços traz o `/` junto: com ele,
// `apiBaseUrl() + '/leads'` vira `//leads`, que o `new URL(req.url, base)` do
// functions/app.js lê como protocol-relative — o host passa a ser `leads`, o
// pathname vira `/` e a API responde 404 DEPOIS de autenticar. Mesma
// normalização que o parity-mensagens.js já faz na URL que vem do ambiente.
//
// Erra alto quando a URL do ambiente não está preenchida (`apiUrl.hml` fica
// vazia até o primeiro deploy da `apiHml`): string vazia viraria fetch contra a
// própria origem — o GitHub Pages responderia 404 em HTML e o erro apareceria
// como "resposta inválida da API", longe da causa.
function apiBaseUrl() {
  const urls = (typeof BGL_CRM_CONFIG !== 'undefined' && BGL_CRM_CONFIG.apiUrl) || {};
  const env = typeof BGL_CONFIG !== 'undefined' && BGL_CONFIG.env === 'hml' ? 'hml' : 'prod';
  const url = (urls[env] || '').replace(/\/+$/, '');
  if (!url)
    throw new Error(
      'BGL_CRM_CONFIG.apiUrl.' + env + ' não configurada — a página carregou o crm-config.js?',
    );
  return url;
}

// ─── ApiHttp ─────────────────────────────────────────────────────────────────
// Cliente HTTP da API de leads, sem DOM — extraído do `ApiClient` do crm.html
// (issue #322) para o `proposta.html` poder buscar o lead (#323) sem uma segunda
// implementação. Monta a URL por `apiBaseUrl()` (nunca uma segunda detecção de
// /hml/), anexa o `Authorization: Bearer` e traduz 401/403/404/5xx e falha de
// rede em erro `amigavel` com a flag da causa (`sessaoExpirada`, `semAcesso`,
// `naoEncontrado`, `configuracao`). O que cada tela FAZ com o erro (redesenhar,
// expirar a sessão) continua nela.
//
// `getToken` é injetado: cada página guarda o ID token de um jeito (o crm.html
// pelo `AuthController`, o proposta.html direto no `window._fb`). Sem token, é
// sessão expirada.
const ApiHttp = (function () {
  function criar({ getToken, tag = '[API]' }) {
    function _erro(mensagem, extras) {
      return Object.assign(new Error(mensagem), { amigavel: true }, extras || {});
    }

    async function _request(metodo, caminho, { params, body, headers: extras } = {}) {
      // `apiBaseUrl()` ESTOURA quando a URL do ambiente está vazia (a `hml`
      // nasce assim até o primeiro deploy da `apiHml`): erro de configuração,
      // não de rede — mensagem própria, para não parecer API fora do ar.
      let base;
      try {
        base = apiBaseUrl();
      } catch (e) {
        console.error(tag + ' Configuração da API ausente:', e.message);
        throw _erro(
          'A URL da API do CRM não está configurada para este ambiente. ' +
            'Avise o Michel — falta preencher o crm-config.js.',
          { configuracao: true },
        );
      }

      const url = new URL(base + caminho);
      Object.entries(params || {}).forEach(([k, v]) => url.searchParams.set(k, v));

      const token = await getToken();
      if (!token) {
        throw _erro('Sua sessão expirou. Entre de novo com o Google.', { sessaoExpirada: true });
      }

      // O Bearer vem DEPOIS dos extras: header extra nunca troca quem assina.
      const headers = { ...(extras || {}), Authorization: 'Bearer ' + token };
      const init = { method: metodo, headers };
      if (body !== undefined) {
        headers['Content-Type'] = 'application/json; charset=utf-8';
        init.body = JSON.stringify(body);
      }

      let res;
      try {
        res = await fetch(url.toString(), init);
      } catch (e) {
        console.warn(tag + ' Falha de rede:', e.message);
        throw _erro('Sem conexão com a API do CRM. Confira a internet e tente de novo.');
      }

      if (res.status === 401) {
        throw _erro('Sua sessão expirou. Entre de novo com o Google.', { sessaoExpirada: true });
      }
      if (res.status === 403) {
        // 403 de PERMISSÃO de uma ação (`motivo: 'sem_permissao'`, ex.: desfazer Fechou, issue #398) não é
        // "e-mail sem acesso à API": o servidor diz o que faltou e a tela repete, sem trocar por outra frase.
        let recusa = null;
        try {
          recusa = await res.json();
        } catch {
          // corpo ilegível: vale a frase padrão abaixo.
        }
        if (recusa && recusa.motivo === 'sem_permissao' && recusa.erro) {
          throw _erro(recusa.erro, { semAcesso: true, motivo: recusa.motivo });
        }
        throw _erro('Seu e-mail não tem acesso à API do CRM. Peça para o Michel liberar.', {
          semAcesso: true,
        });
      }
      if (res.status === 404) {
        throw _erro('Não encontrado.', { naoEncontrado: true });
      }
      if (res.status >= 500) {
        throw _erro('A API do CRM está fora do ar. Tente de novo em alguns minutos.');
      }

      let corpo;
      try {
        corpo = await res.json();
      } catch {
        throw _erro('A API do CRM respondeu num formato inesperado.');
      }
      if (!res.ok) {
        const motivo = corpo && corpo.erro ? corpo.erro : 'motivo não informado';
        throw _erro('A API recusou a requisição: ' + motivo, {
          motivo: (corpo && corpo.motivo) || null,
        });
      }
      return corpo;
    }

    return {
      get: (caminho, params) => _request('GET', caminho, { params }),
      patch: (caminho, body) => _request('PATCH', caminho, { body }),
      // `headers` extras só para quem precisa deles (a `Idempotency-Key` do criar
      // agendamento, #271): o Bearer e o Content-Type seguem sendo do cliente.
      post: (caminho, body, headers) => _request('POST', caminho, { body, headers }),
    };
  }

  return { criar };
})();

// ─── DiscountStrategy ────────────────────────────────────────────────────────
// Strategy pattern — resolve qual desconto está ativo e se aplica ao plano.
// Depende de BGL_CONST (constants.js deve ser carregado antes).
const DiscountStrategy = (function () {
  function resolve(data) {
    const isHoje =
      data.tipo !== BGL_CONST.TIPO.RENOVACAO &&
      data.created &&
      Date.now() - data.created < 86400000;
    const desc = data.desconto;
    // `modo` ausente = todas as parcelas (links antigos). Modo desconhecido
    // ignora o desconto: aplicar um 50% de "1ª parcela" em todas as parcelas
    // venderia o plano pela metade do preço.
    const modo = desc && desc.modo ? desc.modo : BGL_CONST.MODO_DESCONTO.TODAS;
    const modoValido = Object.values(BGL_CONST.MODO_DESCONTO).includes(modo);
    const especial = desc && desc.exp && Date.now() < desc.exp && desc.pct > 0 && modoValido;
    return especial
      ? {
          pct: desc.pct,
          motivo: desc.motivo,
          exp: desc.exp,
          tipo: BGL_CONST.DESCONTO.ESPECIAL,
          planos: desc.planos,
          modo,
        }
      : isHoje
        ? {
            pct: 5,
            motivo: 'Primeiro dia',
            exp: data.created + 86400000,
            tipo: BGL_CONST.DESCONTO.HOJE,
          }
        : null;
  }
  function appliesTo(ad, plano) {
    if (!ad) return false;
    if (ad.tipo === BGL_CONST.DESCONTO.HOJE)
      return plano === BGL_CONST.PLANO.ANUAL || plano === BGL_CONST.PLANO.SEMESTRAL;
    if (ad.tipo === BGL_CONST.DESCONTO.ESPECIAL) return !ad.planos || ad.planos.includes(plano);
    return false;
  }
  /** Desconto no modo "só na 1ª parcela" (issue #496) que se aplica a este plano. */
  function isPrimeiraParcela(ad, plano) {
    return !!ad && ad.modo === BGL_CONST.MODO_DESCONTO.PRIMEIRA_PARCELA && appliesTo(ad, plano);
  }
  /**
   * O desconto vence o PIX de 5% e dispensa o aviso dele? Em todas as parcelas,
   * vale quando `pct >= 5`. No modo "1ª parcela" vale sempre: o PIX desse plano
   * não ganha desconto extra (a equipe dá só se a família pedir).
   */
  function substituiPix(ad) {
    if (!ad) return false;
    return ad.modo === BGL_CONST.MODO_DESCONTO.PRIMEIRA_PARCELA || ad.pct >= 5;
  }
  return { resolve, appliesTo, isPrimeiraParcela, substituiPix };
})();

// ─── AuthSession ─────────────────────────────────────────────────────────────
// Sessão do login Google da equipe, compartilhada por `proposta.html` e
// `crm.html`: a MESMA chave de `localStorage`, então quem entra numa página já
// entra na outra. Extraída na T4 da Fase 3 — as duas telas precisavam do mesmo
// par guardar/ler sessão + allowlist, e duplicar é a regra 2 do `CLAUDE.md`
// (`docs/CRM_FASE3_PLANO.md` §3.4: "se um trecho for copiado dos dois, vai
// para o shared.js").
//
// Só o que NÃO tem DOM mora aqui. O `AuthController` de cada página continua
// dono da sua própria tela de login (ids, textos, botões são diferentes) —
// mover isso para cá acoplaria as duas telas ao markup uma da outra.
//
// `token` é opcional e existe para o `crm.html`: o ID token do Firebase que a
// API de leads exige no `Authorization: Bearer` (`docs/CRM_FASE3_API.md`). O
// `proposta.html` não guarda token — grava a sessão sem esse campo, e o campo
// ausente não muda nada para ele.
const AuthSession = (function () {
  const SESSION_KEY = 'bgl_auth';
  const SESSION_TTL = 24 * 60 * 60 * 1000; // 24h

  /** Sessão válida, ou `null` (ausente, expirada ou corrompida). */
  function get() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (Date.now() > s.exp) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return s;
    } catch {
      return null;
    }
  }

  /** Grava a sessão com validade de 24h a partir de agora. */
  function save({ email, name, token }) {
    const sessao = { email, name, exp: Date.now() + SESSION_TTL };
    if (token) sessao.token = token;
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessao));
  }

  function clear() {
    localStorage.removeItem(SESSION_KEY);
  }

  /** O e-mail está na allowlist do front (`BGL_CONFIG.allowedEmails`)? */
  function isAllowed(email) {
    return (BGL_CONFIG.allowedEmails || [])
      .map((e) => e.toLowerCase())
      .includes(String(email || '').toLowerCase());
  }

  return { get, save, clear, isAllowed, SESSION_KEY, SESSION_TTL };
})();

// ─── BrowserEnv ──────────────────────────────────────────────────────────────
// Detecção do browser interno de app (WhatsApp, Instagram, Facebook…), onde o
// login com Google não funciona. Usada pela tela de login das duas páginas da
// equipe — extraída junto com o `AuthSession` pelo mesmo motivo.
const BrowserEnv = (function () {
  function isIos() {
    return /iPhone|iPad|iPod/.test(navigator.userAgent || '');
  }

  function isInAppBrowser() {
    const ua = navigator.userAgent || '';
    // Android: apps como WhatsApp adicionam seu nome ao UA
    if (/WhatsApp|FBAN|FBAV|Instagram|FB_IAB|Line\/|KAKAOTALK|MicroMessenger/.test(ua)) return true;
    // iOS: WKWebView não adiciona o nome do app ao UA, mas também não tem
    // "Safari", "CriOS" (Chrome) ou "FxiOS" (Firefox) — que os browsers reais têm
    if (/iPhone|iPad|iPod/.test(ua) && !/Safari|CriOS|FxiOS/.test(ua)) return true;
    return false;
  }

  /** Nome do browser para onde mandar o usuário sair do webview. */
  function browserRecomendado() {
    return isIos() ? 'Safari' : 'Chrome';
  }

  return { isIos, isInAppBrowser, browserRecomendado };
})();

// ─── PropostaNoCrm ───────────────────────────────────────────────────────────
// Issue #546: a proposta vive dentro do CRM (aba 📝 Proposta, issue #532). O
// proposta.html aberto direto (link da planilha, link antigo, favorito) vai para
// o crm.html levando a MESMA query no parâmetro `proposta`: nenhum link quebra.
// Só URL, sem DOM: quem redireciona é o proposta.html e quem abre a aba é o
// crm.html.
const PropostaNoCrm = (function () {
  const PARAM = 'proposta';

  /** URL do CRM que abre a aba 📝 Proposta com a query do link (`search`, com ou sem `?`). */
  function urlDoCrm(pathname, search) {
    const query = String(search || '').replace(/^\?/, '');
    return (
      String(pathname || '/').replace(/[^/]*$/, 'crm.html') +
      '?' +
      PARAM +
      '=' +
      encodeURIComponent(query)
    );
  }

  /** Query do proposta.html guardada na URL do CRM; `null` sem o parâmetro. */
  function queryDoCrm(search) {
    const p = new URLSearchParams(String(search || ''));
    return p.has(PARAM) ? p.get(PARAM) : null;
  }

  return { urlDoCrm, queryDoCrm };
})();

// ─── ConfigNegocio (issue #563, épico #428) ──────────────────────────────────
// Toda configuração de negócio vem do `config/` do Firestore, sem cópia no código. Sem ela, a
// página FALHA FECHADA: nunca mostra preço, texto ou dado da unidade inventado. Esta é a ÚNICA
// regra do que é obrigatório — o planos.html, o proposta.html e o diagnostico-config.js (Node, por
// `vm`) a usam, então "a página abre" e "o diagnóstico passa" são a mesma pergunta. O recebedor que
// o servidor exige (`gerar-pix.js:recebedorDaUnidade`) está aqui como `pix`, só para o diagnóstico. Sem DOM.
const ConfigNegocio = (function () {
  // O que CADA consumidor usa de fato — e só isso é exigido dele, para um item sem uso não derrubar uma
  // página (revisão da #563). `pix` é o servidor (o recebedor da mensagem do PIX), que o diagnóstico
  // também confere. Mensagens: as que já tiveram texto de reserva no código.
  const REQUISITOS = {
    planos: {
      unidade: ['nome', 'whatsapp', 'address', 'instagram'],
      mensagens: [
        'bannerTituloPrimeiraParcela',
        'freqNotePrimeiraParcela',
        'wppDiaPrimeiraParcela',
      ],
      planos: true,
    },
    proposta: {
      unidade: [],
      mensagens: ['shareSaudacaoComNome', 'shareSaudacaoSemNome'],
      planos: true,
    },
    pix: { unidade: ['recebedor'], mensagens: [], planos: false },
  };
  const PLANOS = ['anual', 'semestral', 'trimestral'];

  function _texto(v) {
    return typeof v === 'string' && v.trim() !== '';
  }

  /**
   * O que falta para `consumidor` ('planos', 'proposta' ou 'pix'), como lista de nomes
   * (`dadosUnidade.recebedor`, `messages.x`, `planos`). Lista vazia = pode seguir. `estado`:
   * `{ messages, planos, unidade }`, com `unidade` = o BGL_CONFIG depois de aplicado o
   * config/dadosUnidade. Consumidor desconhecido exige tudo (falha fechada).
   */
  function faltando(estado, consumidor) {
    const req = REQUISITOS[consumidor] || {
      unidade: BGL_UNIDADE_CAMPOS,
      mensagens: [].concat(REQUISITOS.planos.mensagens, REQUISITOS.proposta.mensagens),
      planos: true,
    };
    const e = estado || {};
    const falta = [];
    const unidade = e.unidade || {};
    req.unidade.forEach(function (c) {
      if (!_texto(unidade[c])) falta.push('dadosUnidade.' + c);
    });
    const messages = e.messages || {};
    req.mensagens.forEach(function (k) {
      if (!_texto(messages[k])) falta.push('messages.' + k);
    });
    if (req.planos) {
      const planos = e.planos || {};
      const algumPlano = PLANOS.some(function (p) {
        return (
          planos[p] && Array.isArray(planos[p].frequencias) && planos[p].frequencias.length > 0
        );
      });
      if (!algumPlano) falta.push('planos');
    }
    return falta;
  }

  /** Os consumidores que o diagnóstico confere (todos). */
  const CONSUMIDORES = Object.keys(REQUISITOS);

  return { faltando, CONSUMIDORES };
})();
