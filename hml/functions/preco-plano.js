// ─── Baby Gym Londrina — preço e desconto dos planos (fonte ÚNICA) ───────────
// Sem DOM, sem relógio. UMD: no navegador vira `window.BGL_PRECO` (a
// `planos.html` carrega este arquivo); no Node vira `module.exports` (as
// Functions e os testes). Issue #540.
//
// REGRA: nunca escreva uma segunda regra de preço ou de desconto em outro
// lugar. O instante ("agora") entra SEMPRE por parâmetro — nenhum relógio aqui
// dentro —, para a página passar o dela e o servidor passar o dele.
//
// Constantes: no navegador usa o `BGL_CONST` global (constants.js carrega
// antes); no Node usa `functions/preco-const.js` (espelho comparado por teste).
(function (raiz, fabrica) {
  const C = typeof BGL_CONST !== 'undefined' ? BGL_CONST : require('./preco-const.js');
  const modulo = fabrica(C);
  if (typeof module === 'object' && module.exports) module.exports = modulo;
  else raiz.BGL_PRECO = modulo;
})(typeof window !== 'undefined' ? window : this, function (C) {
  const UM_DIA = 86400000;
  // % do desconto do primeiro dia (`isHoje`). É fixo, fora da config (issue própria), e é o
  // PISO do % do PIX (`pctPixDe`, #650): o PIX abaixo dele faria o isHoje tirar a nota do PIX
  // sem recalcular o PIX, que sairia mais caro que o cartão.
  const PCT_IS_HOJE = 5;
  const PLANOS_PARCELADOS = [C.PLANO.ANUAL, C.PLANO.SEMESTRAL, C.PLANO.TRIMESTRAL];

  // ─── PriceFormatter ─────────────────────────────────────────────────────────
  // Utilitários puros de parse/format BRL. Sem dependências de negócio.
  const PriceFormatter = (function () {
    function parseBRL(str) {
      return parseFloat(str.replace(/\./g, '').replace(',', '.'));
    }
    function formatBRL(n) {
      // toLocaleString em vez de toFixed().replace() — o antigo não colocava
      // separador de milhar (achado 20/09/2026).
      return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    function parseInstallments(str) {
      const m = str.match(/(\d+)x de R\$([\d,.]+)/);
      if (!m) return null;
      return { n: parseInt(m[1]), val: parseBRL(m[2]) };
    }
    function parsePorAula(str) {
      const m = str.match(/R\$([\d,.]+)/);
      if (!m) return null;
      return parseBRL(m[1]);
    }
    // Valor da PE nos textos: inteiro fica "47", promoção fica "23,50" (não "23.5").
    function formatPE(n) {
      return Number.isInteger(n) ? String(n) : formatBRL(n);
    }
    return { parseBRL, formatBRL, formatPE, parseInstallments, parsePorAula };
  })();

  // ─── DiscountStrategy ───────────────────────────────────────────────────────
  // Strategy pattern — resolve qual desconto está ativo e se aplica ao plano.
  // `agora` (ms desde 1970) vem de quem chama; sem ele nenhum desconto vale.
  const DiscountStrategy = (function () {
    function resolve(data, agora) {
      const isHoje =
        data.tipo !== C.TIPO.RENOVACAO && data.created && agora - data.created < UM_DIA;
      const desc = data.desconto;
      // `modo` ausente = todas as parcelas (links antigos). Modo desconhecido
      // ignora o desconto: aplicar um 50% de "1ª parcela" em todas as parcelas
      // venderia o plano pela metade do preço.
      const modo = desc && desc.modo ? desc.modo : C.MODO_DESCONTO.TODAS;
      const modoValido = Object.values(C.MODO_DESCONTO).includes(modo);
      const especial = desc && desc.exp && agora < desc.exp && desc.pct > 0 && modoValido;
      return especial
        ? {
            pct: desc.pct,
            motivo: desc.motivo,
            exp: desc.exp,
            tipo: C.DESCONTO.ESPECIAL,
            planos: desc.planos,
            modo,
          }
        : isHoje
          ? {
              pct: PCT_IS_HOJE,
              motivo: 'Primeiro dia',
              exp: data.created + UM_DIA,
              tipo: C.DESCONTO.HOJE,
            }
          : null;
    }
    function appliesTo(ad, plano) {
      if (!ad) return false;
      if (ad.tipo === C.DESCONTO.HOJE)
        return plano === C.PLANO.ANUAL || plano === C.PLANO.SEMESTRAL;
      if (ad.tipo === C.DESCONTO.ESPECIAL) return !ad.planos || ad.planos.includes(plano);
      return false;
    }
    /** Desconto no modo "só na 1ª parcela" (issue #496) que se aplica a este plano. */
    function isPrimeiraParcela(ad, plano) {
      return !!ad && ad.modo === C.MODO_DESCONTO.PRIMEIRA_PARCELA && appliesTo(ad, plano);
    }
    /**
     * O desconto vence o desconto do PIX e dispensa o aviso dele? Em todas as parcelas,
     * vale quando `pct >= pctPix` (o % do PIX da config, `pctPixDe`, issue #650). No modo
     * "1ª parcela" vale sempre: o PIX desse plano não ganha desconto extra (a equipe dá só
     * se a família pedir).
     */
    function substituiPix(ad, pctPix) {
      if (!ad) return false;
      return ad.modo === C.MODO_DESCONTO.PRIMEIRA_PARCELA || ad.pct >= pctPix;
    }
    return { resolve, appliesTo, isPrimeiraParcela, substituiPix };
  })();

  // ─── Cálculos puros (o antigo PriceCalculator, sem DOM) ─────────────────────
  // `btn` = { plano, preco, pix, porAula }: os mesmos textos que a página guarda
  // nos `data-*` de cada botão de frequência (ver `textosDoPlano`).
  function calcDescontoAula(porAulaStr, pct) {
    const val = PriceFormatter.parsePorAula(porAulaStr);
    if (val === null) return porAulaStr;
    const novoVal = val * (1 - pct / 100);
    return 'R$' + PriceFormatter.formatBRL(novoVal) + '/aula';
  }
  function calcDesconto(precoStr, pct) {
    const parsed = PriceFormatter.parseInstallments(precoStr);
    if (!parsed) return null;
    const novoValor = parsed.val * (1 - pct / 100);
    return {
      preco: parsed.n + 'x de R$' + PriceFormatter.formatBRL(novoValor),
      label: '-' + pct + '%',
    };
  }
  // Desconto especial "só na 1ª parcela" (issue #496). Trabalha com NÚMEROS e
  // nunca relê o texto que ele mesmo gera: "1ª de R$X + 5x de R$Y" casaria a
  // regex de parseInstallments com 5 parcelas. A PE paga entra aqui: abate do
  // total, divide por n e só então desconta a 1ª parcela. `pctTotal` é o %
  // equivalente sobre o total (pct ÷ n) — é ele que calcDescontoAula espera.
  function calcPrimeiraParcela(precoStr, pct, peValor) {
    const parsed = PriceFormatter.parseInstallments(precoStr);
    if (!parsed) return null;
    // Em centavos inteiros: meio centavo sobe sempre (1ª parcela de
    // R$169,585 vira R$169,59) e o total fecha com as parcelas mostradas.
    const baseC = Math.round((peValor ? parsed.val - peValor / parsed.n : parsed.val) * 100);
    const primeiraC = Math.round((baseC * (100 - pct)) / 100);
    const base = baseC / 100;
    const primeira = primeiraC / 100;
    const total = (primeiraC + (parsed.n - 1) * baseC) / 100;
    // formatPE: inteiro sem centavos, fracionário com 2 casas (mesma regra)
    const valorPrimeira = 'R$' + PriceFormatter.formatPE(primeira);
    const demais = parsed.n - 1 + 'x de R$' + PriceFormatter.formatPE(base);
    return {
      n: parsed.n,
      base,
      primeira,
      total,
      preco: '1ª de ' + valorPrimeira + ' + ' + demais,
      // As duas linhas do botão de frequência (#653)
      textoPrimeira: '1ª parcela ' + valorPrimeira,
      textoDemais: 'depois ' + demais,
      pctTotal: pct / parsed.n,
    };
  }
  /** `pctPix`: o % do PIX da config (`pctPixDe`, issue #650), nunca um número do código. */
  function calcPixEfetivo(btn, ad, peValor, pctPix) {
    // Primeiro: o `pct > pctPix` abaixo leria os 50% da 1ª parcela como 50% do total.
    if (DiscountStrategy.isPrimeiraParcela(ad, btn.plano) && btn.preco) {
      const pp = calcPrimeiraParcela(btn.preco, ad.pct, peValor);
      if (pp) {
        return {
          valor: 'R$' + PriceFormatter.formatBRL(pp.total),
          pct: ad.pct,
          especial: true,
          primeiraParcela: true,
        };
      }
    }
    if (
      ad &&
      ad.tipo === C.DESCONTO.ESPECIAL &&
      ad.pct > pctPix &&
      DiscountStrategy.appliesTo(ad, btn.plano)
    ) {
      const parsed = PriceFormatter.parseInstallments(btn.preco);
      if (parsed) {
        const total = parsed.n * parsed.val;
        const novoTotal = total * (1 - ad.pct / 100);
        const fmt =
          'R$' +
          novoTotal.toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });
        return { valor: fmt, pct: ad.pct, especial: true };
      }
    }
    return { valor: btn.pix, pct: pctPix, especial: false };
  }
  function calcDeducaoPE(precoStr, peValor) {
    const parsed = PriceFormatter.parseInstallments(precoStr);
    if (!parsed) return null;
    const novoVal = parsed.val - peValor / parsed.n;
    return { precoNovo: parsed.n + 'x de R$' + PriceFormatter.formatBRL(novoVal) };
  }
  function calcPixComPE(pixStr, peValor) {
    const base = PriceFormatter.parseBRL(pixStr.replace('R$', ''));
    const novo = base - peValor;
    return (
      'R$' + novo.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    );
  }
  /** Preço que a família vê no botão: PIX, 1ª parcela, desconto ou cartão cheio. */
  function precoEfetivo(btn, ad, forma) {
    if (forma === C.PAGAMENTO.PIX) {
      return btn.pix ? { preco: btn.pix, porAula: null, tipo: C.PAGAMENTO.PIX } : null;
    }
    if (DiscountStrategy.isPrimeiraParcela(ad, btn.plano) && btn.preco) {
      const pp = calcPrimeiraParcela(btn.preco, ad.pct, 0);
      if (pp)
        return {
          preco: pp.preco,
          porAula: btn.porAula,
          tipo: 'desconto',
          label: '1ª parcela -' + ad.pct + '%',
          pctTotal: pp.pctTotal,
          primeiraParcela: true,
        };
    }
    if (ad && btn.preco && DiscountStrategy.appliesTo(ad, btn.plano)) {
      const calc = calcDesconto(btn.preco, ad.pct);
      if (calc)
        return {
          preco: calc.preco,
          porAula: btn.porAula,
          tipo: 'desconto',
          label: calc.label,
        };
    }
    return { preco: btn.preco, porAula: btn.porAula, tipo: C.PAGAMENTO.CARTAO };
  }

  // ─── Snapshot de preços e textos do plano ───────────────────────────────────
  /**
   * Aplica o snapshot `precos` do link por cima da config. Pura: devolve uma
   * cópia e não altera a entrada. Snapshot ausente ou que não é objeto devolve
   * a config como veio.
   */
  function mesclarPrecos(planosConfig, precos) {
    const out = Object.assign({}, planosConfig);
    if (!precos || typeof precos !== 'object') return out;
    PLANOS_PARCELADOS.forEach(function (plano) {
      const snap = precos[plano];
      const cfg = out[plano];
      if (!snap || !cfg || !snap.frequencias) return;
      const copia = Object.assign({}, cfg);
      if (Array.isArray(cfg.frequencias)) {
        copia.frequencias = cfg.frequencias.map(function (f) {
          return Object.assign({}, f);
        });
      }
      if (snap.parcelas !== undefined) copia.parcelas = snap.parcelas;
      snap.frequencias.forEach(function (sf) {
        const f = (copia.frequencias || []).find(function (x) {
          return x.freq === sf.freq;
        });
        if (!f) return;
        if (sf.preco !== undefined) f.preco = sf.preco;
        if (sf.pix !== undefined) f.pix = sf.pix;
        if (sf.porAula !== undefined) f.porAula = sf.porAula;
      });
      out[plano] = copia;
    });
    if (precos.avulsa && out[C.PLANO.AVULSA] && precos.avulsa.preco !== undefined) {
      out[C.PLANO.AVULSA] = Object.assign({}, out[C.PLANO.AVULSA], {
        preco: precos.avulsa.preco,
      });
    }
    if (precos.primeiraExp && precos.primeiraExp.valor !== undefined) {
      out.primeiraExp = Object.assign({}, out.primeiraExp, { valor: precos.primeiraExp.valor });
    }
    // O % do PIX congelado no link (#650): o Total no PIX do snapshot foi calculado com ele.
    // Link sem o campo usa o da config.
    if (precos.pix && precos.pix.pct !== undefined) {
      out.pix = Object.assign({}, out.pix, { pct: precos.pix.pct });
    }
    return out;
  }

  function _fmtBRL(n) {
    return 'R$' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /**
   * Textos de uma frequência: os que a página guarda em `data-preco`, `data-pix`
   * e `data-porAula`, mais o `rotulo` do botão. `null` se o plano está
   * desativado (sem `frequencias`) ou a frequência não existe.
   */
  function textosDoPlano(planos, plano, freq) {
    const cfg = planos && planos[plano];
    if (!cfg || !cfg.frequencias) return null;
    const f = cfg.frequencias.find(function (x) {
      return x.freq === freq;
    });
    if (!f) return null;
    const porAula = _fmtBRL(f.porAula) + '/aula';
    return {
      preco: cfg.parcelas + 'x de R$' + f.preco,
      pix: _fmtBRL(f.pix),
      porAula,
      rotulo: cfg.parcelas + '\xd7 de R$' + f.preco,
    };
  }

  // ─── valorFinal ─────────────────────────────────────────────────────────────
  function _centavos(n) {
    return Math.round(n * 100) / 100;
  }

  /**
   * O valor que a família vê (e paga) para um plano, frequência e forma de
   * pagamento. Junta snapshot (`planos` já mesclado), desconto, PE paga e PIX.
   * Devolve `null` para entrada inválida (plano desativado, frequência ou forma
   * que não existe, preço ilegível): nunca um valor "parecido".
   *
   * `{ plano, freq, forma, texto, total, desconto }`: `texto` é o `preco` do
   * CTA; `total` é o que a família paga no total, em reais com 2 casas (PIX: o
   * à vista; cartão: soma das parcelas); `desconto` é o desconto ativo, se ele
   * se aplica ao plano, senão `null`.
   */
  function valorFinal({ planos, data, plano, freq, forma, agora }) {
    try {
      const d = data || {};
      if (forma !== C.PAGAMENTO.PIX && forma !== C.PAGAMENTO.CARTAO) return null;
      if (plano === C.PLANO.AVULSA) {
        if (!ofereceAvulsa(d)) return null;
        const av = planos && planos[C.PLANO.AVULSA];
        if (!av || !Number.isFinite(Number(av.preco))) return null;
        return {
          plano,
          freq: null,
          forma,
          texto: 'R$' + av.preco,
          total: _centavos(Number(av.preco)),
          desconto: null,
        };
      }
      if (!PLANOS_PARCELADOS.includes(plano)) return null;
      const t = textosDoPlano(planos, plano, freq);
      if (!t) return null;
      // Sem o % do PIX na config o plano parcelado não tem preço (falha fechado, issue #650).
      const pctPix = pctPixDe(planos);
      if (pctPix === null) return null;
      const btn = { plano, preco: t.preco, pix: t.pix, porAula: t.porAula };
      const ad = DiscountStrategy.resolve(d, agora);
      const pePaga = d[C.PRIMEIRA_EXP] && planos.primeiraExp;
      // Coage como o código antigo: o Config Editor pode gravar "47" em texto.
      const peValor = pePaga ? Number(planos.primeiraExp.valor) : 0;
      if (pePaga && !Number.isFinite(peValor)) return null;
      const ehPix = forma === C.PAGAMENTO.PIX;
      const pp = DiscountStrategy.isPrimeiraParcela(ad, plano)
        ? calcPrimeiraParcela(btn.preco, ad.pct, peValor)
        : null;
      let texto;
      let total;
      if (pp) {
        // 1ª parcela (#496): a PE já está na conta e o PIX é a soma das parcelas.
        texto = ehPix ? calcPixEfetivo(btn, ad, peValor, pctPix).valor : pp.preco;
        total = _centavos(pp.total);
      } else {
        if (ehPix) {
          texto = calcPixEfetivo(btn, ad, 0, pctPix).valor;
          if (pePaga) texto = calcPixComPE(texto, peValor);
          total = _centavos(PriceFormatter.parseBRL(texto.replace('R$', '')));
        } else {
          const ef = precoEfetivo(btn, ad, forma);
          texto = ef ? ef.preco : btn.preco;
          if (pePaga) {
            const pe = calcDeducaoPE(texto, peValor);
            if (pe) texto = pe.precoNovo;
          }
          const parc = PriceFormatter.parseInstallments(texto);
          if (!parc) return null;
          total = _centavos(parc.n * parc.val);
        }
      }
      if (!Number.isFinite(total)) return null;
      return {
        plano,
        freq,
        forma,
        texto,
        total,
        desconto: DiscountStrategy.appliesTo(ad, plano) ? ad : null,
        // % do desconto do PIX (o da config; o do especial quando maior), só para o rótulo da UI
        pctPix: calcPixEfetivo(btn, ad, peValor, pctPix).pct,
      };
    } catch (_e) {
      return null;
    }
  }

  /**
   * O link já venceu? Mesma regra da tela de "link expirado" da `planos.html`:
   * `exp` ausente nunca vence; `agora` igual a `exp` ainda vale. O instante vem
   * de quem chama (sem relógio aqui dentro).
   */
  /** O link oferece a aula avulsa? Só com `avulsa` verdadeiro (a `planos.html` mostra o card por esta regra). */
  function ofereceAvulsa(data) {
    return !!(data && data.avulsa);
  }

  function linkExpirado(data, agora) {
    return !!(data && data.exp && agora > data.exp);
  }

  /**
   * O % de desconto do PIX (issue #650): `planos.pix.pct` do `config/planos`, a ÚNICA fonte.
   * Inteiro de `PCT_IS_HOJE` (5) a 99; qualquer outra coisa (ausente, texto, fração, abaixo do
   * desconto do primeiro dia, 100) é `null`, e quem lê falha fechado. Nunca há um padrão no código.
   * O piso existe porque o `isHoje` só recalcula o cartão: com o PIX menor que ele, a página
   * tiraria a nota do PIX e mostraria um PIX mais caro que o cartão (revisão da #650).
   */
  function pctPixDe(planos) {
    const pct = planos && planos.pix ? planos.pix.pct : undefined;
    return Number.isInteger(pct) && pct >= PCT_IS_HOJE && pct <= 99 ? pct : null;
  }

  /**
   * Total à vista no PIX que a configuração deveria ter para um plano: `parcelas × parcela − pct%`
   * (issue #638; `pctPix` da config desde a #650). Só a aba ⚙️ Configuração usa, para AVISAR quem
   * edita: o PIX gravado na config continua sendo o que a família vê. Conta em centavos (19,90 × 3
   * não vira 56,71). `null` para entrada que não é número positivo (parcelas inteiras) ou `pctPix`
   * fora da regra do `pctPixDe`.
   */
  function pixEsperado(parcelas, parcela, pctPix) {
    const n = Number(parcelas);
    const p = Number(parcela);
    if (!Number.isInteger(n) || n <= 0 || !Number.isFinite(p) || p <= 0) return null;
    if (pctPixDe({ pix: { pct: pctPix } }) === null) return null;
    return Math.round((Math.round(p * 100) * n * (100 - pctPix)) / 100) / 100;
  }

  /**
   * Resumo dos valores que a família vai ver, por plano e frequência (issue #751). O cartão
   * "A família vai ver" do formulário da proposta usa: a conta é o `valorFinal`, nunca outra.
   * `planos` é a config (o snapshot `data.precos` vai por cima). Cada frequência leva o preço
   * cheio da config (`cheio.cartao`, `cheio.pix`) e o que a família vê (`cartao`, `pix`).
   * A avulsa entra só se o link a oferece. Sem `planos` = `null`.
   */
  function resumoDosPlanos({ planos, data, agora }) {
    if (!planos || typeof planos !== 'object') return null;
    const d = data || {};
    const mesclado = mesclarPrecos(planos, d.precos);
    const out = [];
    PLANOS_PARCELADOS.forEach(function (plano) {
      const cfg = mesclado[plano];
      if (!cfg || !Array.isArray(cfg.frequencias)) return;
      const frequencias = [];
      cfg.frequencias.forEach(function (f) {
        const t = textosDoPlano(mesclado, plano, f.freq);
        const base = { planos: mesclado, data: d, plano, freq: f.freq, agora };
        const cartao = valorFinal(Object.assign({ forma: C.PAGAMENTO.CARTAO }, base));
        const pix = valorFinal(Object.assign({ forma: C.PAGAMENTO.PIX }, base));
        if (!t || !cartao || !pix) return;
        // O cheio só sai quando o final é MENOR: no modo 1ª parcela o PIX
        // (soma das parcelas, sem os 5%) pode passar do PIX da config, e
        // riscar um valor menor pareceria desconto.
        const cheioCartao = _centavos(cfg.parcelas * Number(f.preco));
        const cheioPix = _centavos(Number(f.pix));
        frequencias.push({
          freq: f.freq,
          cheio: {
            cartao: cartao.total < cheioCartao ? t.preco : null,
            pix: pix.total < cheioPix ? t.pix : null,
          },
          cartao: cartao.texto,
          pix: pix.texto,
        });
      });
      if (frequencias.length) out.push({ plano, parcelas: cfg.parcelas, frequencias });
    });
    const av = valorFinal({
      planos: mesclado,
      data: d,
      plano: C.PLANO.AVULSA,
      freq: null,
      forma: C.PAGAMENTO.CARTAO,
      agora,
    });
    if (av) out.push({ plano: C.PLANO.AVULSA, texto: av.texto });
    return out;
  }

  /**
   * Valor TOTAL do contrato de tabela (issue #818, ROAS): parcelas × preço da frequência na config, em
   * centavos. É o preço cheio de tabela, sem desconto do link nem PIX: na janela do Fechou, é a sugestão
   * quando a família não tem proposta (issue #921). `null` para plano ou frequência que a config não tem.
   */
  function valorDaMatriculaCentavos(planos, plano, freq) {
    if (!planos || PLANOS_PARCELADOS.indexOf(plano) < 0) return null;
    const cfg = planos[plano];
    if (!cfg || !Array.isArray(cfg.frequencias)) return null;
    const n = Number(cfg.parcelas);
    if (!Number.isInteger(n) || n <= 0) return null;
    const f = cfg.frequencias.find(function (x) {
      return x && x.freq === freq;
    });
    const p = f ? Number(f.preco) : NaN;
    if (!Number.isFinite(p) || p <= 0) return null;
    return Math.round(p * 100) * n;
  }

  /** Os planos e frequências que a config vende, na ordem da página (issue #818: escolha do Fechou). */
  function opcoesDeMatricula(planos) {
    const out = [];
    PLANOS_PARCELADOS.forEach(function (plano) {
      const cfg = planos && planos[plano];
      if (!cfg || !Array.isArray(cfg.frequencias)) return;
      cfg.frequencias.forEach(function (f) {
        if (f && valorDaMatriculaCentavos(planos, plano, f.freq) !== null)
          out.push({ plano: plano, freq: f.freq });
      });
    });
    return out;
  }

  return {
    linkExpirado,
    pixEsperado,
    pctPixDe,
    PCT_IS_HOJE,
    ofereceAvulsa,
    PriceFormatter,
    DiscountStrategy,
    calcDescontoAula,
    calcDesconto,
    calcPrimeiraParcela,
    calcPixEfetivo,
    calcDeducaoPE,
    calcPixComPE,
    precoEfetivo,
    mesclarPrecos,
    textosDoPlano,
    valorFinal,
    resumoDosPlanos,
    valorDaMatriculaCentavos,
    opcoesDeMatricula,
  };
});
