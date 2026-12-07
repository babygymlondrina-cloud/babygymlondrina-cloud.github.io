// ─── Baby Gym Londrina — Configuração do app ──────────────────────────────────
// Só parâmetros técnicos (APIs, IDs, kill switch). Configuração de negócio mora no config/ (#563).
// Nunca commite sem rodar: npm run lint && npm test

// ── Bootstrap — obrigatório antes de conectar ao Firebase ─────────────────────
// SÓ configuração técnica. A identidade da unidade que a família vê (nome, cidade, whatsapp,
// address, instagram, recebedor) vem APENAS do doc config/dadosUnidade do Firestore, aplicada em
// BGL_CONFIG por aplicarDadosUnidade (shared.js). Sem padrão aqui, de propósito (issue #563,
// épico #428): doc ausente ou incompleto faz a página falhar fechado (ConfigNegocio), nunca mostrar
// um dado velho. As turmas vêm de config/turmas.
const BGL_CONFIG = {
  // Ambiente: 'prod' em produção, 'hml' injetado pelo CI no deploy de homologação
  env: 'prod',
  deployVersion: '793a9cd', // substituído pelo CI: hash curto do commit
  deployAt: '2026-12-03T12:52:18Z', // substituído pelo CI: ISO timestamp do deploy

  // Google Analytics 4
  gaId: 'G-QPB21Y8RKP',

  // Meta Pixel (index.html). Mantenha em sincronia com o ID no <noscript>
  // do index.html, que não consegue ler esta variável.
  pixelId: '2266639127113248',

  // Kill switch de versão
  linkVersion: 3, // versão embutida em cada link novo
  linkMinVersion: 3, // incrementar aqui invalida links mais antigos

  // Google Sign-In (proposta.html)
  googleClientId: '349452027389-0n5v6sr986h5rjm36pu4v8kmhqdak2fj.apps.googleusercontent.com',
  allowedEmails: ['michelmenega@gmail.com', 'babygymlondrina@gmail.com', 'recepcaobglondrina@gmail.com'],

  // RemoteConfig — comportamento quando Firestore não responde
  // 'required': trava na tela de erro (produção — evita exibir preços/horários desatualizados)
  // 'optional': fallback silencioso para os .js locais (desenvolvimento/testes)
  remoteConfigMode: 'required',

  // Firebase
  firebaseConfig: {
    apiKey: 'AIzaSyALIChAmNFTu_xRmLjIDSh07ojJE18NlhM',
    authDomain: 'baby-gym-londrina-b1ad9.firebaseapp.com',
    projectId: 'baby-gym-londrina-b1ad9',
    storageBucket: 'baby-gym-londrina-b1ad9.firebasestorage.app',
    messagingSenderId: '975011039458',
    appId: '1:975011039458:web:561996934bd610bef0f6bb',
  },

};
