// ─── Baby Gym Londrina — Constantes globais ───────────────────────────────────
// Centraliza strings usadas como discriminadores de tipo em todo o app.
// Importe via <script src="constants.js"> em planos.html, proposta.html e
// crm.html.
//
// Nunca commite sem rodar: npm run lint && npm test

const BGL_CONST = {
  APP_VERSION: '3.106',
  APP_DATE: '2026-12-23',
  /**
   * Botão "aceitar e pagar" da `planos.html` (issues #541 e #542, épico #539). Flag de UI, separada da
   * flag do servidor (`BGL_ACEITE_ONLINE`): rollback de 1 minuto. Valores: `false` = ninguém vê ·
   * `'hml'` = só a página servida em `/hml/` (nasce assim) · `true` = todos. Também exige o aceite
   * disponível na API, os termos e os textos `aceite*` do `config/messages`.
   */
  FLAG_ACEITE_ONLINE: true,
  /**
   * Códigos do aceite online que a `planos.html` compara (issues #541 e #542). Espelham o servidor
   * (`functions/pix-plano.js` e `functions/aceite.js`); `tests/planos-aceite.spec.js` compara.
   */
  ACEITE: {
    STATUS: {
      PIX_GERADO: 'pix_gerado',
      PAGO: 'pago',
      EXPIRADO: 'expirado',
      CANCELADO: 'cancelado',
      // Modo chave PIX (#593): a chave foi entregue; ninguém confere o pagamento por aqui.
      CHAVE_ENVIADA: 'chave_enviada',
    },
    // `modo` do pagamento do plano na resposta pública: ausente = provedor (como sempre foi).
    MODO: { CHAVE_PIX: 'chave_pix' },
    RECUSA: { TERMOS_MUDARAM: 'termos_mudaram', JA_PAGO: 'ja_pago' },
    MOTIVO_PIX: { DESLIGADO: 'desligado' },
    // Por que a proposta encerrou (`encerrada` do `GET /publico/propostas/{id}`, issue #668).
    ENCERRADA: { PAGA: 'paga' },
  },
  PLANO: {
    ANUAL: 'anual',
    SEMESTRAL: 'semestral',
    TRIMESTRAL: 'trimestral',
    AVULSA: 'avulsa',
  },
  PAGAMENTO: {
    CARTAO: 'cartao',
    PIX: 'pix',
  },
  DESCONTO: {
    HOJE: 'hoje',
    ESPECIAL: 'especial',
  },
  /**
   * Como o % do desconto especial incide (issue #496). `TODAS` é o padrão e o
   * de todo link antigo (campo `modo` ausente); `PRIMEIRA_PARCELA` aplica o %
   * só na 1ª parcela e deixa as demais cheias.
   */
  MODO_DESCONTO: {
    TODAS: 'todas',
    PRIMEIRA_PARCELA: 'primeira_parcela',
  },
  /**
   * Modos da aba de propostas do CRM (`?modo=`). `HISTORICO` é o "📋 Minhas propostas" da aba
   * 📋 Minhas propostas: só o histórico. Sem `modo`, o formulário. O Config Editor saiu daqui (#568): é a
   * aba ⚙️ Configuração, nativa.
   */
  PROPOSTA_MODO: {
    HISTORICO: 'historico',
  },
  TIPO: {
    RENOVACAO: 'renovacao',
    PRIMEIRA_VEZ: 'primeira_vez',
  },
  EXTRA: {
    AVENTAL: 'avental',
    CAMISETA: 'camiseta',
    MEIA: 'meia',
  },
  PRIMEIRA_EXP: 'pePaga',

  /**
   * Timezone de TODA data/hora derivada de "agora". Espelha `TZ` do
   * `functions/crm-const.js` — o Painel do Dia do `crm.html` decide as faixas
   * do relógio por ela, e a API decide "hoje" pela mesma.
   */
  TZ: 'America/Sao_Paulo',

  /**
   * Turmas reconhecidas no `&turma=` do link de proposta. Mesma lista de
   * `functions/crm-const.js:TURMAS` e do `IFS` da fórmula
   * `sheets/proposta-autofill.gs`, que o botão "Gerar proposta" aposenta:
   * turma fora daqui sai do link sem o parâmetro, e o formulário nativo fica com
   * "Sem turma" — mesmo efeito do `REGEXMATCH` que também não casava.
   */
  TURMAS: ['pitocos', 'sapecas', 'exploradores', 'artistas', 'atletas'],

  /** Tela da equipe (`crm.html`, Fase 3 — `docs/CRM_FASE3_PLANO.md` §3.4). */
  CRM: {
    /** Abas da tela. `PAINEL` é a default — o Painel do Dia (decisão D8). */
    ABA: {
      PAINEL: 'painel',
      SEMANA: 'semana',
      MES: 'mes',
      QUADRO: 'quadro',
      RESUMO: 'resumo',
      MARKETING: 'marketing',
      FRIOS: 'frios',
      BUSCA: 'busca',
      PROPOSTA: 'proposta',
      CONFIG: 'configuracao',
      AJUDA: 'ajuda',
    },
    /** Visões da aba Ajuda (`crm-ajuda.js`): o manual e o histórico de versões. */
    AJUDA_VISAO: {
      MANUAL: 'manual',
      NOVIDADES: 'novidades',
    },
    /**
     * Vocabulário do `GET /leads/{id}/auditoria` (issue #392) — espelha
     * `EVENTOS_AUDITORIA` e `ORIGENS_AUDITORIA` de `functions/` (um teste compara
     * as duas listas). Evento ou origem fora daqui aparece com o nome cru.
     */
    EVENTO_AUDITORIA: {
      LEAD_CRIADO: 'lead_criado',
      AGENDAMENTO_CRIADO: 'agendamento_criado',
      AGENDAMENTO_STATUS: 'agendamento_status',
      COMPARECEU: 'compareceu',
      COMPARECEU_DESFEITO: 'compareceu_desfeito',
      FECHOU: 'fechou',
      FECHOU_DESFEITO: 'fechou_desfeito',
      CONFIRMACAO_STATUS: 'confirmacao_status',
      PAGAMENTO_PE_STATUS: 'pagamento_pe_status',
      PAGAMENTO_PE_VALOR: 'pagamento_pe_valor',
      PAGAMENTO_PE_MIGRADO: 'pagamento_pe_migrado',
      PESQUISA_ENVIADA: 'pesquisa_enviada',
      OBSERVACAO_POS_PE: 'observacao_pos_pe',
      DADO_CORRIGIDO: 'dado_corrigido',
      FAMILIAS_UNIDAS: 'familias_unidas',
      TELEFONE_INFORMADO: 'telefone_informado',
      TELEFONE_CORRIGIDO: 'telefone_corrigido',
      OUTRA_FAMILIA_MARCADA: 'outra_familia_marcada',
      OUTRA_FAMILIA_DESMARCADA: 'outra_familia_desmarcada',
      BEBE_MOVIDO_SAIDA: 'bebe_movido_saida',
      BEBE_MOVIDO_ENTRADA: 'bebe_movido_entrada',
      TRAVAR_RECUPERACAO: 'travar_recuperacao',
      DESTRAVAR_RECUPERACAO: 'destravar_recuperacao',
    },
    ORIGEM_AUDITORIA: {
      CRM: 'crm',
      PLANILHA: 'planilha',
      MAKE: 'make',
      MAKE_ALICE: 'make_alice',
      MAKE_CRM: 'make_crm',
      INTEGRACAO: 'integracao',
      BACKFILL: 'backfill',
      API: 'api',
      PAGAMENTO_ONLINE: 'pagamento_online',
      DESCONHECIDA: 'desconhecida',
    },
    /**
     * Faixas do Painel do Dia, decididas pelo relógio LOCAL a cada minuto —
     * sem chamar a API (D8, item b).
     */
    FAIXA: {
      PASSOU: 'passou',
      AGORA: 'agora',
      VEM: 'vem',
    },
    /** Valores de `?view=` que a tela consome (`docs/CRM_FASE3_API.md`). */
    VIEW: {
      AGENDA: 'agenda',
      FRIOS: 'frios',
      BUSCA: 'busca',
      FUNIL: 'funil',
      QUADRO: 'quadro',
    },
    /**
     * Lanes do quadro (issue #255) — espelha `LANES_QUADRO` de `functions/crm-const.js`, na ordem da
     * tela (da esquerda para a direita). Um teste compara as duas listas.
     */
    LANE: {
      CONTATO: 'contato',
      AGENDADO: 'agendado',
      COMPARECEU: 'compareceu',
      FECHADO: 'fechado',
    },
    /** Envelhecimento do card do quadro — espelha `ENVELHECIMENTO_QUADRO` de `functions/crm-const.js`. */
    ENVELHECIMENTO: {
      FRESCO: 'fresco',
      ENVELHECIDO: 'envelhecido',
      VENCIDO: 'vencido',
    },
    /**
     * Mínimo de caracteres de `?q=` antes de disparar a busca (issue #227) —
     * espelha `MIN_CARACTERES_BUSCA` de `functions/crm-const.js`. Evita chamada
     * à API a cada tecla e a mensagem de erro de digitação insuficiente vem do
     * cliente, não de um 400 da API.
     */
    MIN_CARACTERES_BUSCA: 2,
    /** `agendamento.confirmacao.status` cru que a tela sabe rotular. */
    CONFIRMACAO: {
      CONFIRMADO: 'confirmado',
      PENDENTE: 'pendente',
      A_CONFIRMAR: 'a confirmar',
      AGUARDANDO_PAGAMENTO: 'aguardando_pagamento',
    },
    /** `agendamento.pagamentoPE.status` cru que a tela sabe rotular. */
    PAGAMENTO_PE: {
      PAGO: 'pago',
      PIX_GERADO: 'pix_gerado',
      // Os três que a tela escreve ao CRIAR um agendamento (#271) — espelham
      // `STATUS_PE_*` de `functions/crm-const.js`.
      AGUARDANDO_GERAR_PIX: 'aguardando_gerar_pix',
      PIX_ENVIADO_MANUAL: 'pix_enviado_manual',
      NAO_PAGO: 'nao_pago',
      // O dinheiro mudou de agendamento (reagendou): fica no antigo como histórico — espelha `STATUS_PE_PAGO_REAGENDADO`.
      PAGO_REAGENDADO: 'pago_reagendado',
    },
    /** Status de agendamento que não conta como "ativo" (a linha foi encerrada). */
    AGENDAMENTO_ENCERRADO: ['cancelado', 'reagendado'],
    /**
     * As três cobranças da PE ao agendar (#271) — espelha `COBRANCA_PE` de
     * `functions/crm-const.js` (um teste compara). SEM padrão na tela: só
     * `GERAR_PIX` faz o Make cobrar e mandar mensagens à mãe.
     */
    COBRANCA_PE: {
      GERAR_PIX: 'gerar_pix',
      PIX_ENVIADO: 'pix_enviado',
      NAO_PAGA: 'nao_paga',
      CHAVE_PIX: 'chave_pix',
    },
    /**
     * Faixas de idade (em MESES, `de` inclusive e `ate` exclusivo) que SUGEREM a turma
     * ao agendar (#271): Pitocos 2–6m, Sapecas 6–12m, Exploradores 12–18m, Artistas
     * 18m–2a, Atletas 2–4a. Sugestão, nunca imposição: a turma real depende de horário
     * disponível, e quem sabe isso é a equipe. Fora de qualquer faixa não sugere nada.
     */
    FAIXAS_TURMA: [
      { turma: 'pitocos', de: 2, ate: 6 },
      { turma: 'sapecas', de: 6, ate: 12 },
      { turma: 'exploradores', de: 12, ate: 18 },
      { turma: 'artistas', de: 18, ate: 24 },
      { turma: 'atletas', de: 24, ate: 48 },
    ],
    /**
     * `motivo` de `?view=frios` — espelha `MOTIVOS_FRIOS` do
     * `functions/crm-const.js` (`docs/CRM_FASE2_API.md`).
     */
    MOTIVO_FRIO: {
      FALTA_AGENDAMENTO: 'falta_agendamento',
      FALTOU: 'faltou',
      NAO_FECHOU: 'nao_fechou',
    },
    /**
     * Eventos que os botões de escrita da tela disparam via `PATCH
     * /leads/{id}` — os mesmos nomes de `functions/leads-logic.js:EVENT_HANDLERS`
     * e de `functions/sheets-write.js:EVENTOS` (Fase 3, T6). "Reagendar" fica
     * fora de propósito (D5 do `docs/CRM_FASE3_PLANO.md`): é o único botão que
     * CRIARIA agendamento, e não faz parte desta lista.
     */
    EVENTO: {
      COMPARECEU: 'compareceu',
      FECHOU: 'fechou',
      CANCELADO: 'cancelado',
      TRAVAR_RECUPERACAO: 'travar_recuperacao',
      DESTRAVAR_RECUPERACAO: 'destravar_recuperacao',
      /** Anotação pós-PE (issue #308) — `dados: { campo, texto }` + `agendamentoId`. */
      OBSERVACAO_POS_PE: 'observacao_pos_pe',
      /** PE marcada como paga à mão (issue #397) — `dados: { valor, observacao }`. */
      PE_PAGA: 'pe_paga',
      /** Desfazer Presença e Fechou marcados por engano (issue #398) — exigem `agendamentoId`. */
      COMPARECEU_DESFEITO: 'compareceu_desfeito',
      FECHOU_DESFEITO: 'fechou_desfeito',
      /** Selo "bebê de outra família" no agendamento (issue #491) — exigem `agendamentoId`. */
      OUTRA_FAMILIA: 'outra_familia',
      OUTRA_FAMILIA_DESFEITO: 'outra_familia_desfeito',
    },
    /**
     * Observação obrigatória ao marcar a PE como paga (issue #397): o motivo de
     * estar registrando à mão. O servidor é quem recusa texto vazio/curto — a
     * tela só repete a regra para não deixar clicar. Mesmos números de
     * `OBSERVACAO_PE` em `functions/crm-const.js`; um teste compara as duas.
     */
    OBSERVACAO_PE: { MIN: 10, MAX: 500 },
    /**
     * Anotações pós-PE (issue #308), na ordem da planilha — `campo` espelha
     * `CAMPOS_POS_PE` de `functions/crm-const.js` (colunas Y, Z e AA de
     * `DadosAgendamento`); um teste compara as duas listas.
     */
    POS_PE: [
      { campo: 'analise', rotulo: 'Análise pós-PE' },
      { campo: 'contato1', rotulo: '1º contato pós-PE' },
      { campo: 'contato2', rotulo: '2º contato pós-PE' },
    ],
    /**
     * Rollback de 1 minuto da Fase 3B (T6): desligar aqui tira todos os botões
     * de escrita na hora, sem precisar de deploy da API — a tela volta a ser
     * byte a byte a somente-leitura da T4. Nasceu DESLIGADA (T6, PR #229) até
     * o write-back na planilha (T5) ser validado ao vivo pela `apiHml`
     * (`docs/COMANDOS.md`, passos 1–4 da "Primeira ativação"); **ligada desde
     * 2026-09-16** para a semana paralela em HML (`docs/CRM_FASE3_ADOCAO.md`).
     * A API tem a própria flag (`BGL_SHEETS_WRITEBACK`, no servidor) — as duas
     * precisam estar ligadas para o clique chegar até a planilha; só esta aqui
     * controla se o botão aparece.
     */
    FLAG_ACOES_ESCRITA: true,
    /**
     * Botão "➕ Agendar" (criar agendamento pela tela, issue #271). O botão só
     * aparece com ela E com `FLAG_ACOES_ESCRITA` ligadas, e a API tem a sua
     * (`BGL_REAGENDAR_LINHA`, servidor) — sem as duas a criação não chega à planilha.
     * Valores: `false` (nasceu assim) = ninguém vê · `'hml'` = só a tela servida em
     * `/hml/` (validação ao vivo da linha nova) · **`true` = todos, inclusive produção**
     * (liberado na 3.26, issue #449). Rollback do botão: voltar para `false` (tira só
     * o botão; a criação no servidor segue em `BGL_REAGENDAR_LINHA`, `docs/COMANDOS.md`).
     */
    FLAG_REAGENDAR: true,
    /**
     * Botão "📅 Reagendar" em cada item da agenda (issue #451). Flag PRÓPRIA, separada da do ➕ Agendar:
     * reagendar encerra uma linha e pode cancelar um PIX, e o rollback tem de ser independente.
     * Mesmos valores: `false` = ninguém vê · `'hml'` = só a tela servida em `/hml/` · `true` = todos.
     * Também exige `FLAG_ACOES_ESCRITA` e `BGL_REAGENDAR_LINHA` no servidor.
     * Liberado para todos na 3.35 (issue #473). Rollback do botão: voltar para `false` (ou `'hml'`).
     */
    FLAG_REAGENDAR_TELA: true,
    /**
     * Botão "🔗 Unir a outra família" no detalhe do lead (issue #512, etapa B da #490). Flag PRÓPRIA: unir
     * apaga um lead e reescreve linhas da planilha mestre, e o rollback tem de ser independente.
     * Valores: `false` = ninguém vê · `'hml'` = só a tela servida em `/hml/` (nasce assim) · `true` = todos.
     * Também exige `FLAG_ACOES_ESCRITA`, `BGL_UNIR_FAMILIAS` no servidor e a permissão do login
     * (`GET /permissoes` → `unir`, doc `config_servidor/crm`, `docs/COMANDOS.md`).
     */
    FLAG_UNIR_FAMILIAS: true,
    /**
     * ➕ Agendar da família só com `chatID` (issue #634): o formulário pede o telefone primeiro, e o servidor move
     * o cadastro para ele (ou une à família que já tem o número). Flag PRÓPRIA: mover muda a chave do lead e
     * reescreve a coluna C da planilha mestre. Valores: `false` · `'hml'` (nasce assim) · `true`. Também exige
     * as flags do ➕ Agendar e `BGL_INFORMAR_TELEFONE` no servidor (`docs/COMANDOS.md`).
     */
    FLAG_INFORMAR_TELEFONE: true,
    /**
     * 📞 Corrigir telefone do detalhe (issue #663): o cadastro passa para o telefone certo (ou se une à família que
     * já o tem). Mesma natureza da `FLAG_INFORMAR_TELEFONE`: muda a chave do lead e reescreve a coluna C. Valores:
     * `false` · `'hml'` (nasce assim) · `true`. Também exige `FLAG_ACOES_ESCRITA` e `BGL_CORRIGIR_TELEFONE` no
     * servidor (`docs/COMANDOS.md`).
     */
    FLAG_CORRIGIR_TELEFONE: true,
    /**
     * 🏷️ Selo "De outra família" no agendamento (issue #491): marca à mão o bebê que a mãe agendou para uma amiga,
     * para a comissão não o contar. Valores: `false` · `'hml'` (nasce assim) · `true`. Também exige
     * `FLAG_ACOES_ESCRITA`, `BGL_SELO_OUTRA_FAMILIA` no servidor e a permissão do login (`GET /permissoes` →
     * `outraFamilia`, lista `outraFamilia.emails` do `config_servidor/crm`, `docs/COMANDOS.md`).
     */
    FLAG_SELO_OUTRA_FAMILIA: 'hml',
    /**
     * 👪 Mover para outra família (issue #491): o bebê e os agendamentos dele passam para outro cadastro, com a
     * maquinaria do Unir. Flag PRÓPRIA (muda o dono do bebê e reescreve a planilha mestre). Valores: `false` ·
     * `'hml'` (nasce assim) · `true`. Também exige `FLAG_ACOES_ESCRITA`, `BGL_MOVER_BEBE` no servidor e a
     * permissão do login (`GET /permissoes` → `moverBebe`).
     */
    FLAG_MOVER_BEBE: 'hml',
    /**
     * Aba 📣 Marketing (issue #550, épico #544): a fila de posts do Instagram. Valores: `false` · `'hml'` (nasce
     * assim) · `true`. Também exige `BGL_MARKETING_API` no servidor e a permissão do login
     * (`GET /permissoes` → `marketing`, lista `marketing.emails` do `config_servidor/crm`, `docs/COMANDOS.md`).
     * `true` desde 2026-12-21 (#748), com `BGL_MARKETING_API=1`.
     */
    FLAG_MARKETING: true,
    /**
     * Status de um post da fila — espelha `STATUS` de `functions/marketing-fila.js` (um teste compara). A tela só
     * PEDE a mudança: quem decide se ela vale é o servidor.
     */
    POST_STATUS: {
      PENDENTE: 'PENDENTE',
      AJUSTAR: 'AJUSTAR',
      APROVADO: 'APROVADO',
      BLOQUEADO: 'BLOQUEADO',
      PUBLICANDO: 'PUBLICANDO',
      PUBLICADO: 'PUBLICADO',
      ERRO: 'ERRO',
      ATRASADO: 'ATRASADO',
      DESCARTADO: 'DESCARTADO',
    },
    /** Blocos da aba 📣 Marketing — espelha `BLOCO` de `functions/marketing-fila.js` (um teste compara). */
    POST_BLOCO: {
      ACAO: 'acao',
      APROVAR: 'aprovar',
      VAI_SAIR: 'vai_sair',
    },
  },
};
