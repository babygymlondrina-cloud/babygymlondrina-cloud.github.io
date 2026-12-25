// ─── Baby Gym Londrina — Configuração da tela do CRM ──────────────────────────
// Carregado pelo crm.html (tela da equipe) e pelas páginas públicas: planos.html
// (issue #534), index.html, ads.html e privacidade.html (issue #797). As públicas
// falam com a API só pelas rotas `/publico/*` (GET, sem login), nunca pelas da equipe.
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
