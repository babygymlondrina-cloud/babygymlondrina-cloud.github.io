// Teste do push no celular da sala (#894). O escopo é só esta pasta: não toca o CRM nem a proposta.
importScripts('registro.js');

// `includeUncontrolled`: na primeira visita a página abre antes de o service worker existir.
const paginasAbertas = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });

self.addEventListener('push', (evento) => {
  const recebidoEm = Date.now();
  const { titulo, texto, enviadoEm } = evento.data.json();
  const avisar = async () => {
    // O aviso na tela vem primeiro: falha do registro não pode calá-lo.
    await self.registration.showNotification(titulo, {
      body: texto,
      icon: '../favicon/icon-192.png',
      requireInteraction: true,
      vibrate: [300, 150, 300],
    });
    await RegistroDeAvisos.guardar({ texto, enviadoEm, recebidoEm });
    const paginas = await paginasAbertas();
    paginas.forEach((p) => p.postMessage('aviso'));
  };
  evento.waitUntil(avisar());
});

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  const abrir = async () => {
    const pagina = (await paginasAbertas()).find((p) => p.url.startsWith(self.registration.scope));
    return pagina ? pagina.focus() : self.clients.openWindow('./');
  };
  evento.waitUntil(abrir());
});
