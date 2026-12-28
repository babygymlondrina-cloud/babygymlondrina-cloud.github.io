// ─── Baby Gym Londrina — Utilitários compartilhados ──────────────────────────
// Módulos usados por planos.html, proposta.html, crm.html e pelas páginas públicas
// (index.html, ads.html e privacidade.html, issue #797).
// As páginas públicas o carregam SEM o constants.js: nunca use BGL_CONST no topo deste arquivo.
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

// ─── semAcento ───────────────────────────────────────────────────────────────
/** Texto em minúsculas e sem acento, para a busca. */
function semAcento(valor) {
  return String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

// ─── escaparHtml ─────────────────────────────────────────────────────────────
// Escapa texto que vai para `innerHTML` (issue #689). Todo dado que não é do código
// (link, API, config) passa por aqui antes de virar HTML. Mesma regra do `esc()` do crm.html.
const ESCAPES_HTML = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function escaparHtml(valor) {
  return String(valor == null ? '' : valor).replace(/[&<>"']/g, function (c) {
    return ESCAPES_HTML[c];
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
// `chavePix` (#593) é a chave PIX da unidade (e-mail, telefone +55…, CPF/CNPJ ou chave aleatória) do modo chave
// PIX: opcional — vazia, o modo não existe. Mora aqui para a aba ⚙️ Configuração a mostrar e editar.
// `recebedor` é o nome de quem recebe o PIX, em toda mensagem e no aceite do plano. Desde a #805 ele é também a
// razão social do aceite (#667): o campo `razaoSocial` saiu, porque repetia o mesmo nome. `cnpj` (#667) diz à
// família para quem vai o PIX do plano: opcional (sem ele, o botão de aceite não aparece; a página abre). A
// validação (CNPJ com dígitos verificadores) é do servidor.
// `email`, `linkMapa`, `wppTextoSite` e `wppTextoAnuncio` (#797) são das páginas públicas: index, ads e privacidade.
const BGL_UNIDADE_CAMPOS = [
  'nome',
  'cidade',
  'whatsapp',
  'address',
  'instagram',
  'recebedor',
  'chavePix',
  'cnpj',
  'email',
  'linkMapa',
  'wppTextoSite',
  'wppTextoAnuncio',
];
// Campos de `BGL_UNIDADE_CAMPOS` que só um recurso opcional usa: nunca exigidos por quem não os declara.
const BGL_UNIDADE_OPCIONAIS = [
  'chavePix',
  'cnpj',
  'email',
  'linkMapa',
  'wppTextoSite',
  'wppTextoAnuncio',
];

// Aplica `dados` (o doc config/dadosUnidade) sobre `config` (BGL_CONFIG). Campo ausente,
// vazio ou que não é texto NÃO é aplicado — e, sem padrão no código (#563), fica faltando, o que
// o ConfigNegocio acusa (um whatsapp vazio daria `wa.me/` sem número). O whatsapp passa por normalizeTelefone: a equipe
// pode digitar com máscara ou sem o DDI, e `wa.me/` só abre a conversa com o número completo.
function aplicarDadosUnidade(config, dados) {
  if (!config || !dados || typeof dados !== 'object') return config;
  BGL_UNIDADE_CAMPOS.forEach(function (campo) {
    if (typeof dados[campo] !== 'string') return;
    // whatsapp: normalizeTelefone (a regra do projeto) põe o DDI 55; sem ele `wa.me/43…` abre
    // outro país. Valor que não normaliza (ou é internacional) não é aplicado: sem padrão (#563), o
    // ConfigNegocio acusa a falta. No Salvar o servidor recusa o número brasileiro inválido e o valor que
    // não é texto (`config-validar.js`, #560); o internacional ele aceita (divergência declarada, abaixo).
    var valor = campo === 'whatsapp' ? normalizeTelefone(dados[campo]) : dados[campo].trim();
    if (valor) config[campo] = valor;
  });
  return config;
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
// Um teste compara as duas implementações nos casos BR (`tests/paridade-front.spec.js`):
// a duplicação é inevitável, mas divergir em silêncio não é.
//
// Existe porque a falta dela produziu bug: o formulário antigo da proposta assumia que o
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
 * Telefone para EXIBIR (issue #640): `5543999990001` → `(43) 99999-0001`, `554399990001` → `(43) 9999-0001`.
 * Outro formato volta como veio; vazio vira `''`. Só apresentação: o dado, o `href` e o link do WhatsApp
 * seguem com o número normalizado (`normalizeTelefone`).
 */
function telefoneParaExibir(tel) {
  if (tel === null || tel === undefined) return '';
  const texto = String(tel).trim();
  const m = /^55(\d{2})(9?\d{4})(\d{4})$/.exec(texto);
  return m ? '(' + m[1] + ') ' + m[2] + '-' + m[3] : texto;
}

/**
 * Chave de turma → rótulo (`sapecas` → `Sapecas`). O rótulo é o `label` do `config/turmas` (issue #564): a lista
 * (`[{id, label, faixaMeses}]`, de `GET /turmas`) chega por parâmetro, sem estado global. Fora da lista, ou sem
 * ela, o texto volta como veio.
 */
function rotuloTurma(chave, turmas) {
  const texto = chave === null || chave === undefined ? '' : String(chave);
  const turma = (turmas || []).find((t) => t && t.id === texto);
  return turma && turma.label ? turma.label : texto;
}

/** `2026-01-10` → `10/01/2026`; qualquer outra coisa volta como veio. */
function dataBR(iso) {
  const texto = iso === null || iso === undefined ? '' : String(iso);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  return m ? m[3] + '/' + m[2] + '/' + m[1] : texto;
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
// numa proposta enviada sem revisão — acima do teto é tratado como ilegível. O
// teto (`maximo`) vem do `config/regrasCrm` (issue #566, `GET /regras`): sem ele,
// `null` (a tela não aceita o valor; quem recusa de fato é o servidor). Mesma
// regra do `functions/normalize.js:parseValorPE`.
function parseValorPE(v, maximo) {
  const n = parseValorBRL(v);
  if (typeof maximo !== 'number' || !Number.isFinite(maximo) || maximo <= 0) return null;
  return n !== null && n <= maximo ? n : null;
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
// (issue #322) para o formulário da proposta poder buscar o lead (#323) sem uma segunda
// implementação. Monta a URL por `apiBaseUrl()` (nunca uma segunda detecção de
// /hml/), anexa o `Authorization: Bearer` e traduz 401/403/404/5xx e falha de
// rede em erro `amigavel` com a flag da causa (`sessaoExpirada`, `semAcesso`,
// `naoEncontrado`, `configuracao`). O que cada tela FAZ com o erro (redesenhar,
// expirar a sessão) continua nela.
//
// `getToken` é injetado: cada página guarda o ID token de um jeito (o crm.html
// pelo `AuthController`). Sem token, é
// sessão expirada. `getToken` AUSENTE (`criar({ getToken: null })`) é o pedido
// PÚBLICO, sem `Authorization` — usado pelo planos.html nas rotas `/publico/*`
// (issue #534); aí não existe sessão para expirar.
const ApiHttp = (function () {
  function criar({ getToken, tag = '[API]', aoSemPermissao = null, aoRecusado = null }) {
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

      let token = null;
      if (getToken) {
        token = await getToken();
        if (!token) {
          throw _erro('Sua sessão expirou. Entre de novo com o Google.', { sessaoExpirada: true });
        }
      }

      // O Bearer vem DEPOIS dos extras: header extra nunca troca quem assina.
      // Pedido público (sem `getToken`) não leva `Authorization`.
      const headers = { ...(extras || {}) };
      if (token) headers.Authorization = 'Bearer ' + token;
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
        // `sem_acao` (rota não declarada) e `so_segredo` (só os automáticos) também vêm explicados (#841).
        if (
          recusa &&
          ['sem_permissao', 'sem_acao', 'so_segredo'].includes(recusa.motivo) &&
          recusa.erro
        ) {
          // O perfil pode ter mudado com a tela aberta: quem usa o cliente relê as permissões.
          if (recusa.motivo === 'sem_permissao' && aoSemPermissao) aoSemPermissao();
          throw _erro(recusa.erro, { semAcesso: true, motivo: recusa.motivo });
        }
        // Sem `motivo`, a recusa é da PESSOA: bloqueada, sem perfil ou fora da equipe (issue #876). Encerra a
        // sessão em qualquer chamada, e `sessaoExpirada` faz cada tela fechar o que tinha aberto.
        // A resposta atrasada de quem já saiu não derruba quem entrou depois: só vale para o login do pedido.
        if (recusa && !recusa.motivo && aoRecusado) {
          const atual = await getToken();
          if (!atual || atual === token) {
            throw _erro(aoRecusado(), { sessaoExpirada: true, semAcesso: true });
          }
        }
        throw _erro('Seu e-mail não tem acesso à API do CRM. Peça para o Michel liberar.', {
          semAcesso: true,
        });
      }
      if (res.status === 404) {
        throw _erro('Não encontrado.', { naoEncontrado: true });
      }
      if (res.status >= 500) {
        // `codigo` (ex.: `config_indisponivel`) deixa a tela explicar um 503 que não é "API fora do ar".
        let falha = null;
        try {
          falha = await res.json();
        } catch {
          // corpo ilegível: vale a frase padrão.
        }
        throw _erro('A API do CRM está fora do ar. Tente de novo em alguns minutos.', {
          status: res.status,
          codigo: (falha && falha.erro) || null,
        });
      }

      let corpo;
      try {
        corpo = await res.json();
      } catch {
        throw _erro('A API do CRM respondeu num formato inesperado.');
      }
      if (!res.ok) {
        const motivo = corpo && corpo.erro ? corpo.erro : 'motivo não informado';
        // `codigo` = o `erro` que a rota devolveu (ex.: `termos_mudaram`, `ja_pago`): a tela decide por ele.
        throw _erro('A API recusou a requisição: ' + motivo, {
          motivo: (corpo && corpo.motivo) || null,
          codigo: (corpo && corpo.erro) || null,
          // `erros` = lista por campo do 422 (`[{campo, mensagem}]`): a tela mostra debaixo do campo.
          erros: (corpo && Array.isArray(corpo.erros) && corpo.erros) || null,
          status: res.status,
          // O corpo inteiro, para a tela que precisa de um dado da recusa (ex.: a família dona do telefone, #634).
          corpo: corpo || null,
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

// ─── AuthSession ─────────────────────────────────────────────────────────────
// Sessão do login Google da equipe, guardada em `localStorage` (a MESMA chave
// em qualquer página da equipe). Extraída na T4 da Fase 3 — as duas telas precisavam do mesmo
// par guardar/ler sessão, e duplicar é a regra 2 do `CLAUDE.md`
// (`docs/CRM_FASE3_PLANO.md` §3.4: "se um trecho for copiado dos dois, vai
// para o shared.js").
//
// Só o que NÃO tem DOM mora aqui. O `AuthController` de cada página continua
// dono da sua própria tela de login (ids, textos, botões são diferentes) —
// mover isso para cá acoplaria as duas telas ao markup uma da outra.
//
// `token` é opcional e existe para o `crm.html`: o ID token do Firebase que a
// API de leads exige no `Authorization: Bearer` (`docs/CRM_FASE3_API.md`). Sem o campo, a
// sessão vale do mesmo jeito.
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

  return { get, save, clear, SESSION_KEY, SESSION_TTL };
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

// ─── linkWhatsApp ────────────────────────────────────────────────────────────
// Issue #753: link do WhatsApp com texto pronto. UMA regra só para a proposta e o CRM.
// A página intermediária do WhatsApp (`wa.me` e `api.whatsapp.com`, a tela "Abrir app")
// corrompe emoji de 4 bytes ao repassar o texto ao WhatsApp Web (vira `�`). No computador
// o link vai direto ao `web.whatsapp.com/send`, sem essa página. No celular não existe
// WhatsApp Web: o link fica no `api.whatsapp.com`, que o app abre.
function linkWhatsApp(telefone, texto, userAgent) {
  const digitos = String(telefone || '').replace(/\D/g, '');
  const celular = /Android|iPhone|iPad|iPod|Mobile/i.test(String(userAgent || ''));
  const base = celular ? 'https://api.whatsapp.com/send/?' : 'https://web.whatsapp.com/send?';
  return (
    base + (digitos ? 'phone=' + digitos + '&' : '') + 'text=' + encodeURIComponent(texto || '')
  );
}

// ─── linkDaEquipe ────────────────────────────────────────────────────────────
// Issue #538: todo link de `planos.html` que a EQUIPE abre leva `equipe=1` na query (antes do `#`),
// para a abertura dela não contar como abertura da família. UMA regra só, no shared.js.
function linkDaEquipe(url) {
  try {
    const u = new URL(url);
    u.searchParams.set('equipe', '1');
    return u.toString();
  } catch (e) {
    return url;
  }
}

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

// ─── PropostaPrefill ─────────────────────────────────────────────────────────
// Issues #323 e #536: o que o formulário da proposta SUGERE a partir do lead e do
// link. Sem DOM — o `crm-proposta.js` (formulário nativo do CRM) usa esta única cópia (o
// formulário antigo do `proposta.html` saiu na #537).
// Nome sai pelo PRIMEIRO nome, como o link do CRM e da planilha (#343); o nome
// completo fica no cadastro.
const PropostaPrefill = (function () {
  /**
   * Elo com o lead, vindo só do LINK (nunca do que a equipe digita): `?lead=`
   * vence; sem ele, o telefone do link normalizado é o docId de todo lead
   * com telefone (#313). Sem nenhum dos dois, `null`.
   */
  function leadIdDoLink(params) {
    return (
      (params.get('lead') || '').trim() || normalizeTelefone(params.get('telefone') || '') || null
    );
  }

  function _primeiroNome(nome) {
    return (
      String(nome || '')
        .trim()
        .split(/\s+/)[0] || ''
    );
  }

  const _chave = (nome) =>
    String(nome || '')
      .trim()
      .toLowerCase();

  /** Sugestão do formulário para o agendamento `ag` do lead, ou `null` sem ele. */
  function sugestaoDe(lead, agendamentoId, turmas) {
    const id = String(agendamentoId || '').trim();
    if (!lead || !id) return null;
    const ag = (lead.agendamentos || []).find((a) => String(a.agendamentoId || '').trim() === id);
    if (!ag) return null;
    const bebe = (lead.bebes || []).find((b) => _chave(b.nome) === _chave(ag.bebe));
    const sexoCru = _chave(bebe && bebe.sexo);
    const turma = _chave(ag.turma);
    const pg = ag.pagamentoPE || {};
    const pePaga = _chave(pg.status) === 'pago';
    return {
      mae: _primeiroNome((lead.responsavel && lead.responsavel.nome) || lead.nomeWhatsApp),
      filho: _primeiroNome(ag.bebe),
      sexo: sexoCru.startsWith('m') ? 'm' : sexoCru.startsWith('f') ? 'f' : '',
      // Só turma que está no `config/turmas` (#564); sem a lista, nada é sugerido.
      turma: (turmas || []).some((t) => t && t.id === turma) ? turma : '',
      pePaga,
      // Só SUGERE o valor: o teto do `config/regrasCrm` é conferido pelo servidor (422).
      valorPE: pePaga ? parseValorBRL(pg.valor) : null,
    };
  }

  return { leadIdDoLink, sugestaoDe };
})();

// ─── PropostaForm ────────────────────────────────────────────────────────────
// Issue #536: monta o corpo `edicao` do `POST /leads/{id}/propostas` a partir dos
// valores crus do formulário. Sem DOM e SEM validação: o servidor decide (422 com
// `erros: [{campo, mensagem}]`, que a tela mostra debaixo do campo). Aqui só
// entram a conversão de tipo e a regra de visibilidade do formulário (renovação
// não leva PE nem extras; desconto desligado manda `null`).
const PropostaForm = (function () {
  /**
   * @param {object} v valores do formulário: `mae, filho, sexo, turma, tipo, destaque,
   *   validadeDias, avulsa, extras[], pe, peValor` (texto) e `desconto` (`null` ou
   *   `{pct, motivo, dias, planos[], modo}`, com `pct` e `dias` em texto)
   */
  function corpo(v) {
    const renovacao = v.tipo === BGL_CONST.TIPO.RENOVACAO;
    const pe = !renovacao && !!v.pe;
    const peTxt = String(v.peValor == null ? '' : v.peValor).trim();
    const d = v.desconto;
    return {
      mae: String(v.mae || '').trim(),
      filho: String(v.filho || '').trim(),
      sexo: v.sexo,
      turma: v.turma,
      tipo: v.tipo,
      destaque: v.destaque,
      validadeDias: Number(v.validadeDias),
      avulsa: !renovacao && !!v.avulsa,
      extras: renovacao ? [] : (v.extras || []).slice(),
      pe,
      // Texto cru: o servidor lê pelo `parseValorPE` e recusa o ilegível (422).
      peValor: pe && peTxt ? peTxt : null,
      desconto: d
        ? {
            pct: String(d.pct == null ? '' : d.pct).trim() === '' ? null : Number(d.pct),
            motivo: String(d.motivo || '').trim(),
            dias: Number(d.dias),
            planos: (d.planos || []).slice(),
            modo: d.modo,
          }
        : null,
    };
  }

  /**
   * Prévia do `linkPayload` que o servidor grava (`functions/proposta-editada.js`), só com os
   * campos que mudam o preço (issue #751): `created`, `tipo`, `avulsa`, `pePaga`,
   * `precos.primeiraExp` e `desconto`. Serve ao `BGL_PRECO.resumoDosPlanos` do cartão "A família
   * vai ver"; um teste compara com o do servidor. Campo inválido fica como veio: o módulo de preço
   * o ignora e o servidor o recusa ao gerar.
   */
  function previaDoLink(v, agora, maximoPE) {
    const c = corpo(v);
    const renovacao = c.tipo === BGL_CONST.TIPO.RENOVACAO;
    const dados = { created: agora, precos: {} };
    if (renovacao) dados.tipo = BGL_CONST.TIPO.RENOVACAO;
    if (c.avulsa) dados.avulsa = true;
    if (c.pe) {
      dados[BGL_CONST.PRIMEIRA_EXP] = true;
      const valor = c.peValor === null ? null : parseValorPE(c.peValor, maximoPE);
      if (valor !== null) dados.precos.primeiraExp = { valor };
    }
    if (c.desconto) {
      dados.desconto = {
        pct: c.desconto.pct,
        motivo: c.desconto.motivo,
        exp: agora + c.desconto.dias * 86400000,
        planos: c.desconto.planos,
      };
      if (c.desconto.modo === BGL_CONST.MODO_DESCONTO.PRIMEIRA_PARCELA)
        dados.desconto.modo = c.desconto.modo;
    }
    return dados;
  }

  return { corpo, previaDoLink };
})();

// ─── ConfigNegocio (issue #563, épico #428) ──────────────────────────────────
// Toda configuração de negócio vem do `config/` do Firestore, sem cópia no código. Sem ela, a
// página FALHA FECHADA: nunca mostra preço, texto ou dado da unidade inventado. Esta é a ÚNICA
// regra do que é obrigatório — o planos.html e o diagnostico-config.js (Node, por
// `vm`) a usam, então "a página abre" e "o diagnóstico passa" são a mesma pergunta. O recebedor que
// o servidor exige (`gerar-pix.js:recebedorDaUnidade`) está aqui como `pix`, só para o diagnóstico. Sem DOM.
const ConfigNegocio = (function () {
  // O que CADA consumidor usa de fato — e só isso é exigido dele, para um item sem uso não derrubar uma
  // página (revisão da #563). `pix` é o servidor (o recebedor da mensagem do PIX), que o diagnóstico
  // também confere. Mensagens: as que já tiveram texto de reserva no código.
  // `pctPix` (issue #650): exige `planos.pix.pct` pela regra do `BGL_PRECO.pctPixDe`. Os textos do PIX
  // valem com ou sem `[pct]` aqui (o `msg()` não mexe em texto sem marcador); quem exige o marcador é
  // só o Salvar do servidor (`config-validar.js:MENSAGENS_COM_PCT`), para o deploy não fechar a página.
  const REQUISITOS = {
    planos: {
      unidade: ['nome', 'whatsapp', 'address', 'instagram'],
      mensagens: [
        'bannerTituloPrimeiraParcela',
        'freqNotePrimeiraParcela',
        'wppDiaPrimeiraParcela',
        'pixNote',
        'pagPixComOff',
        'pagNote',
      ],
      planos: true,
      pctPix: true,
    },
    proposta: {
      unidade: [],
      mensagens: ['shareSaudacaoComNome', 'shareSaudacaoSemNome'],
      planos: true,
    },
    pix: { unidade: ['recebedor'], mensagens: [], planos: false },
    // Páginas públicas (#797): index.html (site), ads.html (anuncio) e privacidade.html.
    site: {
      unidade: [
        'nome',
        'cidade',
        'whatsapp',
        'address',
        'instagram',
        'cnpj',
        'linkMapa',
        'wppTextoSite',
      ],
      mensagens: [],
      planos: false,
    },
    anuncio: {
      unidade: [
        'nome',
        'cidade',
        'whatsapp',
        'address',
        'instagram',
        'cnpj',
        'linkMapa',
        'wppTextoAnuncio',
      ],
      mensagens: [],
      planos: false,
    },
    privacidade: {
      unidade: ['nome', 'cidade', 'whatsapp', 'address', 'recebedor', 'cnpj', 'email'],
      mensagens: [],
      planos: false,
    },
    // Modo chave PIX (#593): o que a PE precisa para MANDAR a chave. OPCIONAL (não está em CONSUMIDORES):
    // enquanto a unidade não escolhe o modo, faltar isto é aviso do diagnóstico, nunca erro.
    chavePix: {
      unidade: ['chavePix', 'recebedor', 'cidade'],
      mensagens: ['chavePixPe'],
      planos: false,
    },
    // Aceite online na `planos.html` (#541, #542, #667): OPCIONAL. Faltando algo, o botão de aceite não
    // aparece (o WhatsApp continua) e o diagnóstico avisa. A página lê esta lista (uma regra só).
    aceite: {
      unidade: ['recebedor', 'cnpj'],
      mensagens: [
        'aceiteBotao',
        'aceiteTitulo',
        'aceiteCaixaTermos',
        'aceiteConfirmar',
        'aceiteRegistrado',
        'aceiteErro',
        'aceiteJaPago',
        'aceitePixTitulo',
        'aceitePixValidade',
        'aceitePixCopiar',
        'aceitePixSemPix',
        'aceitePago',
        'aceitePixRecebedor',
        'aceiteAguardandoTitulo',
        'aceitePagoTitulo',
      ],
      planos: false,
    },
    // Tela de proposta aceita (#668): OPCIONAL. Faltando um texto, a proposta paga mostra a tela de
    // link expirado (nunca os planos) e o diagnóstico avisa.
    propostaAceita: {
      unidade: [],
      mensagens: ['propostaAceitaTitulo', 'propostaAceitaTexto', 'propostaAceitaBotao'],
      planos: false,
    },
  };
  const PLANOS = ['anual', 'semestral', 'trimestral'];

  function _texto(v) {
    return typeof v === 'string' && v.trim() !== '';
  }

  /**
   * O que falta para `consumidor` (uma chave de `REQUISITOS`), como lista de nomes
   * (`dadosUnidade.recebedor`, `messages.x`, `planos`). Lista vazia = pode seguir. `estado`:
   * `{ messages, planos, unidade }`, com `unidade` = o BGL_CONFIG depois de aplicado o
   * config/dadosUnidade. Consumidor desconhecido exige tudo (falha fechada).
   */
  function faltando(estado, consumidor) {
    const req = REQUISITOS[consumidor] || {
      // Os opcionais (chave PIX, CNPJ): consumidor desconhecido não os exige.
      unidade: BGL_UNIDADE_CAMPOS.filter(function (c) {
        return BGL_UNIDADE_OPCIONAIS.indexOf(c) === -1;
      }),
      mensagens: [].concat(REQUISITOS.planos.mensagens, REQUISITOS.proposta.mensagens),
      planos: true,
      pctPix: true,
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
    // O % do PIX (#650): regra do módulo de preço, nunca uma cópia. Sem o módulo, falta (fecha).
    if (req.pctPix) {
      const preco = typeof BGL_PRECO !== 'undefined' ? BGL_PRECO : null;
      if (!preco || preco.pctPixDe(e.planos) === null) falta.push('planos.pix.pct');
    }
    return falta;
  }

  /** Os consumidores que o diagnóstico confere como OBRIGATÓRIOS (as páginas e o PIX do servidor). */
  const CONSUMIDORES = ['planos', 'proposta', 'pix', 'site', 'anuncio', 'privacidade'];
  /** Os opcionais: o que falta é AVISO (o modo chave PIX e o aceite online só existem com isto preenchido). */
  const OPCIONAIS = ['chavePix', 'aceite', 'propostaAceita'];

  return { faltando, CONSUMIDORES, OPCIONAIS };
})();
