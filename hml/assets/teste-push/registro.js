// Teste do push no celular da sala (#894). Guarda no aparelho a hora em que cada aviso chegou.
// Usado pela página e pelo service worker, por isso IndexedDB e não localStorage.
const RegistroDeAvisos = {
  _abrir() {
    return new Promise((ok, erro) => {
      const pedido = indexedDB.open('teste-push', 1);
      pedido.onupgradeneeded = () =>
        pedido.result.createObjectStore('avisos', { autoIncrement: true });
      pedido.onsuccess = () => ok(pedido.result);
      pedido.onerror = () => erro(pedido.error);
    });
  },

  async _executar(modo, acao) {
    const banco = await this._abrir();
    try {
      return await new Promise((ok, erro) => {
        const transacao = banco.transaction('avisos', modo);
        const pedido = acao(transacao.objectStore('avisos'));
        transacao.oncomplete = () => ok(pedido.result);
        transacao.onerror = () => erro(transacao.error);
      });
    } finally {
      banco.close();
    }
  },

  guardar(aviso) {
    return this._executar('readwrite', (avisos) => avisos.add(aviso));
  },

  listar() {
    return this._executar('readonly', (avisos) => avisos.getAll());
  },
};
