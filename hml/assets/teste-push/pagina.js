// Teste do push no celular da sala (#894). Sem login, sem API e sem dado de família.
(() => {
  // Chave PÚBLICA, só deste teste. A privada fica fora do repositório.
  const CHAVE_PUBLICA =
    'BN7w5HE-HzOxY7b0VK3kb22uL8Q3lSvQGRq7bjFTpDfdNM4ITGJ5Qam7_PQYdmk75CO7kuzvHx8oXws2-7CaGuk';

  const el = (id) => document.getElementById(id);
  const dizer = (texto) => (el('estado').textContent = texto);

  function mostrarCodigo(inscricao) {
    el('codigo').value = JSON.stringify(inscricao);
    el('inscrito').hidden = false;
    el('ligar').hidden = true;
    dizer('Avisos ligados neste aparelho.');
  }

  /** Repetir é seguro: o clique tenta de novo se a abertura da página falhou. */
  async function preparar() {
    await navigator.serviceWorker.register('sw.js');
    return navigator.serviceWorker.ready;
  }

  async function ligar() {
    el('ligar').disabled = true;
    try {
      const permissao = await Notification.requestPermission();
      // Fechou o pedido sem responder: o navegador ainda pode perguntar de novo.
      if (permissao === 'default') {
        dizer('Toque de novo em "Ligar os avisos" e escolha Permitir.');
        return;
      }
      if (permissao !== 'granted') {
        dizer(
          'A permissão foi negada. No Chrome, toque no cadeado ao lado do endereço, ' +
            'depois em Permissões, e libere as notificações.',
        );
        return;
      }
      const registro = await preparar();
      mostrarCodigo(
        await registro.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: CHAVE_PUBLICA,
        }),
      );
    } catch (e) {
      dizer(`Não consegui ligar os avisos: ${e.message}`);
    } finally {
      el('ligar').disabled = false;
    }
  }

  async function enviarCodigo() {
    const texto = el('codigo').value;
    try {
      if (navigator.share) {
        await navigator.share({ text: texto });
      } else {
        await navigator.clipboard.writeText(texto);
        dizer('Código copiado.');
      }
    } catch (e) {
      // Fechar a janela de compartilhar não é erro.
      if (e.name === 'AbortError') return;
      el('codigo').select();
      dizer('Não consegui copiar. Segure o dedo no código e copie.');
    }
  }

  function atraso(aviso) {
    const segundos = Math.round((aviso.recebidoEm - aviso.enviadoEm) / 1000);
    if (segundos < 0) return 'relógio do celular atrasado em relação ao envio';
    return segundos < 120 ? `${segundos} s` : `${Math.round(segundos / 60)} min`;
  }

  async function listar() {
    const hora = (ms) => new Date(ms).toLocaleString('pt-BR');
    const avisos = (await RegistroDeAvisos.listar()).reverse();
    el('nenhum').hidden = avisos.length > 0;
    el('recebidos').replaceChildren(
      ...avisos.map((a) => {
        const item = document.createElement('li');
        item.textContent = `${a.texto}: chegou em ${hora(a.recebidoEm)} (atraso: ${atraso(a)})`;
        return item;
      }),
    );
  }

  async function iniciar() {
    listar();
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      el('ligar').disabled = true;
      dizer('Este navegador não recebe avisos. Abra no Chrome atualizado.');
      return;
    }
    el('ligar').addEventListener('click', ligar);
    el('enviar').addEventListener('click', enviarCodigo);
    navigator.serviceWorker.addEventListener('message', listar);
    document.addEventListener('visibilitychange', () => !document.hidden && listar());
    try {
      const registro = await preparar();
      const inscricao = await registro.pushManager.getSubscription();
      if (inscricao) mostrarCodigo(inscricao);
    } catch (e) {
      dizer(`Não consegui preparar a página: ${e.message}`);
    }
  }

  iniciar();
})();
