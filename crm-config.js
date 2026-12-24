// ─── Baby Gym Londrina — Configuração da tela do CRM ──────────────────────────
// Carregado pelo crm.html (tela da equipe), pelo proposta.html e pelo planos.html.
// Deliberadamente separado do config.js, que outras CINCO páginas carregam —
// planos.html, proposta.html, index.html, ads.html e privacidade.html. A URL da
// API não tem por que ser servida em index, ads e privacidade. O planos.html
// (página pública do cliente) a carrega desde a issue #534: ele fala com a API
// só pelas rotas públicas `/publico/*` (GET, sem login), nunca pelas da equipe.
//
// Nunca commite sem rodar: npm run lint && npm test

const BGL_CRM_CONFIG = {
  // API de leads do CRM — uma URL por ambiente. São duas Cloud Functions,
  // `api` (coleção `leads`) e `apiHml` (`leads_hml`), e quem escolhe é a
  // página, via shared.js:apiBaseUrl() — docs/CRM_FASE3_PLANO.md, D6.
  // `hml` preenchida em 2026-08-25 (M-4), com a URL impressa pelo primeiro
  // `firebase deploy --only functions` da `apiHml` (ver docs/COMANDOS.md e
  // docs/CRM_FASE3_API.md, "Ambientes").
  apiUrl: {
    prod: 'https://api-mhw2usejhq-rj.a.run.app',
    hml: 'https://southamerica-east1-baby-gym-londrina-b1ad9.cloudfunctions.net/apiHml',
  },
};
