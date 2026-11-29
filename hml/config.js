// ─── Baby Gym Londrina — Configuração do app ──────────────────────────────────
// Edite aqui para alterar números de contato, APIs e parâmetros técnicos.
// Nunca commite sem rodar: npm run lint && npm test

// ── Bootstrap — obrigatório antes de conectar ao Firebase ─────────────────────
// Identidade da unidade que a família vê (nome, cidade, whatsapp, address, instagram,
// recebedor) vem do doc config/dadosUnidade do Firestore e é aplicada em BGL_CONFIG pelo loader
// (applyRemoteConfig / proposta init, via aplicarDadosUnidade do shared.js). Os valores abaixo
// são o PADRÃO: valem quando o doc não existe ou vem sem o campo. As turmas vêm de config/turmas.
// Mantenha este padrão igual ao de seed-firestore.js e ao RECEBEDOR_PADRAO de
// functions/gerar-pix.js (tests/unidade-config.spec.js compara os três).
const BGL_CONFIG = {
  // ── Unidade (visível à família) — padrão; config/dadosUnidade manda ──
  nome: 'Baby Gym Londrina',
  cidade: 'Londrina',
  whatsapp: '554396517182', // só dígitos, com DDI (usado em https://wa.me/<whatsapp>)
  address: 'Rua Shangai, 42 – Jardim Cláudia',
  instagram: '@meubabygymlondrina',
  recebedor: 'MIRANDA E YAMADA LTDA', // quem recebe o PIX (aparece na mensagem do PIX)

  // Ambiente: 'prod' em produção, 'hml' injetado pelo CI no deploy de homologação
  env: 'hml',
  deployVersion: '4277b63', // substituído pelo CI: hash curto do commit
  deployAt: '2026-11-29T17:15:42Z', // substituído pelo CI: ISO timestamp do deploy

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
