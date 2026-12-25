// Config Editor nativo da aba ⚙️ Configuração do crm.html (issue #568, épico #533).
//
// Formulário com campos, sem JSON. Lê e grava pela API (`GET/POST /config/{nome}` e
// `GET /config/{nome}/historico`), nunca pelo Firestore: a validação é do SERVIDOR
// (`functions/config-validar.js`). A tela só mostra, debaixo do campo certo, os erros que o
// servidor devolve (`erros: [{campo, mensagem}]`, `campo` = caminho com pontos dentro do doc).
//
// SEÇÃO NOVA (#564 a #567): acrescente UMA entrada em `SECOES` abaixo, com a lista de campos.
// O renderizador não muda. PADRÃO DA ABA (issue #824; `tests/crm-config-editor.spec.js` reprova o que sair dele):
//  - campo do 1º nível é sempre cartão: grupo, lista ou mapa. Grupo com `caminho: ''` junta campos da raiz do doc;
//  - todo cartão tem `rotulo` e `ajuda`; rótulo até 45 caracteres e sem `[variável]` (a regra vai na `ajuda`);
//  - mapa com `item` (campos por item) leva `rotuloItem` e, se a chave é um código, `rotuloDaChave(chave, valor, turmas)`;
//  - variável de um texto vai em `variaveis: ['[x]', …]` (botões "Inserir:"), nunca no rótulo. Atenção: no mapa
//    automático das Mensagens, `variaveis: true` é outra coisa (os botões saem das variáveis do texto SALVO);
//  - opção ou tipo novo de descritor entra na lista do teste de propósito, com a regra aqui.
// Tipos de campo: texto, textoLongo, reais, numero, data, simNao,
// escolha (`opcoes: [{valor, rotulo}]`, #750), grupo, lista e mapa. `numero` aceita `minimo` (padrão 0). Opções de apresentação (issue #638), todas opcionais:
//  - `lista`: `tabela: true` (uma linha por item) e `conferir(item, pai, doc)` → `{ok, texto}` (só
//    AVISO; quem recusa é o servidor; `doc` é o documento inteiro em edição, issue #650);
//  - `mapa`: `grupos` (cartões por prefixo da chave), `busca: true` e `previa: true` (texto do campo
//    em foco pelo `msg()` do shared.js, com o exemplo `EXEMPLO_PREVIA`);
//  - campo de texto: `fixoDepoisDeSalvo: true` trava a edição quando o valor do item já consta entre os itens do doc GRAVADO (#564).
//  - campo de uma linha: `avisoAoMudar` (texto) aparece debaixo do campo quando o valor muda (issue #566:
//    a janela dos frios mexe na comissão de lead travado). Só AVISO: quem recusa é o servidor.
// O menu agrupa as seções por `GRUPOS_NAV`; seção fora dele cai em "Outros".
// `ajuda` (issue #805), em qualquer campo: o texto do ícone (i) ao lado do título. Diz para que serve o campo e
// onde ele aparece. Passar o mouse (ou o foco do teclado) mostra; clicar abre e fecha (celular). Sem `ajuda`,
// sem ícone.
//
// O editor parte de uma CÓPIA PROFUNDA do doc lido e só escreve nos caminhos que mostra: campo
// desconhecido sobrevive e o `POST` leva o doc inteiro. Tudo que vem do servidor entra por
// `textContent` (nunca `innerHTML` com dado cru).
//
// Script clássico, sem build, sem dependência: o `crm.html` o carrega por `<script src>`.
const CrmConfigEditor = (function () {
  'use strict';

  const ROTULO_UNIDADE = {
    nome: 'Nome da unidade',
    cidade: 'Cidade',
    whatsapp: 'WhatsApp',
    address: 'Endereço',
    instagram: 'Instagram',
    recebedor: 'Recebedor do PIX (razão social)',
    chavePix: 'Chave PIX da unidade',
    cnpj: 'CNPJ da unidade',
    email: 'E-mail',
    linkMapa: 'Link do mapa',
    wppTextoSite: 'Texto do botão do WhatsApp (site)',
    wppTextoAnuncio: 'Texto do botão do WhatsApp (anúncio)',
  };

  // O (i) de cada campo de Dados da unidade (issue #805). O recebedor é também a razão social do aceite; a
  // chave PIX e o CNPJ podem ter o mesmo valor numa unidade, mas cada um aparece num lugar: o texto diz qual.
  const AJUDA_UNIDADE = {
    nome: 'O nome da unidade que a família lê na página dos planos, no site, na página do anúncio, na política de privacidade e nas mensagens. Obrigatório.',
    cidade:
      'A cidade da unidade. Aparece para a família e vai dentro do código copia-e-cola do modo chave PIX. Obrigatória.',
    whatsapp:
      'O WhatsApp da unidade. É para onde vai o botão de falar com a equipe na página dos planos, no site e na página do anúncio. Aparece também na política de privacidade. Obrigatório.',
    address:
      'O endereço da unidade que a família vê na página dos planos, no site, na página do anúncio e na política de privacidade. Obrigatório.',
    instagram:
      'O perfil do Instagram da unidade, por exemplo @seuperfil (não cole o link). A família o vê na página dos planos, no site e na página do anúncio. Obrigatório.',
    recebedor:
      'O nome da empresa que recebe o PIX, de preferência a razão social. A família o lê na mensagem do PIX da Primeira Experiência ("O pagamento será para …"), na mensagem da chave PIX e no aceite online do plano e na política de privacidade, ao lado do CNPJ. Vai também dentro do código copia-e-cola da chave (até 25 letras, sem acento). Obrigatório.',
    chavePix:
      'A chave para onde a família manda o PIX quando a cobrança é pela chave, sem o Mercado Pago: na Primeira Experiência (opção "Chave PIX" do Agendar) e no plano, quando o PIX do plano está no modo chave. Pode ser CNPJ, CPF, e-mail, telefone ou chave aleatória: não precisa ser igual ao CNPJ abaixo. Vazia, o modo chave PIX fica desligado. Com chave, o nome do recebedor e a cidade são obrigatórios.',
    cnpj: 'O CNPJ da empresa. A família o lê no aceite online do plano, ao lado do recebedor, no rodapé do site e na política de privacidade. Não é a chave PIX: a chave pode ser outra. Obrigatório.',
    email:
      'O e-mail que a política de privacidade mostra para a família tirar dúvidas sobre os dados dela. Obrigatório.',
    linkMapa:
      'O link do Google Maps da unidade, começando com https://. É o botão "Como nos encontrar" do site e da página do anúncio. Obrigatório.',
    wppTextoSite:
      'O texto que já vai escrito quando a família clica no botão do WhatsApp do site (o link da bio do Instagram). Sem emoji. Obrigatório, até 300 caracteres.',
    wppTextoAnuncio:
      'O texto que já vai escrito quando a família clica no botão do WhatsApp da página do anúncio. Use um texto diferente do site: é por ele que a equipe sabe que a família veio do anúncio. Sem emoji. Obrigatório, até 300 caracteres.',
  };

  // Campos de Dados da unidade que vão no cartão "Recebimento do PIX" (#824). Os outros vão em "Contato da unidade".
  const CAMPOS_UNIDADE_PIX = ['recebedor', 'chavePix', 'cnpj'];
  const camposDaUnidade = (filtro) =>
    (typeof BGL_UNIDADE_CAMPOS !== 'undefined' ? BGL_UNIDADE_CAMPOS : [])
      .filter(filtro)
      .map((c) => ({
        caminho: c,
        rotulo: ROTULO_UNIDADE[c] || c,
        ajuda: AJUDA_UNIDADE[c],
        tipo: c === 'whatsapp' ? 'telefone' : 'texto',
      }));

  /**
   * Conferência do PIX de uma frequência (issue #638): o total no PIX bate com
   * `parcelas × parcela − pct%`? O % é o do campo "Desconto do PIX" do próprio formulário
   * (`pix.pct`, issue #650), e a conta é do `BGL_PRECO.pixEsperado` (functions/preco-plano.js,
   * a fonte única de preço). Só aviso: a família vê o PIX gravado, e quem valida é o servidor.
   */
  function conferirPix(item, plano, doc) {
    if (typeof BGL_PRECO === 'undefined' || !ehObjeto(item) || !ehObjeto(plano)) return null;
    if (typeof item.pix !== 'number') return null;
    const pct = BGL_PRECO.pctPixDe(doc);
    if (pct === null) {
      return { ok: false, texto: '⚠️ preencha o Desconto do PIX (%) para conferir' };
    }
    const esperado = BGL_PRECO.pixEsperado(plano.parcelas, item.preco, pct);
    if (esperado === null) return null;
    const brl = BGL_PRECO.PriceFormatter.formatBRL;
    const conta = plano.parcelas + ' × R$ ' + brl(Number(item.preco)) + ' − ' + pct + '%';
    return Math.abs(item.pix - esperado) < 0.005
      ? { ok: true, texto: '✓ confere com ' + conta }
      : { ok: false, texto: '⚠️ esperado R$ ' + brl(esperado) + ' (' + conta + ')' };
  }

  // Mensagens agrupadas por assunto (issue #638): a chave casa o 1º grupo cujo prefixo ela tem.
  // A ordem desta lista é a ordem na tela; chave que não casa nenhum vai para "Outros textos".
  const GRUPOS_MENSAGENS = [
    {
      rotulo: 'Topo da página',
      descricao: 'A primeira coisa que a família lê ao abrir o link.',
      prefixos: ['hero'],
    },
    {
      rotulo: 'Banner e avisos de desconto',
      descricao: 'Aparecem quando o link tem desconto do dia ou desconto especial.',
      prefixos: ['banner', 'freqNote', 'pixNote'],
    },
    {
      rotulo: 'Formas de pagamento',
      descricao: 'Cartão, PIX e o abatimento da Primeira Experiência.',
      prefixos: ['pag', 'peNote'],
    },
    {
      rotulo: 'Botão de fechar o plano',
      descricao: 'O chamado para a família escolher e falar com a equipe.',
      prefixos: ['cta', 'garantaVaga'],
    },
    {
      rotulo: 'Mensagem do WhatsApp',
      descricao: 'O texto que a família manda à equipe quando escolhe o plano.',
      prefixos: ['wpp', 'expiredWpp', 'outdatedWpp', 'chavePix'],
    },
    {
      rotulo: 'Compartilhar o link',
      descricao: 'O texto que acompanha o link quando a equipe o compartilha.',
      prefixos: ['share'],
    },
    {
      rotulo: 'Link vencido ou desatualizado',
      descricao: 'A tela que a família vê quando o link não vale mais.',
      prefixos: ['expired', 'expirado', 'outdated'],
    },
    {
      rotulo: 'Horários e perguntas',
      descricao: 'Avisos de horário e o título das perguntas frequentes.',
      prefixos: ['horario', 'schedule', 'faq'],
    },
    {
      rotulo: 'Aceite online',
      descricao: 'Os passos do aceite da proposta e do PIX do plano, e a tela da proposta paga.',
      prefixos: ['aceite', 'propostaAceita'],
    },
  ];

  // Exemplo da prévia das mensagens. Só ilustra: nenhum valor aqui é calculado.
  const EXEMPLO_PREVIA = {
    mae: 'Ana',
    artigo: 'o',
    filho: 'Pedro',
    apelido: 'Sapeca',
    pct: '10',
    motivo: 'BEMVINDO10',
    planos: 'Anual e Semestral',
    data: '15/12',
    turma: 'Sapecas',
    plano: 'Semestral',
    freq: '2x por semana',
    pag: 'PIX',
    valor: 'R$ 1.000,00',
    chave: 'chave PIX da unidade',
    recebedor: 'nome do recebedor',
    // Textos do aceite salvos antes da #805 usam [razaoSocial]: a página o troca pelo recebedor.
    razaoSocial: 'nome do recebedor',
    cnpj: 'CNPJ',
    horarios: 'terças às 9h',
    extras: 'Avental',
    versao: '1',
    validade: '24 horas',
  };

  // A janela dos frios decide quem a equipe ainda pode travar, e lead travado que fecha dobra a comissão
  // (issue #566). O aviso aparece debaixo do campo quando o valor muda.
  const AVISO_JANELA_FRIOS =
    '⚠️ Mudar a janela muda quais leads entram na aba Recuperar e podem ser travados. Lead travado que fecha dobra a comissão de quem o travou: combine a mudança com a equipe antes de salvar. Enquanto a planilha existir, ajuste ao mesmo tempo os dias do sheets/leads-frios.gs (aba LeadsFrios).';

  // Menu da aba: seções por assunto. Seção que não está aqui aparece em "Outros".
  /** Nome da turma pelo `config/turmas` (#564); sem ele, `''` (o editor cai na chave com a 1ª letra maiúscula). */
  function nomeDaTurma(chave, v, turmas) {
    const nome = typeof rotuloTurma === 'function' ? rotuloTurma(chave, turmas) : '';
    return nome === chave ? '' : nome;
  }

  const GRUPOS_NAV = [
    { rotulo: 'Página dos planos', secoes: ['planos', 'campanhas', 'messages', 'faq', 'termos'] },
    { rotulo: 'Unidade', secoes: ['dadosUnidade', 'turmas', 'horarios', 'calendario'] },
    {
      rotulo: 'CRM',
      secoes: ['resumo', 'avisos', 'regrasCrm', 'cadastro', 'rotina', 'familia', 'equipe'],
    },
  ];

  const CAMPOS_PLANO = [
    {
      caminho: 'parcelas',
      rotulo: 'Número de parcelas',
      ajuda:
        'Em quantas vezes o plano é pago no cartão. A página mostra "Nx de R$ …" com este número.',
      tipo: 'numero',
    },
    {
      caminho: 'frequencias',
      rotulo: 'Frequências',
      ajuda:
        'Uma linha por frequência semanal que o plano oferece. A família escolhe a frequência no card do plano.',
      tipo: 'lista',
      rotuloItem: 'Frequência',
      tabela: true,
      conferir: conferirPix,
      novo: () => ({ freq: '', preco: null, pix: null, porAula: null }),
      itens: [
        {
          caminho: 'freq',
          rotulo: 'Frequência (1x, 2x, 3x)',
          ajuda: 'Quantas aulas por semana: escreva 1x, 2x ou 3x.',
          tipo: 'texto',
        },
        {
          caminho: 'preco',
          rotulo: 'Parcela',
          ajuda:
            'O valor de cada parcela no cartão, sem desconto. O desconto do dia e o desconto especial são calculados sobre ele.',
          tipo: 'reais',
        },
        {
          caminho: 'pix',
          rotulo: 'Total no PIX',
          ajuda:
            'O total à vista no PIX que a família vê. A regra é parcelas × parcela − o % do Desconto do PIX: a tela confere a conta, mas vale o valor gravado aqui.',
          tipo: 'reais',
        },
        {
          caminho: 'porAula',
          rotulo: 'Por aula',
          ajuda:
            'Quanto sai cada aula, mostrado no card ("R$ X/aula"). Com desconto, a página recalcula.',
          tipo: 'reais',
        },
      ],
    },
  ];

  const grupoPlano = (caminho, rotulo) => ({
    caminho,
    rotulo,
    ajuda:
      'Um card na página dos planos. Remover o plano esconde o card e para de vender, sem apagar nada do código.',
    tipo: 'grupo',
    removivel: true,
    novo: () => ({ parcelas: null, frequencias: [] }),
    campos: CAMPOS_PLANO,
  });

  // Variáveis dos textos da confirmação D-1 (#789): viram os botões "Inserir:" do campo (#824).
  const VARIAVEIS_D1 = [
    '[responsavel]',
    '[bebe]',
    '[dia]',
    '[data]',
    '[hora]',
    '[turma]',
    '[artigo]',
    '[do]',
    '[pequeno]',
  ];

  // ── As seções. Uma entrada por doc de `config/` (nomes de `DOCS_EDITAVEIS` do servidor). ──
  const SECOES = [
    {
      id: 'messages',
      rotulo: 'Mensagens',
      campos: [
        {
          caminho: '',
          rotulo: 'Textos',
          tipo: 'mapa',
          item: 'auto',
          variaveis: true,
          adicionar: true,
          grupos: GRUPOS_MENSAGENS,
          busca: true,
          previa: true,
          novo: () => '',
        },
      ],
    },
    {
      id: 'planos',
      rotulo: 'Planos e preços',
      campos: [
        grupoPlano('anual', 'Plano anual'),
        grupoPlano('semestral', 'Plano semestral'),
        grupoPlano('trimestral', 'Plano trimestral'),
        {
          // O % do PIX (issue #650): a ÚNICA fonte do número. Os textos usam [pct].
          caminho: 'pix',
          rotulo: 'Desconto do PIX',
          ajuda:
            'O desconto de quem paga à vista no PIX. Vale sem deploy para os links gerados depois da mudança.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'pct',
              rotulo: 'Desconto à vista no PIX (%)',
              ajuda:
                'Número inteiro até 99, nunca abaixo do desconto do primeiro dia. Aparece no botão PIX, nas notas e na mensagem do WhatsApp da página dos planos (nos textos, [pct]). Também decide quando um desconto especial vence o PIX.',
              tipo: 'numero',
            },
          ],
        },
        {
          caminho: 'avulsa',
          rotulo: 'Aula avulsa',
          ajuda: 'O card da aula avulsa na página dos planos. Remover tira a avulsa da página.',
          tipo: 'grupo',
          removivel: true,
          novo: () => ({ preco: null }),
          campos: [
            {
              caminho: 'preco',
              rotulo: 'Valor da aula avulsa',
              ajuda: 'O valor de uma aula avulsa.',
              tipo: 'reais',
            },
          ],
        },
        {
          caminho: 'primeiraExp',
          rotulo: 'Primeira Experiência',
          ajuda:
            'O valor da Primeira Experiência (PE) paga: é cobrado no PIX da PE e abatido do plano na proposta.',
          tipo: 'grupo',
          removivel: true,
          novo: () => ({}),
          campos: [
            {
              caminho: 'pago',
              rotulo: 'A Primeira Experiência é paga',
              ajuda:
                'Marca informativa. Hoje o sistema não lê esta marca: o que vale é o valor padrão e as ofertas abaixo.',
              tipo: 'simNao',
            },
            {
              caminho: 'valor',
              rotulo: 'Valor padrão',
              ajuda:
                'O valor da PE quando nenhuma oferta está vigente. Também é o abatimento da proposta quando a PE paga não tem valor registrado.',
              tipo: 'reais',
            },
            {
              caminho: 'ofertas',
              rotulo: 'Ofertas com início e fim',
              ajuda:
                'Promoções da PE com data. Vale a oferta cujo período inclui o dia em que a PE é marcada. O ➕ Agendar mostra só as vigentes.',
              tipo: 'lista',
              rotuloItem: 'Oferta',
              novo: () => ({ id: '', nome: '', valor: null, inicio: '' }),
              itens: [
                {
                  caminho: 'id',
                  rotulo: 'Código',
                  ajuda:
                    'Código interno da oferta, sem espaços. Não mude depois de usar: o agendamento guarda este código.',
                  tipo: 'texto',
                },
                {
                  caminho: 'nome',
                  rotulo: 'Nome',
                  ajuda: 'O nome da oferta que a equipe vê no ➕ Agendar.',
                  tipo: 'texto',
                },
                {
                  caminho: 'valor',
                  rotulo: 'Valor',
                  ajuda: 'O valor da PE nesta oferta.',
                  tipo: 'reais',
                },
                {
                  caminho: 'inicio',
                  rotulo: 'Início',
                  ajuda: 'O primeiro dia da oferta, contado pelo dia em que a PE é marcada.',
                  tipo: 'data',
                },
                {
                  caminho: 'fim',
                  rotulo: 'Fim (vazio = a partir de)',
                  ajuda:
                    'O último dia da oferta, inclusive. Vazio = a oferta vale do início em diante, sem fim.',
                  tipo: 'data',
                  opcional: true,
                },
              ],
            },
          ],
        },
        {
          caminho: 'extras',
          rotulo: 'Itens adicionais',
          ajuda:
            'Os itens que a proposta pode mostrar além do plano (avental, camiseta…). Cada item tem um código: não mude o código de um item já usado em link.',
          tipo: 'mapa',
          rotuloItem: 'item',
          rotuloDaChave: (chave, v) =>
            (ehObjeto(v) && typeof v.label === 'string' && v.label.trim()) || '',
          adicionar: true,
          removivel: true,
          novo: () => ({ label: '', emoji: '', preco: 0 }),
          item: [
            {
              caminho: 'label',
              rotulo: 'Nome',
              ajuda: 'O nome do item que a família vê nos itens adicionais da proposta.',
              tipo: 'texto',
            },
            {
              caminho: 'emoji',
              rotulo: 'Emoji',
              ajuda: 'O emoji que aparece ao lado do nome do item.',
              tipo: 'texto',
            },
            { caminho: 'preco', rotulo: 'Valor', ajuda: 'O valor do item.', tipo: 'reais' },
            {
              caminho: 'imgUrl',
              rotulo: 'Endereço da imagem',
              ajuda:
                'O endereço (https://…) de uma foto do item, mostrada na proposta. Vazio = só o emoji.',
              tipo: 'texto',
              opcional: true,
            },
          ],
        },
      ],
    },
    {
      id: 'horarios',
      rotulo: 'Horários',
      campos: [
        {
          caminho: '',
          rotulo: 'Grade por turma',
          ajuda:
            'Os dias e horários de cada turma. O código de cada turma é o da seção Turmas (exemplo: sapecas).',
          tipo: 'mapa',
          rotuloItem: 'turma',
          rotuloDaChave: nomeDaTurma,
          // Tirar uma turma da grade é raro, mas acontece (o Super Gym saiu assim).
          removivel: true,
          item: [
            {
              caminho: 'turmas',
              rotulo: 'Dias e horários',
              ajuda:
                'Os dias e horários desta turma. O ➕ Agendar e o 📅 Reagendar só oferecem estes horários, e o servidor recusa o que está fora da grade.',
              tipo: 'lista',
              rotuloItem: 'Dia',
              novo: () => ({ dias: '', horarios: [] }),
              itens: [
                {
                  caminho: 'dias',
                  rotulo: 'Dia da semana',
                  ajuda: 'O dia da semana desta linha, por extenso (exemplo: Terça).',
                  tipo: 'texto',
                },
                {
                  caminho: 'horarios',
                  rotulo: 'Horários (exemplo: 09h)',
                  ajuda: 'Os horários de início neste dia, no formato 09h.',
                  tipo: 'lista',
                  rotuloItem: 'Horário',
                  itens: 'texto',
                  novo: () => '',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'faq',
      rotulo: 'Perguntas frequentes',
      campos: [
        {
          caminho: 'items',
          rotulo: 'Perguntas',
          ajuda: 'As perguntas frequentes do fim da página dos planos, nesta ordem.',
          tipo: 'lista',
          rotuloItem: 'Pergunta',
          novo: () => ({ pergunta: '', resposta: '' }),
          itens: [
            {
              caminho: 'pergunta',
              rotulo: 'Pergunta',
              ajuda: 'A pergunta que a família vê.',
              tipo: 'texto',
            },
            {
              caminho: 'resposta',
              rotulo: 'Resposta',
              ajuda: 'A resposta que abre ao clicar na pergunta. Aceita HTML, como um link.',
              tipo: 'textoLongo',
            },
          ],
        },
      ],
    },
    {
      id: 'dadosUnidade',
      rotulo: 'Dados da unidade',
      // Dois cartões (#824): o que a família vê da unidade e quem recebe o PIX. O caminho segue na raiz do doc.
      campos: [
        {
          caminho: '',
          rotulo: 'Contato da unidade',
          ajuda: 'Nome, cidade e contatos que a família vê na página dos planos e nas mensagens.',
          tipo: 'grupo',
          campos: camposDaUnidade((c) => !CAMPOS_UNIDADE_PIX.includes(c)),
        },
        {
          caminho: '',
          rotulo: 'Recebimento do PIX',
          ajuda:
            'Quem recebe o PIX da Primeira Experiência e do plano, e a chave do modo chave PIX.',
          tipo: 'grupo',
          campos: camposDaUnidade((c) => CAMPOS_UNIDADE_PIX.includes(c)),
        },
      ],
    },
    {
      id: 'turmas',
      rotulo: 'Turmas',
      campos: [
        {
          caminho: 'items',
          rotulo: 'Turmas',
          tipo: 'lista',
          ajuda:
            'As turmas por idade. A página dos planos, o ➕ Agendar e a proposta usam esta lista.',
          rotuloItem: 'Turma',
          novo: () => ({
            id: '',
            label: '',
            idade: '',
            faixaMeses: { de: null, ate: null },
            apelidoM: '',
            apelidoF: '',
          }),
          itens: [
            {
              caminho: 'id',
              rotulo: 'Código',
              ajuda:
                'O código da turma, em letras minúsculas e sem acento (exemplo: sapecas). Não muda depois de salvo: links, agendamentos e a grade de horários usam este código.',
              tipo: 'texto',
              fixoDepoisDeSalvo: true,
            },
            {
              caminho: 'label',
              rotulo: 'Nome',
              ajuda: 'O nome da turma que a família e a equipe veem.',
              tipo: 'texto',
            },
            {
              caminho: 'idade',
              rotulo: 'Idade (texto que a família lê)',
              ajuda: 'A faixa de idade da turma, mostrada na página dos planos junto dos horários.',
              tipo: 'texto',
            },
            {
              caminho: 'faixaMeses',
              rotulo: 'Faixa de idade em meses',
              ajuda:
                'A idade do bebê em meses que sugere esta turma no ➕ Agendar, pela data de nascimento. As faixas não podem se sobrepor.',
              tipo: 'grupo',
              campos: [
                {
                  caminho: 'de',
                  rotulo: 'De (meses, inclusive)',
                  ajuda: 'A menor idade da turma, em meses. Esta idade entra na faixa.',
                  tipo: 'numero',
                },
                {
                  caminho: 'ate',
                  rotulo: 'Até (meses, exclusive)',
                  ajuda: 'O limite da faixa, em meses. Esta idade já não entra na turma.',
                  tipo: 'numero',
                },
              ],
            },
            {
              caminho: 'apelidoM',
              rotulo: 'Apelido (menino)',
              ajuda:
                'Como o topo da página dos planos chama o bebê desta turma quando é menino (exemplo: Sapeca).',
              tipo: 'texto',
            },
            {
              caminho: 'apelidoF',
              rotulo: 'Apelido (menina)',
              ajuda: 'Como o topo da página dos planos chama o bebê desta turma quando é menina.',
              tipo: 'texto',
            },
            {
              caminho: 'freqs',
              rotulo: 'Frequências oferecidas (1x, 2x, 3x)',
              ajuda:
                'As frequências que a página dos planos mostra para esta turma. As outras somem dos cards. Não deixe a lista vazia: hoje a página esconde todas as frequências (issue #806).',
              tipo: 'lista',
              rotuloItem: 'Frequência',
              itens: 'texto',
              novo: () => '',
            },
          ],
        },
      ],
    },
    {
      id: 'termos',
      rotulo: 'Termos do aceite',
      campos: [
        {
          caminho: '',
          rotulo: 'Texto e versão',
          ajuda:
            'Os termos que a família aceita no aceite online do plano. Sem versão e texto, o botão do aceite não aparece.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'versao',
              rotulo: 'Versão dos termos',
              ajuda:
                'Mude a versão sempre que mudar o texto. O aceite grava a versão que a família leu, e a página recusa o aceite de uma versão que já mudou.',
              tipo: 'texto',
            },
            {
              caminho: 'texto',
              rotulo: 'Texto dos termos',
              ajuda:
                'O texto que a família lê e aceita no aceite online do plano. Sem versão e texto, o botão do aceite não aparece.',
              tipo: 'textoLongo',
            },
          ],
        },
      ],
    },
    {
      // Aba 📊 Dashboard e quadro do primeiro login do dia (issue #671). Meta vazia = conversão sem meta.
      id: 'resumo',
      rotulo: 'Dashboard e metas',
      campos: [
        {
          caminho: 'metas',
          rotulo: 'Metas das conversões (%)',
          ajuda:
            'A meta de cada conversão, em %. Aparece nos cartões da aba 📊 Dashboard e no quadro do primeiro login do dia. Vazio = conversão sem meta.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'convLeadAgendamento',
              rotulo: 'Leads → Agendamentos',
              ajuda:
                'Famílias que agendaram a Primeira Experiência no mês ÷ leads novos do mês. Pode passar de 100%.',
              tipo: 'numero',
            },
            {
              caminho: 'convAgendamentoComparecimento',
              rotulo: 'Agendamentos → Comparecimento',
              ajuda:
                'Das Primeiras Experiências do mês já passadas com compromisso (paga, dispensada ou confirmada), em quantas a família compareceu.',
              tipo: 'numero',
            },
            {
              caminho: 'convComparecimentoFechamento',
              rotulo: 'Comparecimento → Fechamento',
              ajuda: 'Das famílias que compareceram, quantas fecharam um plano.',
              tipo: 'numero',
            },
            {
              caminho: 'convLeadFechamento',
              rotulo: 'Lead → Fechamento',
              ajuda: 'Famílias que fecharam um plano no mês ÷ leads novos do mês.',
              tipo: 'numero',
            },
            {
              caminho: 'convAgendamentoPePaga',
              rotulo: 'Agendamento → PE paga',
              ajuda: 'Dos agendamentos do mês (sem a PE dispensada), quantos pagaram a PE.',
              tipo: 'numero',
            },
          ],
        },
        {
          // Metas dos indicadores de marketing (#856): unidade e faixa em `functions/marketing-metas.js`.
          caminho: 'metasMarketing',
          rotulo: 'Metas de marketing',
          ajuda:
            'A meta de cada indicador do bloco 📣 Marketing do mês, na aba 📊 Dashboard. As metas em dinheiro só aparecem para quem tem a permissão de marketing. Vazio = indicador sem meta.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'ctr',
              rotulo: 'CTR (%)',
              ajuda: 'A meta de cliques ÷ impressões, em %. Maior é melhor.',
              tipo: 'decimal',
              opcional: true,
            },
            {
              caminho: 'convConversaLead',
              rotulo: 'Conversa → lead (%)',
              ajuda: 'A meta de leads captados ÷ conversas do anúncio, em %. Maior é melhor.',
              tipo: 'decimal',
              opcional: true,
            },
            {
              caminho: 'cpc',
              rotulo: 'CPC (custo por clique)',
              ajuda: 'O máximo que você quer pagar por clique.',
              tipo: 'reais',
              opcional: true,
            },
            {
              caminho: 'cpm',
              rotulo: 'CPM (custo por mil impressões)',
              ajuda: 'O máximo que você quer pagar por mil impressões.',
              tipo: 'reais',
              opcional: true,
            },
            {
              caminho: 'custoPorLead',
              rotulo: 'CPL (custo por lead)',
              ajuda: 'O máximo que você quer pagar por lead.',
              tipo: 'reais',
              opcional: true,
            },
            {
              caminho: 'custoPorAgendada',
              rotulo: 'Custo por PE agendada',
              ajuda: 'O máximo que você quer pagar por Primeira Experiência agendada.',
              tipo: 'reais',
              opcional: true,
            },
            {
              caminho: 'custoPorPePaga',
              rotulo: 'Custo por PE paga',
              ajuda: 'O máximo que você quer pagar por Primeira Experiência paga.',
              tipo: 'reais',
              opcional: true,
            },
            {
              caminho: 'custoPorMatricula',
              rotulo: 'CAC (custo por matrícula)',
              ajuda: 'O máximo que você quer pagar por plano fechado.',
              tipo: 'reais',
              opcional: true,
            },
            {
              caminho: 'receita',
              rotulo: 'Receita das matrículas no mês',
              ajuda: 'Quanto você quer fechar em contratos por mês. Maior é melhor.',
              tipo: 'reais',
              opcional: true,
            },
            {
              caminho: 'ticketMedio',
              rotulo: 'Ticket médio',
              ajuda: 'O valor médio de contrato que você quer por matrícula. Maior é melhor.',
              tipo: 'reais',
              opcional: true,
            },
            {
              caminho: 'roas',
              rotulo: 'ROAS (vezes o gasto)',
              ajuda:
                'Quantas vezes a receita deve cobrir o gasto na Meta. Ex.: 5 = R$ 5 em contratos por R$ 1 de anúncio.',
              tipo: 'decimal',
              opcional: true,
            },
          ],
        },
        {
          // Limites de leitura da tendência do mês (#703). Sem eles, a tendência não aparece.
          caminho: 'tendencia',
          rotulo: 'Tendência do mês',
          ajuda:
            'Os limites da linha de tendência do mês em andamento, na aba 📊 Dashboard. Sem eles, a tendência não aparece.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'esperadoMinimo',
              rotulo: 'Mínimo geral para comparar',
              ajuda:
                'Vale para o volume da referência e para o esperado pelo funil. Abaixo deste número, a comparação com o mês de referência não é confiável, e a tela mostra "pouco volume" em vez da comparação.',
              tipo: 'numero',
            },
            {
              // Mínimo por indicador (#829): vazio usa o mínimo geral acima.
              caminho: 'minimos',
              rotulo: 'Mínimo por indicador',
              ajuda:
                'Campo vazio usa o mínimo geral. Um número absoluto não serve para todos: 7 é pouco para leads captados e é a média de planos fechados. Nos volumes, compara com o número da referência até o mesmo dia; nas conversões, com o esperado pelo funil. O mínimo de leads, de agendadas e de planos fechados vale também no bloco Marketing do mês (ex.: custo por matrícula usa o de planos fechados); lá, o mês atual e a referência precisam chegar a ele.',
              tipo: 'grupo',
              campos: [
                {
                  caminho: 'leadsCaptados',
                  rotulo: 'Leads captados',
                  ajuda:
                    'Compara só quando o número da referência até o mesmo dia chega a este mínimo.',
                  tipo: 'numero',
                },
                {
                  caminho: 'agendadas',
                  rotulo: 'Primeiras Experiências agendadas',
                  ajuda:
                    'Compara só quando o número da referência até o mesmo dia chega a este mínimo.',
                  tipo: 'numero',
                },
                {
                  caminho: 'confirmados',
                  rotulo: 'Agendamentos confirmados (D-1)',
                  ajuda:
                    'Compara só quando o número da referência até o mesmo dia chega a este mínimo.',
                  tipo: 'numero',
                },
                {
                  caminho: 'comparecimentos',
                  rotulo: 'Comparecimentos',
                  ajuda:
                    'Compara só quando o número da referência até o mesmo dia chega a este mínimo.',
                  tipo: 'numero',
                },
                {
                  caminho: 'fechados',
                  rotulo: 'Planos fechados',
                  ajuda:
                    'Compara só quando o número da referência até o mesmo dia chega a este mínimo.',
                  tipo: 'numero',
                },
                {
                  caminho: 'convLeadAgendamento',
                  rotulo: 'Leads → Agendamentos',
                  ajuda:
                    'Compara só quando o esperado pelo funil nesta conversão, em número de famílias (não em %), chega a este mínimo.',
                  tipo: 'numero',
                },
                {
                  caminho: 'convAgendamentoComparecimento',
                  rotulo: 'Agendamentos → Comparecimento',
                  ajuda:
                    'Compara só quando o esperado pelo funil nesta conversão, em número de famílias (não em %), chega a este mínimo.',
                  tipo: 'numero',
                },
                {
                  caminho: 'convComparecimentoFechamento',
                  rotulo: 'Comparecimento → Fechamento',
                  ajuda:
                    'Compara só quando o esperado pelo funil nesta conversão, em número de famílias (não em %), chega a este mínimo.',
                  tipo: 'numero',
                },
                {
                  caminho: 'convLeadFechamento',
                  rotulo: 'Lead → Fechamento',
                  ajuda:
                    'Compara só quando o esperado pelo funil nesta conversão, em número de famílias (não em %), chega a este mínimo.',
                  tipo: 'numero',
                },
                {
                  caminho: 'convAgendamentoPePaga',
                  rotulo: 'Agendamento → PE paga',
                  ajuda:
                    'Compara só quando o esperado pelo funil nesta conversão, em número de famílias (não em %), chega a este mínimo.',
                  tipo: 'numero',
                },
              ],
            },
            {
              caminho: 'diaMinimo',
              rotulo: 'Dia em que a previsão do mês aparece',
              ajuda:
                'Antes deste dia do mês, a previsão do total do mês não aparece: com poucos dias, a projeção erra muito.',
              tipo: 'numero',
            },
          ],
        },
        {
          // A margem de "perto" mora na raiz do doc, mas decide qual texto do quadro sai (#824): mesmo cartão.
          caminho: '',
          rotulo: 'Quadro do dia',
          ajuda:
            'O quadro que abre no primeiro login do dia: a margem de "perto" e os textos, conforme a conversão do mês está em relação à meta.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'margemPerto',
              rotulo: 'Margem de "perto" (pontos abaixo da meta)',
              ajuda:
                'Até quantos pontos abaixo da meta o quadro do dia usa o texto "Perto da meta" em vez do texto de abaixo da meta.',
              tipo: 'numero',
            },
            {
              caminho: 'incentivo.titulo',
              rotulo: 'Título do quadro',
              ajuda: 'O título no topo do quadro do dia.',
              tipo: 'texto',
            },
            {
              caminho: 'incentivo.acima',
              rotulo: 'Na meta ou acima',
              ajuda: 'O texto quando a conversão está na meta ou acima dela.',
              tipo: 'textoLongo',
            },
            {
              caminho: 'incentivo.perto',
              rotulo: 'Perto da meta',
              ajuda: 'O texto quando a conversão está abaixo da meta, até a margem de "perto".',
              tipo: 'textoLongo',
            },
            {
              caminho: 'incentivo.ritmo',
              rotulo: 'Abaixo da meta, com o mês em andamento',
              ajuda: 'O texto quando a conversão está mais abaixo da meta que a margem de "perto".',
              tipo: 'textoLongo',
            },
          ],
        },
      ],
    },
    {
      // Regras do CRM (issue #566): sem o doc, quem usa a regra falha fechado (503). A validação, os limites
      // e a coerência com o `config/planos` são do servidor (`config-validar.js:validarRegrasCrm`).
      id: 'regrasCrm',
      rotulo: 'Regras do CRM',
      campos: [
        {
          caminho: 'frios',
          ajuda:
            'Define quem aparece na aba Recuperar, contando os dias antes de hoje. Também decide quais leads podem ser travados.',
          rotulo: 'Janela dos leads frios (dias antes de hoje)',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'recenteDias',
              ajuda:
                'O lead com menos dias que este número ainda é quente e não aparece na aba Recuperar.',
              rotulo: 'Mais novo que isso ainda é lead quente',
              tipo: 'numero',
              avisoAoMudar: AVISO_JANELA_FRIOS,
            },
            {
              caminho: 'antigoDias',
              ajuda: 'O lead com mais dias que este número sai da aba Recuperar.',
              rotulo: 'Mais velho que isso sai da recuperação',
              tipo: 'numero',
              avisoAoMudar: AVISO_JANELA_FRIOS,
            },
          ],
        },
        {
          caminho: 'pe',
          ajuda: 'As regras do valor e do pagamento da Primeira Experiência.',
          rotulo: 'Primeira Experiência',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'valorMaximo',
              ajuda:
                'O maior valor de PE que o CRM aceita. Um valor acima é ignorado como erro de digitação.',
              rotulo: 'Valor máximo aceito da PE',
              tipo: 'reais',
            },
            {
              caminho: 'pagaDesde',
              ajuda:
                'A data em que a PE passou a ser paga. O diagnóstico de PE sem pagamento começa nesta data.',
              rotulo: 'A PE passou a ser cobrada em',
              tipo: 'data',
            },
            {
              caminho: 'observacaoMin',
              ajuda:
                'O mínimo de letras do motivo que a equipe escreve no 💰 Marcar PE paga e na PE dispensada.',
              rotulo: 'Motivo da PE paga à mão: mínimo de caracteres',
              tipo: 'numero',
            },
            {
              caminho: 'observacaoMax',
              ajuda:
                'O máximo de letras do motivo que a equipe escreve no 💰 Marcar PE paga e na PE dispensada.',
              rotulo: 'Motivo da PE paga à mão: máximo de caracteres',
              tipo: 'numero',
            },
          ],
        },
      ],
    },
    {
      // Feriados e recesso (issue #750): dias em que a Primeira Experiência não pode ser marcada. Ponto
      // facultativo não entra. A regra das datas é a do `functions/calendario.js`; a validação, do servidor.
      id: 'calendario',
      rotulo: 'Feriados e recesso',
      campos: [
        {
          caminho: 'feriados',
          rotulo: 'Feriados',
          ajuda:
            'Ponto facultativo não entra: ele não fecha a unidade. Os dias em que a Primeira Experiência não pode ser marcada: o ➕ Agendar recusa o dia, e a PE já marcada nele ganha o aviso Dia fechado.',
          tipo: 'lista',
          rotuloItem: 'Feriado',
          novo: () => ({ nome: '', abrangencia: '', repeticao: 'anual', diaMes: '' }),
          itens: [
            {
              caminho: 'nome',
              rotulo: 'Nome',
              ajuda: 'O nome do feriado, para a equipe.',
              tipo: 'texto',
            },
            {
              caminho: 'abrangencia',
              rotulo: 'Abrangência',
              ajuda: 'De onde vem o feriado. Todos fecham a unidade da mesma forma.',
              tipo: 'escolha',
              opcoes: [
                { valor: 'nacional', rotulo: 'Nacional' },
                { valor: 'estadual', rotulo: 'Estadual (Paraná)' },
                { valor: 'municipal', rotulo: 'Municipal (Londrina)' },
              ],
            },
            {
              caminho: 'repeticao',
              rotulo: 'Repetição',
              ajuda:
                'Como a data se repete: todo ano no mesmo dia, todo ano pela Páscoa (feriados móveis) ou só uma vez.',
              tipo: 'escolha',
              opcoes: [
                { valor: 'anual', rotulo: 'Todo ano na mesma data' },
                { valor: 'pascoa', rotulo: 'Todo ano, calculado pela Páscoa' },
                { valor: 'unica', rotulo: 'Só uma vez' },
              ],
            },
            {
              caminho: 'diaMes',
              rotulo: 'Dia/mês (exemplo: 07/09)',
              ajuda: 'Para o feriado que se repete todo ano na mesma data.',
              tipo: 'texto',
              opcional: true,
            },
            {
              caminho: 'deslocamentoPascoa',
              rotulo: 'Dias a partir da Páscoa',
              ajuda:
                'Para o feriado calculado pela Páscoa: quantos dias antes (negativo) ou depois do domingo de Páscoa. Sexta-feira Santa: -2; Corpus Christi: 60.',
              tipo: 'numero',
              minimo: -100,
              opcional: true,
            },
            {
              caminho: 'data',
              rotulo: 'Data, se é só uma vez',
              ajuda: 'Para o feriado que acontece uma vez só.',
              tipo: 'data',
              opcional: true,
            },
          ],
        },
        {
          caminho: 'recessos',
          rotulo: 'Recesso da unidade (férias coletivas)',
          ajuda:
            'Os períodos em que a unidade fecha. Nenhum dia do primeiro ao último aceita Primeira Experiência.',
          tipo: 'lista',
          rotuloItem: 'Recesso',
          novo: () => ({ nome: '', inicio: '', fim: '' }),
          itens: [
            {
              caminho: 'nome',
              rotulo: 'Nome',
              ajuda: 'O nome do recesso, para a equipe.',
              tipo: 'texto',
            },
            {
              caminho: 'inicio',
              rotulo: 'Primeiro dia fechado',
              ajuda: 'O primeiro dia em que a unidade está fechada.',
              tipo: 'data',
            },
            {
              caminho: 'fim',
              rotulo: 'Último dia fechado',
              ajuda: 'O último dia em que a unidade está fechada.',
              tipo: 'data',
            },
          ],
        },
      ],
    },
    {
      // Avisos internos à equipe pelo WhatsApp (issue #666). Lista vazia = o aviso não sai.
      // Os nomes das listas são os de `functions/avisos-equipe.js:LISTAS_AVISO` (um teste compara).
      id: 'avisos',
      rotulo: 'Avisos à equipe',
      campos: [
        {
          caminho: 'pixFalha',
          rotulo: 'PIX da Primeira Experiência que não saiu',
          ajuda:
            'Os números da equipe que recebem um WhatsApp quando o PIX da Primeira Experiência não sai por problema nosso. Lista vazia = o aviso não sai.',
          tipo: 'lista',
          rotuloItem: 'Número',
          itens: 'telefone',
          novo: () => '',
        },
        {
          caminho: 'atendimentoHumano',
          rotulo: 'Atendimento passado para humano',
          ajuda:
            'Os números da equipe que recebem um WhatsApp quando a Alice passa o atendimento para uma pessoa. Lista vazia = o aviso não sai.',
          tipo: 'lista',
          rotuloItem: 'Número',
          itens: 'telefone',
          novo: () => '',
        },
        {
          caminho: 'aceite',
          rotulo: 'Aceite online da proposta',
          ajuda:
            'Os números da equipe que recebem um WhatsApp quando uma família aceita a proposta online. Lista vazia = o aviso não sai.',
          tipo: 'lista',
          rotuloItem: 'Número',
          itens: 'telefone',
          novo: () => '',
        },
        {
          caminho: 'pagamentoPlano',
          rotulo: 'Plano pago online',
          ajuda:
            'Os números da equipe que recebem um WhatsApp quando o PIX do plano é pago e o Fechou é marcado. Lista vazia = o aviso não sai.',
          tipo: 'lista',
          rotuloItem: 'Número',
          itens: 'telefone',
          novo: () => '',
        },
        {
          caminho: 'agendaEquipe',
          rotulo: 'Resumo da agenda e lista de amanhã',
          ajuda:
            'Os números da equipe que recebem o resumo de status e a lista de amanhã, nas horas da seção Mensagens programadas.',
          tipo: 'lista',
          rotuloItem: 'Número',
          itens: 'telefone',
          novo: () => '',
        },
        {
          caminho: 'falhaRotina',
          rotulo: 'Confirmação D-1 ou pesquisa que não saiu',
          ajuda:
            'Os números da equipe que recebem um WhatsApp quando a confirmação D-1 ou a pesquisa não sai, com o texto pronto para mandar à mão.',
          tipo: 'lista',
          rotuloItem: 'Número',
          itens: 'telefone',
          novo: () => '',
        },
      ],
    },
    {
      // Opções prontas do ➕ Agendar (issue #725). Sem este doc, a tela volta ao texto livre.
      id: 'cadastro',
      rotulo: 'Cadastro no Agendar',
      campos: [
        {
          caminho: 'comoConheceu',
          rotulo: 'Como chegou até nós',
          ajuda:
            'As opções da pergunta "Como chegou até nós" no ➕ Agendar. Sem esta seção, a tela volta ao texto livre.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'opcoes',
              rotulo: 'Opções em botões',
              ajuda:
                'Cada opção vira um botão no ➕ Agendar, nesta ordem. A tela acrescenta "Outro".',
              tipo: 'lista',
              rotuloItem: 'Opção',
              itens: 'texto',
              novo: () => '',
            },
            {
              caminho: 'padrao',
              rotulo: 'Opção que já vem marcada',
              ajuda:
                'Escreva igual a uma opção; vazio = nenhuma. A opção que o ➕ Agendar já traz marcada, também para a família já cadastrada sem essa resposta.',
              tipo: 'texto',
            },
          ],
        },
        {
          caminho: 'emailDominios',
          rotulo: 'Domínios de e-mail sugeridos',
          ajuda:
            'Sem o @ (exemplo: gmail.com). Enquanto a equipe digita o e-mail no ➕ Agendar, a tela sugere estes domínios e aponta erro de digitação parecido.',
          tipo: 'lista',
          rotuloItem: 'Domínio',
          itens: 'texto',
          novo: () => '',
        },
      ],
    },
    {
      // Campanhas de desconto (issue #565): cada uma vigente vira um atalho no formulário da proposta.
      // A regra é do servidor (`functions/campanhas.js`); a tela só mostra o erro debaixo do campo.
      id: 'campanhas',
      rotulo: 'Campanhas de desconto',
      campos: [
        {
          caminho: 'items',
          rotulo: 'Campanhas',
          ajuda:
            'As campanhas de desconto. Cada campanha vigente vira um atalho no formulário da proposta, que preenche o desconto especial.',
          tipo: 'lista',
          rotuloItem: 'Campanha',
          novo: () => ({
            id: '',
            nome: '',
            pct: null,
            modo: BGL_CONST.MODO_DESCONTO.TODAS,
            planos: [],
            inicio: '',
          }),
          itens: [
            {
              caminho: 'id',
              rotulo: 'Código',
              ajuda: 'Código interno da campanha, sem repetir outro da lista.',
              tipo: 'texto',
            },
            {
              caminho: 'nome',
              rotulo: 'Nome (vai no link como motivo do desconto)',
              ajuda:
                'O nome do atalho no formulário da proposta. A família o lê na proposta, como motivo do desconto.',
              tipo: 'texto',
            },
            {
              caminho: 'pct',
              rotulo: '% de desconto',
              ajuda: 'O percentual do desconto, um número inteiro de 1 a 100.',
              tipo: 'numero',
            },
            {
              caminho: 'modo',
              rotulo: 'Aplicar em',
              ajuda:
                'Onde o desconto vale: escreva todas (todas as parcelas) ou primeira_parcela (só na 1ª).',
              tipo: 'texto',
            },
            {
              caminho: 'planos',
              rotulo: 'Planos (anual, semestral, trimestral)',
              ajuda:
                'Os planos que recebem o desconto, um por linha: anual, semestral ou trimestral.',
              tipo: 'lista',
              rotuloItem: 'Plano',
              itens: 'texto',
              novo: () => '',
            },
            {
              caminho: 'inicio',
              rotulo: 'Início',
              ajuda: 'O primeiro dia em que o atalho aparece no formulário da proposta.',
              tipo: 'data',
            },
            {
              caminho: 'fim',
              rotulo: 'Fim (vazio = a partir de)',
              ajuda: 'O último dia em que o atalho aparece, inclusive. Vazio = sem fim.',
              tipo: 'data',
              opcional: true,
            },
          ],
        },
      ],
    },
    {
      // Mensagens programadas da rotina horária (issue #789): os textos do D-1 e da pesquisa e as horas de cada
      // tarefa. Sem este doc nada sai (a rotina avisa a equipe). Sem o doc, o servidor manda o modelo.
      id: 'rotina',
      rotulo: 'Mensagens programadas',
      campos: [
        {
          caminho: 'horarios',
          rotulo: 'Horários de envio',
          ajuda:
            'Em que horas a rotina manda cada mensagem: hora cheia de Londrina, de 0 a 23. A rotina roda de hora em hora e só manda nas horas desta lista. Sem hora, a mensagem não sai.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'confirmacaoD1',
              rotulo: 'Confirmação D-1 às famílias',
              ajuda: 'A hora da mensagem de confirmação na véspera da Primeira Experiência.',
              tipo: 'lista',
              rotuloItem: 'Hora',
              itens: 'numero',
              novo: () => null,
            },
            {
              caminho: 'pesquisa',
              rotulo: 'Pesquisa pós-PE às famílias',
              ajuda: 'A hora da pesquisa enviada depois da Primeira Experiência.',
              tipo: 'lista',
              rotuloItem: 'Hora',
              itens: 'numero',
              novo: () => null,
            },
            {
              caminho: 'resumoStatus',
              rotulo: 'Resumo de status à equipe',
              ajuda:
                'A hora do resumo de status que vai aos números da lista Resumo da agenda (seção Avisos à equipe).',
              tipo: 'lista',
              rotuloItem: 'Hora',
              itens: 'numero',
              novo: () => null,
            },
            {
              caminho: 'amanha',
              rotulo: 'Lista de amanhã à equipe',
              ajuda:
                'A hora da lista das Primeiras Experiências de amanhã, aos números da lista Resumo da agenda.',
              tipo: 'lista',
              rotuloItem: 'Hora',
              itens: 'numero',
              novo: () => null,
            },
          ],
        },
        {
          caminho: 'textos',
          rotulo: 'Textos às famílias',
          ajuda:
            'Os textos que as famílias recebem. Cada variável entre colchetes vira o dado da família no envio. [artigo] vira a ou o, [do] vira da ou do e [pequeno] vira pequena ou pequeno, pelo sexo do bebê no cadastro.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'confirmacaoD1',
              rotulo: 'Confirmação D-1 (PE paga ou dispensada)',
              variaveis: VARIAVEIS_D1,
              ajuda:
                'A confirmação da véspera para a família que já pagou a PE ou teve a PE dispensada.',
              tipo: 'textoLongo',
              linhas: 10,
            },
            {
              caminho: 'confirmacaoD1Pagamento',
              rotulo: 'Confirmação D-1 (PIX da PE não pago)',
              variaveis: VARIAVEIS_D1,
              ajuda:
                'A confirmação da véspera para a família que ainda não pagou o PIX da PE: o texto pede o pagamento.',
              tipo: 'textoLongo',
              linhas: 10,
            },
            {
              caminho: 'pesquisa',
              rotulo: 'Pesquisa pós-PE',
              variaveis: ['[responsavel]', '[bebe]', '[artigo]', '[do]', '[pequeno]'],
              ajuda:
                'A pesquisa enviada depois da Primeira Experiência. Ponha o link do formulário no texto.',
              tipo: 'textoLongo',
              linhas: 8,
            },
          ],
        },
      ],
    },
    {
      // Mensagens que a família recebe por evento (issue #795): boas-vindas do Fechou, PIX da PE, PIX confirmado e
      // imprevisto, e a frase de cada turma. Sem este doc a mensagem não sai e o PIX da PE não é cobrado. Sem o
      // doc, o servidor manda o modelo.
      id: 'familia',
      rotulo: 'Mensagens às famílias',
      campos: [
        {
          caminho: 'textos',
          rotulo: 'Textos às famílias',
          ajuda:
            'Os textos que a família recebe pela Alice fora da rotina automática. Cada variável entre colchetes vira o dado da família no envio. Uma linha com um dado que falta (nome, turma, hora) não sai na mensagem. [artigo] vira a ou o, e [do] vira da ou do, pelo sexo do bebê no cadastro. Sem o sexo, [artigo] fica vazio e [do] vira de.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'boasVindas',
              ajuda:
                'Sai quando a equipe marca o Fechou. A equipe vê e pode editar antes de enviar.',
              rotulo: 'Boas-vindas do Fechou',
              variaveis: ['[responsavel]', '[bebe]', '[artigo]', '[do]', '[turma]', '[fraseTurma]'],
              tipo: 'textoLongo',
              linhas: 14,
            },
            {
              caminho: 'pixPeLink',
              ajuda:
                'Primeira mensagem do PIX da Primeira Experiência, com o link de pagamento e a validade.',
              rotulo: 'PIX da PE, 1ª mensagem (o link)',
              variaveis: ['[responsavel]', '[bebe]', '[artigo]', '[do]', '[validade]', '[link]'],
              tipo: 'textoLongo',
              linhas: 6,
            },
            {
              caminho: 'pixPeRecebedor',
              ajuda:
                'Segunda mensagem do PIX da Primeira Experiência. Diz para quem vai o pagamento.',
              rotulo: 'PIX da PE, 2ª mensagem (quem recebe)',
              variaveis: ['[responsavel]', '[bebe]', '[artigo]', '[do]', '[recebedor]'],
              tipo: 'textoLongo',
              linhas: 6,
            },
            {
              caminho: 'pixConfirmado',
              ajuda:
                'Sai quando o pagamento da Primeira Experiência é confirmado. O endereço vem de Dados da unidade.',
              rotulo: 'PIX da PE confirmado',
              variaveis: ['[bebe]', '[artigo]', '[do]', '[dia]', '[data]', '[hora]', '[endereco]'],
              tipo: 'textoLongo',
              linhas: 10,
            },
            {
              caminho: 'pixImprevisto',
              ajuda:
                'Sai à família quando o PIX não é gerado por problema nosso. Um atendente assume a conversa. Este texto não tem variáveis.',
              rotulo: 'Imprevisto ao gerar o PIX',
              tipo: 'textoLongo',
              linhas: 5,
            },
          ],
        },
        {
          caminho: 'frasesTurma',
          ajuda:
            'A frase da turma do bebê entra no lugar de [fraseTurma] na boas-vindas. Turma nova: adicione a frase com o código da seção Turmas.',
          rotulo: 'Frase de cada turma na boas-vindas',
          tipo: 'mapa',
          item: 'auto',
          rotuloItem: 'frase de turma',
          rotuloDaChave: nomeDaTurma,
          adicionar: true,
          removivel: true,
          novo: () => '',
        },
      ],
    },
    {
      // Mensagens internas à equipe (issue #796): o formato do resumo e da lista de amanhã e o texto de cada aviso. Os
      // NÚMEROS ficam na seção Avisos à equipe. Sem o doc, o servidor manda o modelo.
      id: 'equipe',
      rotulo: 'Mensagens à equipe',
      campos: [
        {
          caminho: 'agenda',
          rotulo: 'Resumo de status e lista de amanhã',
          ajuda:
            'O formato das duas mensagens da agenda que vão aos números da lista Resumo da agenda (seção Avisos à equipe), nas horas da seção Mensagens programadas. Use *asteriscos* para negrito no WhatsApp. Sem esta seção salva, as duas não saem.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'resumoTitulo',
              rotulo: 'Resumo: título',
              variaveis: ['[atualizadoEm]'],
              ajuda:
                'A primeira linha do resumo de status. [atualizadoEm] vira a data e a hora do envio.',
              tipo: 'textoLongo',
              linhas: 2,
            },
            {
              caminho: 'resumoDia',
              rotulo: 'Resumo: linha do dia',
              variaveis: ['[dia]', '[data]'],
              ajuda: 'Abre o bloco de cada dia do resumo, de hoje até cinco dias à frente.',
              tipo: 'textoLongo',
              linhas: 2,
            },
            {
              caminho: 'resumoLinha',
              rotulo: 'Resumo: linha da turma',
              variaveis: ['[total]', '[turma]', '[hora]', '[status]', '[emoji]'],
              ajuda:
                'Uma linha por turma, hora e status. [total] é o número de bebês. [emoji] é ✅ para confirmado, ⏳ para a confirmar e 🔄 para os demais.',
              tipo: 'textoLongo',
              linhas: 2,
            },
            {
              caminho: 'amanhaTitulo',
              rotulo: 'Lista de amanhã: título',
              variaveis: ['[dia]', '[data]'],
              ajuda: 'A primeira linha da lista. Sai só quando há agendamento amanhã.',
              tipo: 'textoLongo',
              linhas: 2,
            },
            {
              caminho: 'amanhaItem',
              rotulo: 'Lista de amanhã: cada agendamento',
              variaveis: [
                '[hora]',
                '[turma]',
                '[responsavel]',
                '[bebe]',
                '[sexo]',
                '[alergia]',
                '[idade]',
                '[resumo]',
                '[humor]',
                '[confirmacao]',
                '[pagamento]',
                '[telefone]',
                '[link]',
              ],
              ajuda:
                'Este bloco se repete para cada bebê de amanhã. [telefone] é o número da família e [link] abre a proposta com os dados dela.',
              tipo: 'textoLongo',
              linhas: 14,
            },
            {
              caminho: 'semDados',
              rotulo: 'Lista de amanhã: dado que falta',
              ajuda:
                'O que aparece no lugar de um dado vazio no cadastro. Este texto não tem variáveis.',
              tipo: 'textoLongo',
              linhas: 2,
            },
          ],
        },
        {
          caminho: 'avisos',
          rotulo: 'Avisos de atendimento, aceite e plano',
          ajuda:
            'Os avisos que saem quando algo acontece com a família. Os números que recebem ficam na seção Avisos à equipe. Um dado que falta vira um travessão. Sem esta seção salva, o aviso sai só com os dados.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'atendimentoHumano',
              rotulo: 'Atendimento passado para humano',
              variaveis: ['[nome]', '[numero]'],
              ajuda:
                'Sai quando a Alice passa a conversa para uma pessoa. [nome] e [numero] são os do contato no WhatsApp.',
              tipo: 'textoLongo',
              linhas: 3,
            },
            {
              caminho: 'aceite',
              rotulo: 'Aceite online da proposta',
              variaveis: ['[responsavel]', '[bebe]', '[plano]', '[forma]', '[valor]', '[aceite]'],
              ajuda:
                'Sai quando a família aceita o plano na página da proposta. [aceite] é o número do aceite: 2 ou mais quer dizer que a família trocou a escolha.',
              tipo: 'textoLongo',
              linhas: 4,
            },
            {
              caminho: 'aceiteChavePix',
              rotulo: 'Aceite online com a chave PIX',
              variaveis: ['[responsavel]', '[bebe]', '[plano]', '[forma]', '[valor]', '[aceite]'],
              ajuda:
                'Sai no lugar do anterior quando o plano é pago pela chave PIX da unidade. Ninguém confere o pagamento sozinho: o texto pede para a equipe conferir o comprovante.',
              tipo: 'textoLongo',
              linhas: 5,
            },
            {
              caminho: 'planoPago',
              rotulo: 'Plano pago online',
              variaveis: ['[responsavel]', '[bebe]', '[plano]', '[valor]'],
              ajuda: 'Sai quando o pagamento do plano é confirmado e o Fechou é marcado.',
              tipo: 'textoLongo',
              linhas: 3,
            },
            {
              caminho: 'planoPagoSemFechou',
              rotulo: 'Plano pago, Fechou não marcado',
              variaveis: ['[responsavel]', '[bebe]', '[plano]', '[valor]', '[proposta]'],
              ajuda:
                'Sai quando a família pagou, mas o CRM não conseguiu marcar o Fechou. [proposta] é o código da proposta.',
              tipo: 'textoLongo',
              linhas: 5,
            },
            {
              caminho: 'planoSubstituido',
              rotulo: 'Pagamento de um aceite antigo',
              variaveis: ['[responsavel]', '[bebe]', '[pagamento]', '[proposta]'],
              ajuda:
                'Sai quando a família paga um PIX de uma escolha que ela já tinha trocado. [pagamento] é o número do pagamento no provedor.',
              tipo: 'textoLongo',
              linhas: 5,
            },
          ],
        },
        {
          caminho: 'falhas',
          rotulo: 'Avisos de falha',
          ajuda:
            'Os avisos que saem quando o sistema não consegue fazer algo sozinho. Os números que recebem ficam na seção Avisos à equipe. Um dado que falta vira um travessão. Sem esta seção salva, o aviso sai só com os dados.',
          tipo: 'grupo',
          campos: [
            {
              caminho: 'pixFalha',
              rotulo: 'PIX da PE que não saiu',
              variaveis: ['[telefone]', '[chatID]', '[motivo]'],
              ajuda: 'Sai quando o PIX da Primeira Experiência não é gerado por problema nosso.',
              tipo: 'textoLongo',
              linhas: 3,
            },
            {
              caminho: 'agendamentoRecusado',
              rotulo: 'Agendamento da Alice que não foi criado',
              variaveis: ['[telefone]', '[chatID]', '[motivo]'],
              ajuda: 'Sai quando a Alice pede um agendamento e o CRM não consegue criar.',
              tipo: 'textoLongo',
              linhas: 3,
            },
            {
              caminho: 'rotinaFalha',
              rotulo: 'Rotina automática: aviso de problemas',
              variaveis: ['[tarefa]', '[problemas]'],
              ajuda:
                'O aviso com os problemas de uma mensagem programada. [tarefa] é o nome dela. [problemas] junta os textos dos quatro campos seguintes.',
              tipo: 'textoLongo',
              linhas: 4,
            },
            {
              caminho: 'rotinaNaoSaiu',
              rotulo: 'Problema: a mensagem não saiu',
              variaveis: ['[familia]', '[motivo]', '[texto]'],
              ajuda:
                'Um item de [problemas]. [texto] é a mensagem pronta, para a equipe mandar à mão.',
              tipo: 'textoLongo',
              linhas: 4,
            },
            {
              caminho: 'rotinaSemPlanilha',
              rotulo: 'Problema: planilha não marcada',
              variaveis: ['[familia]', '[celulas]'],
              ajuda:
                'Um item de [problemas]. A família recebeu a mensagem. [celulas] diz o que digitar na planilha.',
              tipo: 'textoLongo',
              linhas: 4,
            },
            {
              caminho: 'rotinaSemMarca',
              rotulo: 'Problema: CRM não marcou o envio',
              variaveis: ['[familia]'],
              ajuda:
                'Um item de [problemas]. A família recebeu a mensagem, mas o CRM não registrou.',
              tipo: 'textoLongo',
              linhas: 3,
            },
            {
              caminho: 'rotinaLimite',
              rotulo: 'Problema: famílias acima do limite',
              variaveis: ['[total]', '[limite]'],
              ajuda:
                'Um item de [problemas]. Sai quando há mais famílias do que a rotina manda de uma vez.',
              tipo: 'textoLongo',
              linhas: 3,
            },
            {
              caminho: 'rotinaSemLeitura',
              rotulo: 'Rotina automática que não rodou',
              variaveis: ['[hora]'],
              ajuda: 'Sai quando o CRM não consegue ler os leads na hora da rotina.',
              tipo: 'textoLongo',
              linhas: 3,
            },
            {
              caminho: 'rotinaSemConfig',
              rotulo: 'Rotina parada por falta de configuração',
              ajuda:
                'Sai uma vez por dia enquanto a seção Mensagens programadas não estiver salva. Este texto não tem variáveis.',
              tipo: 'textoLongo',
              linhas: 5,
            },
            {
              caminho: 'rotinaSemRegras',
              rotulo: 'Tarefa parada por falta das regras do CRM',
              variaveis: ['[hora]', '[tarefa]'],
              ajuda:
                'Sai na hora da lista de amanhã enquanto a seção Regras do CRM não estiver salva.',
              tipo: 'textoLongo',
              linhas: 4,
            },
            {
              caminho: 'metaFalha',
              rotulo: 'Leitura dos anúncios que falhou',
              variaveis: ['[motivo]'],
              ajuda: 'Sai quando o CRM não consegue ler os números dos anúncios da Meta.',
              tipo: 'textoLongo',
              linhas: 4,
            },
          ],
        },
      ],
    },
  ];

  // ── Utilitários sem DOM ───────────────────────────────────────────────────
  const clonar = (v) => JSON.parse(JSON.stringify(v));

  /**
   * Telefone em três partes (#694): país fixo (Brasil, 55), DDD e número. `partesDoTelefone` separa o
   * valor gravado; `telefoneDasPartes` junta o que a equipe digitou SEM pôr o 55: quem põe o 55 é o
   * `normalizeTelefone` do servidor, que recusa número curto ("Informe o número com DDD"). Colar o 55
   * aqui faria um número com dígitos a menos virar um telefone válido de DDD 55 (bug #295).
   */
  const soDigitos = (v) => String(v == null ? '' : v).replace(/\D/g, '');
  function partesDoTelefone(valor) {
    let d = soDigitos(valor).replace(/^0+/, '');
    if (d.startsWith('55') && d.length >= 12) d = d.slice(2);
    if (d.length >= 10) return { ddd: d.slice(0, 2), numero: d.slice(2) };
    return { ddd: '', numero: d };
  }
  /**
   * A máscara da caixa do número (#721): `0000-0000` (8 dígitos) ou `00000-0000` (9). Só exibição: o valor
   * gravado segue só com dígitos (`telefoneDasPartes`). Até 4 dígitos fica sem hífen.
   */
  function mascaraDoNumero(numero) {
    const n = soDigitos(numero).slice(0, 9);
    if (n.length <= 4) return n;
    // Digitando, o hífen entra depois do 4º dígito; com 9 dígitos ele passa para depois do 5º.
    const corte = n.length === 9 ? 5 : 4;
    return n.slice(0, corte) + '-' + n.slice(corte);
  }
  function telefoneDasPartes(ddd, numero) {
    const d = soDigitos(ddd);
    const n = soDigitos(numero);
    return d + n;
  }
  const ehObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const junta = (prefixo, rel) =>
    prefixo === '' ? rel : rel === '' ? prefixo : prefixo + '.' + rel;

  function lerCaminho(obj, caminho) {
    if (caminho === '') return obj;
    let atual = obj;
    for (const seg of caminho.split('.')) {
      if (atual === null || atual === undefined || typeof atual !== 'object') return undefined;
      atual = atual[seg];
    }
    return atual;
  }

  /** Escreve em `caminho`, criando os níveis que faltam. `valor === undefined` apaga a chave. */
  function gravarCaminho(obj, caminho, valor) {
    const segs = caminho.split('.');
    let atual = obj;
    for (let i = 0; i < segs.length - 1; i++) {
      if (atual[segs[i]] === null || typeof atual[segs[i]] !== 'object') {
        atual[segs[i]] = /^\d+$/.test(segs[i + 1]) ? [] : {};
      }
      atual = atual[segs[i]];
    }
    const ultima = segs[segs.length - 1];
    if (valor === undefined) {
      if (Array.isArray(atual)) atual.splice(Number(ultima), 1);
      else delete atual[ultima];
    } else {
      atual[ultima] = valor;
    }
  }

  /** Caminho do pai (`a.b.0` → `a.b`; `a` → ``). */
  const paiDe = (caminho) => caminho.split('.').slice(0, -1).join('.');

  const iguais = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /** Folhas de um valor JSON como `{caminho: valor}` (objeto e lista vazios contam como folha). */
  function folhasDe(valor, prefixo, saida) {
    if (valor !== null && typeof valor === 'object' && Object.keys(valor).length) {
      Object.keys(valor).forEach((k) => folhasDe(valor[k], junta(prefixo, k), saida));
    } else if (valor !== undefined) {
      saida[prefixo] = valor;
    }
    return saida;
  }

  /** Quantos campos mudaram entre o doc salvo e o editado (a barra de salvar mostra o número). */
  function contarMudancas(antes, depois) {
    const a = folhasDe(antes, '', {});
    const b = folhasDe(depois, '', {});
    const chaves = new Set([...Object.keys(a), ...Object.keys(b)]);
    let n = 0;
    chaves.forEach((k) => {
      if (!iguais(a[k], b[k])) n++;
    });
    return n;
  }

  /** Valor salvo para a linha "antes: …". */
  function textoDoValor(v, numero, reais) {
    if (v === undefined || v === null || v === '') return 'vazio';
    if (numero && typeof v === 'number') {
      return (
        (reais ? 'R$ ' : '') +
        v.toLocaleString('pt-BR', {
          minimumFractionDigits: reais ? 2 : 0,
          maximumFractionDigits: 2,
        })
      );
    }
    if (typeof v === 'boolean') return v ? 'Sim' : 'Não';
    const t = String(v);
    return t.length > 60 ? t.slice(0, 57) + '…' : t;
  }

  const normalizar = (t) =>
    String(t)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  /** Variáveis `[assim]` que um texto usa, sem repetir. */
  function variaveisDoTexto(texto) {
    if (typeof texto !== 'string') return [];
    return [...new Set(texto.match(/\[[^[\]\s]+\]/g) || [])];
  }

  function formatarData(valor) {
    const d = new Date(valor);
    if (valor === null || valor === undefined || Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // ── DOM ───────────────────────────────────────────────────────────────────
  /** Cria um elemento. Texto sempre por `textContent`. */
  function h(tag, attrs, ...filhos) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k === 'texto') el.textContent = v;
      else if (k === 'classe') el.className = v;
      else el.setAttribute(k, v === true ? '' : String(v));
    });
    filhos.flat().forEach((f) => {
      if (f === null || f === undefined || f === false) return;
      el.appendChild(typeof f === 'string' ? document.createTextNode(f) : f);
    });
    return el;
  }

  function montar(container, opcoes) {
    if (container._cfgEditor) return container._cfgEditor;
    const { api } = opcoes;
    const env = opcoes.env === 'hml' ? 'hml' : 'prod';
    const turmas = typeof opcoes.turmas === 'function' ? opcoes.turmas : () => null;
    // A ação do login para salvar a seção (issue #841). Só UX: quem recusa é o servidor.
    const podeEditar = opcoes.podeEditar || (() => true);

    let secao = null; // entrada de SECOES aberta
    let salvo = null; // cópia do doc como está gravado
    let estado = null; // cópia que a equipe edita
    let historico = [];
    let pedido = 0;
    let salvando = false;

    // ── Esqueleto fixo ──
    const selo = h('span', {
      id: 'cfg-env-badge',
      classe: env,
      texto: env === 'hml' ? 'HML' : 'PROD',
    });
    const nav = h('nav', { classe: 'cfg-nav', 'aria-label': 'Seções da configuração' });
    const noMenu = new Set(GRUPOS_NAV.flatMap((g) => g.secoes));
    const gruposDoMenu = GRUPOS_NAV.map((g) => ({
      rotulo: g.rotulo,
      secoes: g.secoes.map((id) => SECOES.find((s) => s.id === id)).filter(Boolean),
    })).concat([{ rotulo: 'Outros', secoes: SECOES.filter((s) => !noMenu.has(s.id)) }]);
    gruposDoMenu
      .filter((g) => g.secoes.length)
      .forEach((g) => {
        nav.appendChild(h('div', { classe: 'cfg-nav-grupo', texto: g.rotulo }));
        g.secoes.forEach((s) =>
          nav.appendChild(
            h('button', {
              type: 'button',
              classe: 'cfg-secao-btn',
              'data-secao': s.id,
              texto: s.rotulo,
            }),
          ),
        );
      });
    const titulo = h('h3', { classe: 'cfg-titulo' });
    const sujo = h('span', { id: 'cfg-sujo', classe: 'cfg-sujo', hidden: true });
    const semMudanca = h('span', { classe: 'cfg-sem-mudanca', texto: 'Nenhuma alteração' });
    const btnDescartar = h('button', {
      type: 'button',
      id: 'cfg-descartar',
      classe: 'cfg-descartar',
      texto: 'Descartar',
      disabled: true,
    });
    const aviso = h('div', { id: 'cfg-aviso', classe: 'cfg-aviso', hidden: true });
    const formulario = h('div', { id: 'cfg-form', classe: 'cfg-form' });
    const btnSalvar = h('button', {
      type: 'button',
      id: 'cfg-salvar',
      classe: 'cfg-salvar',
      texto: '💾 Salvar',
    });
    const listaHist = h('div', { id: 'cfg-historico-lista', classe: 'cfg-hist-lista' });
    const raiz = h(
      'div',
      { classe: 'cfg-editor' },
      h(
        'div',
        { classe: 'cfg-cabeca' },
        h('h2', { texto: '⚙️ Configuração' }),
        selo,
        h('a', {
          classe: 'cfg-ir-historico',
          href: '#cfg-historico',
          texto: 'Histórico de alterações',
        }),
      ),
      h(
        'div',
        { classe: 'cfg-corpo' },
        nav,
        h(
          'div',
          { classe: 'cfg-principal' },
          h('div', { classe: 'cfg-titulo-linha' }, titulo),
          aviso,
          formulario,
          h(
            'div',
            { classe: 'cfg-rodape' },
            sujo,
            semMudanca,
            h('span', { classe: 'cfg-espaco' }),
            btnDescartar,
            btnSalvar,
          ),
          h(
            'section',
            { classe: 'cfg-historico', id: 'cfg-historico' },
            h('h4', { texto: 'Histórico de alterações' }),
            h('p', {
              classe: 'cfg-nota',
              texto:
                'Cada Salvar guarda aqui a versão que existia ANTES dele. ↩️ Restaurar só carrega a versão no formulário: nada muda até você clicar em Salvar.',
            }),
            listaHist,
          ),
        ),
      ),
    );
    container.textContent = '';
    container.appendChild(raiz);

    // ── Estado ──
    const estaSujo = () => estado !== null && JSON.stringify(estado) !== JSON.stringify(salvo);
    // Conferências da lista visível (issue #638): refeitas a cada edição, a partir do `estado`.
    let conferencias = [];
    // Busca e campo da prévia das mensagens: sobrevivem ao redesenho (Salvar, Restaurar).
    let termoBusca = '';
    let previaCaminho = null;
    // Cartões dobráveis (issue #791): a escolha da pessoa (abrir/fechar) vale até trocar de seção.
    // Sem escolha, o cartão abre na busca e, com o doc já salvo, quando tem alteração não salva.
    let dobras = new Map();
    let docExiste = false;
    let editavel = true; // a ação de editar a seção aberta, conferida ao abrir

    function atualizarSujo() {
      const n = estado === null ? 0 : contarMudancas(salvo, estado);
      const sujoAgora = estaSujo();
      sujo.hidden = !sujoAgora;
      // Mudança que a contagem de folhas não enxerga (ex.: chave vazia removida) conta como 1.
      const total = sujoAgora ? Math.max(n, 1) : 0;
      sujo.textContent = total === 1 ? '1 alteração não salva' : total + ' alterações não salvas';
      semMudanca.hidden = sujoAgora;
      btnDescartar.disabled = !sujoAgora || salvando;
      marcarMudados();
      atualizarConferencias();
    }

    /** Destaca o campo alterado e mostra o valor salvo ("antes: …") nos campos de uma linha. */
    function marcarMudados() {
      if (estado === null) return;
      formulario
        .querySelectorAll('input[data-caminho], textarea[data-caminho], select[data-caminho]')
        .forEach((el) => {
          const caixa = el.closest('.cfg-campo');
          if (!caixa) return;
          const antes = lerCaminho(salvo, el.dataset.caminho);
          const mudou = !iguais(antes, lerCaminho(estado, el.dataset.caminho));
          caixa.classList.toggle('cfg-mudou', mudou);
          const avisoMudar = caixa.querySelector(':scope > .cfg-aviso-mudar');
          if (avisoMudar) avisoMudar.hidden = !mudou;
          let nota = caixa.querySelector(':scope > .cfg-antes');
          if (!mudou || el.tagName === 'TEXTAREA') {
            if (nota) nota.remove();
            return;
          }
          if (!nota) {
            nota = h('div', { classe: 'cfg-antes' });
            caixa.insertBefore(nota, caixa.querySelector(':scope > .cfg-erro'));
          }
          // Campo de escolha (#750): o "antes" mostra o rótulo da opção, nunca o valor gravado.
          const opcao =
            el.tagName === 'SELECT' && antes !== undefined && antes !== ''
              ? Array.from(el.options).find((o) => o.value === String(antes))
              : null;
          nota.textContent =
            'antes: ' +
            (opcao
              ? opcao.textContent
              : textoDoValor(antes, el.type === 'number', !!el.closest('.cfg-reais')));
        });
    }

    function atualizarConferencias() {
      conferencias.forEach(({ el, campo, abs }) => {
        const r = campo.conferir(
          lerCaminho(estado, abs),
          lerCaminho(estado, paiDe(paiDe(abs))),
          estado,
        );
        el.textContent = r ? r.texto : '';
        el.className = 'cfg-confere' + (r ? (r.ok ? ' ok' : ' aviso') : '');
        el.hidden = !r;
      });
    }

    function mostrarAviso(texto, tipo) {
      aviso.textContent = texto || '';
      aviso.hidden = !texto;
      aviso.className = 'cfg-aviso' + (tipo ? ' ' + tipo : '');
      aviso.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
    }

    function slotDe(el) {
      const dono = el.matches('input, textarea, select') ? el.closest('.cfg-campo') : el;
      return dono ? dono.querySelector(':scope > .cfg-erro') : null;
    }

    function limparErros() {
      formulario.querySelectorAll('.cfg-erro').forEach((e) => {
        e.textContent = '';
      });
    }

    function editou(caminho, valor) {
      gravarCaminho(estado, caminho, valor);
      atualizarSujo();
      if (caminho === previaCaminho) desenharPrevia();
    }

    // ── Renderizadores ──
    /**
     * O ícone (i) do campo (issue #805), ou `null` sem `ajuda`. O texto entra por `textContent`. Hover e foco
     * mostram pelo CSS; o clique abre e fecha (`aria-expanded`, para o toque). Fica FORA do `<label>` e do
     * `<strong>` do cartão dobrável: clicar nele não marca o campo nem dobra o cartão.
     */
    let infoSeq = 0;
    function info(campo) {
      if (!campo || typeof campo.ajuda !== 'string' || !campo.ajuda) return null;
      const id = 'cfg-info-' + ++infoSeq;
      return h(
        'span',
        { classe: 'cfg-info-caixa' },
        h('button', {
          type: 'button',
          classe: 'cfg-info',
          'data-acao': 'ajuda',
          'aria-expanded': 'false',
          'aria-describedby': id,
          'aria-label': 'Para que serve: ' + campo.rotulo,
          texto: 'i',
        }),
        h('span', { id, role: 'tooltip', classe: 'cfg-info-texto', texto: campo.ajuda }),
      );
    }
    /** O título de grupo ou lista: o `<strong>` e, com `ajuda`, o (i) ao lado. */
    function tituloDoCampo(campo) {
      const forte = h('strong', { texto: campo.rotulo });
      const i = info(campo);
      return i ? h('span', { classe: 'cfg-cabeca-titulo' }, forte, i) : forte;
    }
    /** Desloca o texto aberto para dentro da tela (o (i) perto da borda direita, no celular). */
    function encaixarAjuda(btn) {
      const texto = btn.nextElementSibling;
      if (!texto) return;
      texto.style.transform = '';
      const r = texto.getBoundingClientRect();
      if (!r.width) return;
      const margem = 8;
      const largura = document.documentElement.clientWidth;
      let dx = 0;
      if (r.right > largura - margem) dx = largura - margem - r.right;
      if (r.left + dx < margem) dx = margem - r.left;
      if (dx) texto.style.transform = 'translateX(' + Math.round(dx) + 'px)';
    }
    function fecharAjudas(exceto) {
      container.querySelectorAll('.cfg-info[aria-expanded="true"]').forEach((b) => {
        if (b !== exceto) b.setAttribute('aria-expanded', 'false');
      });
    }

    function folha(campo, abs, valor) {
      let entrada;
      const comum = { 'data-caminho': abs, id: 'cfg-' + abs.replace(/[^\w-]/g, '_') };
      if (campo.tipo === 'textoLongo') {
        entrada = h('textarea', { ...comum, rows: campo.linhas || 4, spellcheck: 'false' });
        entrada.value = typeof valor === 'string' ? valor : '';
        entrada.addEventListener('input', () => editou(abs, entrada.value));
      } else if (campo.tipo === 'simNao') {
        entrada = h('input', { ...comum, type: 'checkbox' });
        entrada.checked = valor === true;
        entrada.addEventListener('change', () => editou(abs, entrada.checked));
      } else if (campo.tipo === 'escolha') {
        // Lista fechada de opções (#750). Valor fora da lista aparece como "(escolha)" e o servidor recusa.
        entrada = h(
          'select',
          comum,
          h('option', { value: '', texto: '(escolha)' }),
          (campo.opcoes || []).map((o) => h('option', { value: o.valor, texto: o.rotulo })),
        );
        entrada.value = (campo.opcoes || []).some((o) => o.valor === valor) ? valor : '';
        entrada.addEventListener('change', () => {
          editou(abs, entrada.value === '' ? undefined : entrada.value);
          const slot = slotDe(entrada);
          if (slot) slot.textContent = '';
        });
      } else if (campo.tipo === 'reais' || campo.tipo === 'numero' || campo.tipo === 'decimal') {
        entrada = h('input', {
          ...comum,
          type: 'number',
          step: campo.tipo === 'numero' ? '1' : '0.01',
          min: campo.minimo !== undefined ? String(campo.minimo) : '0',
          inputmode: campo.minimo !== undefined && campo.minimo < 0 ? 'text' : 'decimal',
        });
        entrada.value = typeof valor === 'number' ? String(valor) : '';
        entrada.addEventListener('input', () => {
          const n = entrada.valueAsNumber;
          editou(
            abs,
            Number.isNaN(n)
              ? campo.opcional
                ? undefined
                : null
              : campo.tipo !== 'numero'
                ? Math.round(n * 100) / 100
                : n,
          );
        });
      } else if (campo.tipo === 'telefone') {
        // O DDD leva o `data-caminho` (erro, "antes:" e foco valem para o número inteiro).
        const partes = partesDoTelefone(valor);
        const ddd = h('input', {
          ...comum,
          type: 'text',
          inputmode: 'numeric',
          'aria-label': 'DDD',
          placeholder: 'DDD',
          classe: 'cfg-ddd',
        });
        ddd.value = partes.ddd;
        const numero = h('input', {
          type: 'text',
          inputmode: 'numeric',
          'aria-label': 'Número',
          placeholder: 'Número',
          'data-parte': 'numero',
          classe: 'cfg-tel-numero',
        });
        numero.value = mascaraDoNumero(partes.numero);
        // Só dígitos no DDD (2) e no número (até 9, com a máscara da #721); colar "(43)" ou "99977-6933" vale.
        const mudar = () => {
          const d = soDigitos(ddd.value).slice(0, 2);
          const n = soDigitos(numero.value).slice(0, 9);
          const mascarado = mascaraDoNumero(n);
          if (ddd.value !== d) ddd.value = d;
          if (numero.value !== mascarado) numero.value = mascarado;
          editou(abs, telefoneDasPartes(d, n));
        };
        ddd.addEventListener('input', mudar);
        numero.addEventListener('input', () => {
          mudar();
          const slot = slotDe(ddd);
          if (slot) slot.textContent = '';
        });
        entrada = [ddd, numero];
      } else {
        entrada = h('input', {
          ...comum,
          type: campo.tipo === 'data' ? 'date' : 'text',
          spellcheck: 'false',
        });
        entrada.value = typeof valor === 'string' ? valor : '';
        // `fixoDepoisDeSalvo` (#564): o código já gravado não muda; o servidor também recusa.
        if (campo.fixoDepoisDeSalvo) {
          // Trava pelo VALOR, não pela posição: o código do item atual precisa estar entre os gravados
          // (remover uma turma salva e acrescentar outra no mesmo lugar deixa o código da nova livre).
          const partes = abs.split('.');
          const gravados = lerCaminho(salvo, partes.slice(0, -2).join('.'));
          const jaGravado =
            Array.isArray(gravados) &&
            typeof valor === 'string' &&
            valor !== '' &&
            gravados.some((g) => g && g[campo.caminho] === valor);
          if (jaGravado) {
            entrada.readOnly = true;
            entrada.title = 'O código da turma não muda depois de criado.';
          }
        }
        entrada.addEventListener('input', () => {
          editou(abs, campo.opcional && entrada.value === '' ? undefined : entrada.value);
        });
      }
      const principal = Array.isArray(entrada) ? entrada[0] : entrada;
      principal.addEventListener('input', () => {
        const slot = slotDe(principal);
        if (slot) slot.textContent = '';
      });
      const prefixo =
        campo.tipo === 'reais'
          ? h('span', { classe: 'cfg-prefixo', texto: 'R$' })
          : campo.tipo === 'telefone'
            ? h('span', { classe: 'cfg-prefixo', title: 'Brasil', texto: 'Brasil +55' })
            : null;
      const etiqueta = h('label', { for: comum.id, classe: 'cfg-rotulo', texto: campo.rotulo });
      const i = info(campo);
      const rotulo = i ? h('span', { classe: 'cfg-rotulo-linha' }, etiqueta, i) : etiqueta;
      const ordem =
        campo.tipo === 'simNao'
          ? [entrada, rotulo]
          : [rotulo, prefixo ? h('div', { classe: 'cfg-reais-linha' }, prefixo, entrada) : entrada];
      const el = h(
        'div',
        { classe: 'cfg-campo cfg-' + campo.tipo },
        ordem,
        // Variáveis declaradas no descritor (#824): os mesmos botões "Inserir:" das Mensagens, nunca no rótulo.
        Array.isArray(campo.variaveis) ? variaveis(campo.variaveis, abs) : null,
        h('div', { classe: 'cfg-erro' }),
      );
      if (campo.avisoAoMudar) {
        const aviso = h('div', {
          classe: 'cfg-confere aviso cfg-aviso-mudar',
          texto: campo.avisoAoMudar,
        });
        aviso.hidden = true;
        el.insertBefore(aviso, el.querySelector(':scope > .cfg-erro'));
      }
      return el;
    }

    /** As variáveis `vars` como botões que as põem no cursor do campo `alvo`. */
    function variaveis(vars, alvo) {
      if (!vars.length) return null;
      return h(
        'div',
        { classe: 'cfg-vars' },
        h('span', { classe: 'cfg-vars-rotulo', texto: 'Inserir:' }),
        vars.map((v) =>
          h('button', {
            type: 'button',
            classe: 'cfg-var',
            'data-acao': 'inserir-var',
            'data-var': v,
            'data-alvo': alvo,
            title: 'Pôr ' + v + ' no ponto do cursor',
            texto: v,
          }),
        ),
      );
    }

    /** Põe a variável no cursor do campo (ou no fim) e avisa o editor, como se a equipe digitasse. */
    function inserirVariavel(alvo, variavel) {
      const campo = [...formulario.querySelectorAll('textarea[data-caminho]')].find(
        (x) => x.dataset.caminho === alvo,
      );
      if (!campo) return;
      const ini =
        typeof campo.selectionStart === 'number' ? campo.selectionStart : campo.value.length;
      const fim = typeof campo.selectionEnd === 'number' ? campo.selectionEnd : ini;
      campo.value = campo.value.slice(0, ini) + variavel + campo.value.slice(fim);
      campo.focus();
      campo.setSelectionRange(ini + variavel.length, ini + variavel.length);
      campo.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function renderCampos(campos, pai, prefixo) {
      return campos.map((campo) => renderCampo(campo, pai, prefixo));
    }

    function renderCampo(campo, pai, prefixo) {
      const abs = junta(prefixo, campo.caminho);
      const valor = lerCaminho(pai, campo.caminho);
      if (campo.tipo === 'grupo') return renderGrupo(campo, abs, valor);
      if (campo.tipo === 'lista') return renderLista(campo, abs, valor);
      if (campo.tipo === 'mapa') return renderMapa(campo, abs, valor);
      return folha(campo, abs, valor);
    }

    /** O texto único dos botões de adicionar (#824): "➕ Adicionar <item>". */
    const textoAdicionar = (item) =>
      '➕ Adicionar ' +
      String(item || 'item')
        .charAt(0)
        .toLowerCase() +
      String(item || 'item').slice(1);

    function botao(texto, acao, extras, classe) {
      return h('button', {
        type: 'button',
        classe: 'cfg-btn ' + (classe || ''),
        'data-acao': acao,
        texto,
        ...extras,
      });
    }

    function renderGrupo(campo, abs, valor) {
      const presente = ehObjeto(valor);
      const cabeca = h('div', { classe: 'cfg-grupo-cabeca' }, tituloDoCampo(campo));
      if (campo.removivel && presente) {
        cabeca.appendChild(
          botao('🗑 Remover', 'remover-grupo', { 'data-grupo': abs }, 'cfg-perigo'),
        );
      }
      // Grupo com `caminho: ''` (#824) só junta campos da raiz num cartão: não tem caminho próprio.
      const el = h(
        'div',
        {
          classe: 'cfg-grupo',
          'data-caminho': abs === '' ? null : abs,
          'data-cartao': abs === '' ? campo.rotulo : null,
          // O erro do servidor num objeto da raiz que este cartão junta (ex.: `incentivo`) cai aqui.
          'data-erros':
            abs === ''
              ? [...new Set(campo.campos.map((c) => c.caminho.split('.')[0]))].join(' ')
              : null,
        },
        cabeca,
        h('div', { classe: 'cfg-erro' }),
      );
      if (!presente && campo.removivel) {
        el.appendChild(
          h('p', { classe: 'cfg-nota', texto: 'Não existe no documento (desativado).' }),
        );
        el.appendChild(botao(textoAdicionar(campo.rotulo), 'criar-grupo', { 'data-grupo': abs }));
      } else {
        el.appendChild(
          h(
            'div',
            { classe: 'cfg-grupo-corpo' },
            renderCampos(campo.campos, presente ? valor : {}, abs),
          ),
        );
      }
      return el;
    }

    /** Título do item de lista com vários campos: "Pergunta 1: texto do 1º campo". */
    function tituloDoItemDaLista(campo, item, i) {
      const primeiro = ehObjeto(item) ? item[campo.itens[0].caminho] : undefined;
      const valor = typeof primeiro === 'string' ? primeiro.trim() : '';
      const resumo = valor ? ': ' + valor : '';
      return (
        (campo.rotuloItem || 'Item') +
        ' ' +
        (i + 1) +
        (resumo.length > 62 ? resumo.slice(0, 60) + '…' : resumo)
      );
    }

    function renderLista(campo, abs, valor) {
      const arr = Array.isArray(valor) ? valor : [];
      const tabela = campo.tabela && Array.isArray(campo.itens);
      const el = h(
        'div',
        {
          classe: 'cfg-lista' + (tabela ? ' cfg-tabela' : ''),
          'data-caminho': abs,
          style: tabela ? '--cfg-colunas: ' + campo.itens.length : null,
        },
        h('div', { classe: 'cfg-grupo-cabeca' }, tituloDoCampo(campo)),
        h('div', { classe: 'cfg-erro' }),
      );
      if (tabela && arr.length) {
        el.appendChild(
          h(
            'div',
            // Com (i) na coluna (#805), a cabeça fica legível ao leitor de tela: um botão não mora em `aria-hidden`.
            {
              classe: 'cfg-tabela-cabeca',
              'aria-hidden': campo.itens.some((c) => c.ajuda) ? null : 'true',
            },
            campo.itens.map((c) => h('span', { texto: c.rotulo }, info(c))),
            h('span'),
          ),
        );
      }
      arr.forEach((item, i) => {
        const absI = abs + '.' + i;
        const remover = botao(
          '🗑 Remover',
          'remover',
          {
            'data-item': absI,
            'aria-label': 'Remover ' + (campo.rotuloItem || 'linha') + ' ' + (i + 1),
          },
          'cfg-perigo',
        );
        if (campo.itens === 'texto' || campo.itens === 'telefone' || campo.itens === 'numero') {
          el.appendChild(
            h(
              'div',
              { classe: 'cfg-linha cfg-linha-simples' },
              folha(
                { tipo: campo.itens, rotulo: (campo.rotuloItem || 'Item') + ' ' + (i + 1) },
                absI,
                item,
              ),
              remover,
            ),
          );
        } else if (tabela) {
          const confere = campo.conferir ? h('div', { classe: 'cfg-confere', hidden: true }) : null;
          if (confere) conferencias.push({ el: confere, campo, abs: absI });
          remover.textContent = '🗑';
          el.appendChild(
            h(
              'div',
              { classe: 'cfg-linha cfg-linha-tabela', 'data-caminho': absI },
              renderCampos(campo.itens, ehObjeto(item) ? item : {}, absI),
              remover,
              confere,
              h('div', { classe: 'cfg-erro' }),
            ),
          );
        } else {
          el.appendChild(
            h(
              'div',
              { classe: 'cfg-linha', 'data-caminho': absI },
              // Como o item de mapa (#824): título do item e o Remover no cabeçalho.
              h(
                'div',
                { classe: 'cfg-grupo-cabeca' },
                h('strong', { texto: tituloDoItemDaLista(campo, item, i) }),
                remover,
              ),
              h('div', { classe: 'cfg-erro' }),
              h(
                'div',
                { classe: 'cfg-linha-campos' },
                renderCampos(campo.itens, ehObjeto(item) ? item : {}, absI),
              ),
            ),
          );
        }
      });
      el.appendChild(botao(textoAdicionar(campo.rotuloItem), 'adicionar', { 'data-lista': abs }));
      return el;
    }

    /** Título legível do item de mapa (#824): `rotuloDaChave`, senão a chave com a 1ª letra maiúscula. */
    function rotuloDoItem(campo, chave, v) {
      const r =
        typeof campo.rotuloDaChave === 'function' ? campo.rotuloDaChave(chave, v, turmas()) : '';
      return r || chave.charAt(0).toUpperCase() + chave.slice(1);
    }

    function renderMapa(campo, abs, valor) {
      const obj = ehObjeto(valor) ? valor : {};
      // Mapa com campos por item (#824): desenhado como a lista, num cartão com título e (i).
      // Mapa de textos com `rotuloDaChave` (as frases por turma, #564) usa o mesmo cartão.
      const itens = Array.isArray(campo.item) || typeof campo.rotuloDaChave === 'function';
      const el = h(
        'div',
        {
          classe: 'cfg-mapa' + (itens ? ' cfg-mapa-itens' : ''),
          'data-caminho': abs === '' ? null : abs,
        },
        itens ? h('div', { classe: 'cfg-grupo-cabeca' }, tituloDoCampo(campo)) : null,
        h('div', { classe: 'cfg-erro' }),
      );
      // Cartões por assunto (opção `grupos`): cada chave vai ao 1º grupo cujo prefixo ela tem.
      const cartoes = new Map();
      function destino(chave) {
        if (!campo.grupos) return el;
        const g = campo.grupos.find((x) => x.prefixos.some((pre) => chave.startsWith(pre)));
        const rotulo = g ? g.rotulo : 'Outros textos';
        if (!cartoes.has(rotulo)) {
          const corpo = h('div', { classe: 'cfg-cartao-corpo' });
          const cartao = h(
            'section',
            { classe: 'cfg-cartao', 'data-grupo-msg': rotulo },
            h('h4', { classe: 'cfg-cartao-titulo', texto: rotulo }),
            g ? h('p', { classe: 'cfg-cartao-desc', texto: g.descricao }) : null,
            corpo,
          );
          cartoes.set(rotulo, { cartao, corpo, ordem: g ? campo.grupos.indexOf(g) : Infinity });
        }
        return cartoes.get(rotulo).corpo;
      }
      Object.keys(obj).forEach((chave) => {
        const absC = junta(abs, chave);
        const v = obj[chave];
        const rotulo = campo.rotuloDaChave ? rotuloDoItem(campo, chave, v) : chave;
        let corpo = null;
        if (campo.item === 'auto') {
          if (typeof v === 'string') {
            // Texto curto ocupa pouca altura; o longo cresce até 6 linhas (a caixa ainda estica).
            const linhas = Math.min(6, Math.max(2, Math.ceil(v.length / 70)));
            corpo = folha({ tipo: 'textoLongo', rotulo, linhas }, absC, v);
            // Nas Mensagens, as variáveis são as do texto SALVO (o servidor guarda a lista de cada chave).
            const vars = campo.variaveis ? variaveis(variaveisDoTexto(salvoDe(absC)), absC) : null;
            if (vars) corpo.appendChild(vars);
            // Código errado ou turma que saiu do cadastro: sem remover, o servidor recusaria o Salvar para sempre.
            if (campo.removivel) {
              corpo.appendChild(
                botao(
                  '🗑 Remover',
                  'remover-chave',
                  { 'data-chave': absC, 'aria-label': 'Remover ' + rotulo },
                  'cfg-perigo',
                ),
              );
            }
          } else if (typeof v === 'number') corpo = folha({ tipo: 'numero', rotulo }, absC, v);
          else if (typeof v === 'boolean') corpo = folha({ tipo: 'simNao', rotulo }, absC, v);
          else if (ehObjeto(v)) {
            corpo = h(
              'div',
              { classe: 'cfg-grupo', 'data-caminho': absC },
              h('div', { classe: 'cfg-grupo-cabeca' }, h('strong', { texto: rotulo })),
              h('div', { classe: 'cfg-erro' }),
              renderMapa({ item: 'auto' }, absC, v),
            );
          }
        } else {
          const cabeca = h(
            'div',
            { classe: 'cfg-grupo-cabeca' },
            h('strong', { texto: rotuloDoItem(campo, chave, v) }),
          );
          if (campo.removivel) {
            cabeca.appendChild(
              botao('🗑 Remover', 'remover-chave', { 'data-chave': absC }, 'cfg-perigo'),
            );
          }
          corpo = h(
            'div',
            { classe: 'cfg-grupo', 'data-caminho': absC },
            cabeca,
            h('div', { classe: 'cfg-erro' }),
            h(
              'div',
              { classe: 'cfg-grupo-corpo' },
              renderCampos(campo.item, ehObjeto(v) ? v : {}, absC),
            ),
          );
        }
        if (corpo) {
          if (campo.grupos) {
            corpo.setAttribute('data-chave-msg', chave);
            // Caminho absoluto: a busca lê o valor por ele, valha o mapa na raiz ou dentro de outro campo.
            corpo.setAttribute('data-caminho-msg', absC);
          }
          destino(chave).appendChild(corpo);
        }
      });
      if (campo.grupos) {
        [...cartoes.values()]
          .sort((a, b) => a.ordem - b.ordem)
          .forEach((c) => el.appendChild(c.cartao));
      }
      if (campo.adicionar) {
        const campoChave = h('input', {
          type: 'text',
          classe: 'cfg-chave-nova',
          'data-mapa-chave': abs,
          placeholder: 'Código (sem espaços)',
          'aria-label': 'Código ' + (campo.rotuloItem ? 'do novo ' + campo.rotuloItem : 'novo'),
          spellcheck: 'false',
        });
        el.appendChild(
          h(
            'div',
            { classe: 'cfg-adicionar-chave' },
            campoChave,
            botao(textoAdicionar(campo.rotuloItem), 'adicionar-chave', { 'data-mapa': abs }),
          ),
        );
      }
      if (!campo.busca && !campo.previa) return el;
      const coluna = h('div', { classe: 'cfg-msg-coluna' });
      if (campo.busca) {
        const busca = h('input', {
          type: 'search',
          id: 'cfg-busca',
          classe: 'cfg-busca',
          placeholder: 'Buscar um texto…',
          'aria-label': 'Buscar um texto',
          spellcheck: 'false',
        });
        busca.value = termoBusca;
        busca.addEventListener('input', () => {
          termoBusca = busca.value;
          filtrarMensagens();
        });
        coluna.appendChild(
          h(
            'div',
            { classe: 'cfg-busca-linha' },
            busca,
            h('span', { id: 'cfg-busca-contagem', classe: 'cfg-busca-contagem' }),
          ),
        );
      }
      coluna.appendChild(el);
      return h(
        'div',
        { classe: 'cfg-msg-layout' },
        coluna,
        campo.previa
          ? h(
              'aside',
              { id: 'cfg-previa', classe: 'cfg-previa', 'aria-label': 'Prévia do texto' },
              h('div', { classe: 'cfg-previa-titulo', texto: 'PRÉVIA · como a família vê' }),
              h(
                'div',
                { classe: 'cfg-previa-caixa' },
                h('div', { id: 'cfg-previa-chave', classe: 'cfg-previa-chave' }),
                h('div', {
                  id: 'cfg-previa-texto',
                  classe: 'cfg-previa-texto',
                  'aria-live': 'polite',
                }),
              ),
              h('p', {
                classe: 'cfg-nota',
                texto: 'Exemplo com Ana (mãe) e Pedro (bebê). Variável sem exemplo fica como está.',
              }),
            )
          : null,
      );
    }

    /** Mostra só os textos cuja chave ou valor contém o termo (sem acento e sem caixa). */
    function filtrarMensagens() {
      const termo = normalizar(termoBusca);
      let textos = 0;
      let grupos = 0;
      formulario.querySelectorAll('.cfg-cartao').forEach((cartao) => {
        let visiveis = 0;
        cartao.querySelectorAll('[data-chave-msg]').forEach((item) => {
          const chave = item.dataset.chaveMsg;
          const valor = JSON.stringify(lerCaminho(estado, item.dataset.caminhoMsg) ?? '');
          const casa = !termo || normalizar(chave + ' ' + valor).includes(termo);
          item.hidden = !casa;
          if (casa) visiveis++;
        });
        cartao.hidden = !visiveis;
        textos += visiveis;
        if (visiveis) grupos++;
      });
      const contagem = formulario.querySelector('#cfg-busca-contagem');
      if (contagem) {
        contagem.textContent =
          textos +
          (textos === 1 ? ' texto' : ' textos') +
          ' em ' +
          grupos +
          (grupos === 1 ? ' grupo' : ' grupos');
      }
      atualizarDobras();
    }

    /** Prévia do texto em foco: o `msg()` do shared.js troca as variáveis pelo exemplo. */
    function desenharPrevia() {
      const chave = formulario.querySelector('#cfg-previa-chave');
      const texto = formulario.querySelector('#cfg-previa-texto');
      if (!chave || !texto) return;
      const valor = previaCaminho === null ? undefined : lerCaminho(estado, previaCaminho);
      if (typeof valor !== 'string') {
        chave.textContent = '';
        texto.textContent = 'Toque num texto para ver como a família lê.';
        texto.classList.add('cfg-previa-vazia');
        return;
      }
      chave.textContent = previaCaminho;
      texto.classList.remove('cfg-previa-vazia');
      texto.textContent = typeof msg === 'function' ? msg(valor, EXEMPLO_PREVIA) : valor;
    }

    /** Texto como está SALVO: as variáveis listadas ao lado seguem o que o servidor guarda. */
    function salvoDe(caminho) {
      return lerCaminho(salvo, caminho);
    }

    function desenhar() {
      formulario.textContent = '';
      conferencias = [];
      secao.campos.forEach((campo) => {
        formulario.appendChild(renderCampo(campo, estado, ''));
      });
      atualizarSujo();
      prepararDobras();
      filtrarMensagens();
      desenharPrevia();
      if (!editavel) travarEdicao();
    }

    /** Seção sem a ação de editar (issue #841): só a busca e as dobras funcionam. */
    function travarEdicao() {
      formulario
        .querySelectorAll(
          'input:not(.cfg-busca), select, textarea, button[data-acao]:not(.cfg-dobra)',
        )
        .forEach((el) => {
          el.disabled = true;
        });
    }

    // ── Cartões dobráveis (issue #791) ──
    // Só os cartões do 1º nível (grupo, lista e cartão de mensagens), e só com 2 ou mais na seção.
    // O mapa com campos por item (Itens adicionais) é um cartão; o mapa único (Horários) dobra cada item.
    // Seção com uma lista só (Perguntas frequentes, Turmas) dobra cada item de vários campos.
    function cartoesDobraveis() {
      const lista = Array.from(
        formulario.querySelectorAll(
          ':scope > .cfg-grupo, :scope > .cfg-lista, :scope > .cfg-mapa-itens, .cfg-cartao',
        ),
      );
      // Mapa único (Horários): cada item já tem cabeça e dobra, como a lista única.
      if (lista.length === 1 && lista[0].matches('.cfg-mapa-itens')) {
        const itens = Array.from(lista[0].querySelectorAll(':scope > .cfg-grupo'));
        return itens.length >= 2 ? itens : [];
      }
      if (lista.length === 1 && lista[0].matches('.cfg-lista')) {
        const itens = Array.from(
          lista[0].querySelectorAll(
            ':scope > .cfg-linha:not(.cfg-linha-simples):not(.cfg-linha-tabela)',
          ),
        );
        return itens.length >= 2 ? itens : [];
      }
      return lista.length >= 2 ? lista : [];
    }

    const chaveDaDobra = (c) => c.dataset.grupoMsg || c.dataset.caminho || c.dataset.cartao || '';
    const cabecaDaDobra = (c) =>
      c.querySelector(':scope > .cfg-grupo-cabeca, :scope > .cfg-cartao-titulo');

    function prepararDobras() {
      cartoesDobraveis().forEach((cartao) => {
        const cabeca = cabecaDaDobra(cartao);
        if (!cabeca) return;
        const rotulo = (cabeca.matches('h4') ? cabeca : cabeca.querySelector('strong')) || cabeca;
        const nome = rotulo.textContent;
        const btn = h('button', {
          type: 'button',
          classe: 'cfg-dobra',
          'data-acao': 'dobrar',
          'aria-expanded': 'false',
          'aria-label': 'Abrir ' + nome,
          texto: '▸',
        });
        rotulo.insertBefore(btn, rotulo.firstChild);
        rotulo.classList.add('cfg-dobra-rotulo');
        cartao.classList.add('cfg-dobravel');
      });
      atualizarDobras();
    }

    function cartaoAberto(cartao) {
      if (termoBusca.trim()) return true;
      const chave = chaveDaDobra(cartao);
      const escolha = dobras.get(chave);
      if (escolha !== undefined) return escolha;
      // Aberto por alteração não salva (Restaurar): fica aberto depois do Salvar e do Descartar.
      if (docExiste && cartao.querySelector('.cfg-mudou')) {
        dobras.set(chave, true);
        return true;
      }
      return false;
    }

    function atualizarDobras() {
      formulario.querySelectorAll('.cfg-dobravel').forEach((cartao) => {
        const aberto = cartaoAberto(cartao);
        cartao.classList.toggle('cfg-fechado', !aberto);
        const btn = cabecaDaDobra(cartao).querySelector('.cfg-dobra');
        const nome = btn.parentNode.textContent.slice(btn.textContent.length);
        btn.textContent = aberto ? '▾' : '▸';
        btn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
        btn.setAttribute('aria-label', (aberto ? 'Fechar ' : 'Abrir ') + nome);
      });
    }

    function dobrar(cartao, aberto) {
      dobras.set(chaveDaDobra(cartao), aberto);
      atualizarDobras();
    }

    // Erro do Salvar dentro de um cartão fechado: o cartão abre para o erro aparecer.
    function abrirDobraDe(el) {
      const cartao = el && el.closest('.cfg-dobravel');
      if (cartao && cartao.classList.contains('cfg-fechado')) dobrar(cartao, true);
    }

    // A prévia segue o último texto em foco da seção com prévia.
    formulario.addEventListener('focusin', (e) => {
      const alvo = e.target;
      if (!alvo.matches('textarea[data-caminho], input[type="text"][data-caminho]')) return;
      if (!alvo.closest('.cfg-msg-layout')) return;
      previaCaminho = alvo.dataset.caminho;
      desenharPrevia();
    });

    // ── Histórico ──
    function desenharHistorico() {
      listaHist.textContent = '';
      if (!historico.length) {
        listaHist.appendChild(
          h('div', { classe: 'cfg-nota', texto: 'Nenhuma alteração registrada ainda.' }),
        );
        return;
      }
      historico.forEach((e) => {
        listaHist.appendChild(
          h(
            'div',
            { classe: 'cfg-hist-item' },
            h('span', { classe: 'cfg-hist-quem', texto: e.savedBy || '?' }),
            h('span', { classe: 'cfg-hist-quando', texto: formatarData(e.savedAt) }),
            editavel
              ? botao('↩️ Restaurar', 'restaurar', {
                  'data-hid': e.id,
                  title: 'Carregar esta versão no formulário',
                })
              : null,
          ),
        );
      });
    }

    async function carregarHistorico(nome, meuPedido) {
      try {
        const r = await api.get('/config/' + nome + '/historico');
        if (meuPedido !== pedido) return;
        historico = Array.isArray(r && r.itens) ? r.itens : [];
        desenharHistorico();
      } catch (e) {
        if (meuPedido !== pedido) return;
        historico = [];
        listaHist.textContent = '';
        listaHist.appendChild(
          h('div', { classe: 'cfg-nota', texto: 'Não foi possível carregar o histórico.' }),
        );
      }
    }

    async function abrir(id) {
      const alvo = SECOES.find((s) => s.id === id);
      if (!alvo) return;
      const meuPedido = ++pedido;
      secao = alvo;
      dobras = new Map();
      docExiste = false;
      termoBusca = '';
      previaCaminho = null;
      conferencias = [];
      nav.querySelectorAll('.cfg-secao-btn').forEach((b) => {
        b.classList.toggle('ativa', b.dataset.secao === id);
        b.setAttribute('aria-current', b.dataset.secao === id ? 'true' : 'false');
      });
      titulo.textContent = alvo.rotulo;
      editavel = podeEditar(id);
      btnSalvar.hidden = !editavel;
      btnDescartar.hidden = !editavel;
      if (!editavel) titulo.textContent += ' (só leitura)';
      formulario.textContent = '';
      historico = [];
      listaHist.textContent = '';
      salvo = null;
      estado = null;
      sujo.hidden = true;
      semMudanca.hidden = false;
      btnSalvar.disabled = true;
      btnDescartar.disabled = true;
      mostrarAviso('Carregando...', '');
      try {
        const r = await api.get('/config/' + id);
        if (meuPedido !== pedido) return;
        const dados = r && ehObjeto(r.dados) ? r.dados : {};
        docExiste = !!(r && ehObjeto(r.dados));
        // Doc que ainda não existe e tem modelo no servidor (#750: os feriados nacionais): o formulário
        // abre preenchido e "não salvo". Só o Salvar o grava.
        const modelo = editavel && r && !ehObjeto(r.dados) && ehObjeto(r.modelo) ? r.modelo : null;
        salvo = clonar(dados);
        estado = clonar(modelo || dados);
        mostrarAviso(
          modelo
            ? 'Esta seção ainda não foi salva. Os itens abaixo vieram pré-preenchidos: confira e clique em Salvar.'
            : '',
          '',
        );
        btnSalvar.disabled = false;
        desenhar();
        if (modelo) atualizarSujo();
      } catch (e) {
        if (meuPedido !== pedido) return;
        mostrarAviso('Erro ao carregar: ' + e.message, 'erro');
        return;
      }
      await carregarHistorico(id, meuPedido);
    }

    function trocarSecao(id) {
      if (secao && secao.id === id) return;
      if (
        estaSujo() &&
        !window.confirm('Há alterações não salvas nesta seção. Descartar e trocar de seção?')
      ) {
        return;
      }
      abrir(id);
      // A seção recarrega da API: começa no topo, não na altura da anterior (issue #823).
      window.scrollTo({ top: 0 });
    }

    // ── Erros do servidor ──
    function acharElemento(campo) {
      const segs = campo.split('.');
      while (segs.length) {
        const cam = segs.join('.');
        const el = [...formulario.querySelectorAll('[data-caminho]')].find(
          (e) => e.dataset.caminho === cam,
        );
        if (el) return el;
        // Objeto da raiz sem elemento próprio (#824): o cartão `caminho: ''` que junta os campos dele.
        if (segs.length === 1) {
          const cartao = [...formulario.querySelectorAll('[data-erros]')].find((e) =>
            e.dataset.erros.split(' ').includes(cam),
          );
          if (cartao) return cartao;
        }
        segs.pop();
      }
      return null;
    }

    function mostrarErros(erros) {
      limparErros();
      const gerais = [];
      let primeiro = null;
      erros.forEach((e) => {
        const el = acharElemento(String(e.campo || ''));
        const slot = el && slotDe(el);
        if (!slot) {
          gerais.push((e.campo ? e.campo + ': ' : '') + e.mensagem);
          return;
        }
        slot.textContent = slot.textContent ? slot.textContent + ' ' + e.mensagem : e.mensagem;
        abrirDobraDe(slot);
        if (!primeiro) primeiro = el;
      });
      mostrarAviso(
        gerais.length
          ? 'Corrija antes de salvar. ' + gerais.join(' ')
          : 'Corrija os campos marcados e salve de novo. Nada foi gravado.',
        'erro',
      );
      if (primeiro) {
        const foco = primeiro.matches('input, textarea, select')
          ? primeiro
          : primeiro.querySelector('input, textarea, select');
        if (foco) foco.focus();
      }
    }

    async function salvar() {
      if (salvando || !secao || estado === null) return;
      salvando = true;
      btnSalvar.disabled = true;
      btnDescartar.disabled = true;
      limparErros();
      mostrarAviso('Salvando...', '');
      const id = secao.id;
      const meuPedido = pedido;
      try {
        const r = await api.post('/config/' + id, { dados: estado });
        if (typeof opcoes.aoSalvar === 'function') opcoes.aoSalvar(id);
        if (meuPedido !== pedido) return;
        // O servidor devolve o doc como gravou (ex.: o 55 nos avisos, #694): a tela mostra o que vale.
        if (r && r.dados && typeof r.dados === 'object') estado = clonar(r.dados);
        salvo = clonar(estado);
        docExiste = true;
        mostrarAviso('✅ Salvo', 'ok');
        desenhar();
        await carregarHistorico(id, meuPedido);
      } catch (e) {
        if (meuPedido !== pedido) return;
        const erros = e && Array.isArray(e.erros) ? e.erros : null;
        if (e && e.codigo === 'invalido' && erros) mostrarErros(erros);
        else
          mostrarAviso(
            'Erro ao salvar: ' + (e && e.message ? e.message : 'tente de novo.'),
            'erro',
          );
      } finally {
        salvando = false;
        btnSalvar.disabled = false;
        btnDescartar.disabled = !estaSujo();
      }
    }

    /** Volta o formulário ao que está gravado. Nada é enviado ao servidor. */
    function descartar() {
      if (estado === null || salvando) return;
      estado = clonar(salvo);
      limparErros();
      desenhar();
      mostrarAviso('Alterações descartadas. O formulário mostra o que está gravado.', 'ok');
    }

    function restaurar(hid) {
      const entrada = historico.find((e) => e.id === hid);
      if (!entrada || !ehObjeto(entrada.dados)) return;
      estado = clonar(entrada.dados);
      desenhar();
      mostrarAviso('↩️ Versão carregada no formulário. Clique em Salvar para gravar.', 'ok');
    }

    // ── Ações de estrutura (adicionar/remover linha, grupo, chave) ──
    /** Descobre o descritor de um caminho (ignora os índices de lista e as chaves de mapa). */
    function descritorDe(abs) {
      const segs = abs.split('.');
      function desce(campos, i) {
        for (const c of campos) {
          const rel = c.caminho === '' ? [] : c.caminho.split('.');
          let j = i;
          let bate = true;
          for (const s of rel) {
            if (segs[j] !== s) {
              bate = false;
              break;
            }
            j++;
          }
          if (!bate) continue;
          if (j === segs.length) return c;
          if (c.tipo === 'grupo') {
            const r = desce(c.campos, j);
            if (r) return r;
          } else if (c.tipo === 'lista' && c.itens !== 'texto' && /^\d+$/.test(segs[j])) {
            const r = desce(c.itens, j + 1);
            if (r) return r;
          } else if (c.tipo === 'mapa' && Array.isArray(c.item) && segs[j] !== undefined) {
            if (j + 1 === segs.length) return c;
            const r = desce(c.item, j + 1);
            if (r) return r;
          }
        }
        return null;
      }
      return desce(secao.campos, 0);
    }

    function aoClicar(e) {
      // O (i) abre e fecha a explicação (#805). Clicar em qualquer outro lugar fecha a que está aberta.
      const ajuda = e.target.closest('.cfg-info');
      fecharAjudas(ajuda);
      if (ajuda && container.contains(ajuda)) {
        const aberta = ajuda.getAttribute('aria-expanded') === 'true';
        ajuda.setAttribute('aria-expanded', aberta ? 'false' : 'true');
        if (!aberta) encaixarAjuda(ajuda);
        return;
      }
      // O título do cartão dobrável abre e fecha, como a seta ao lado dele.
      const rotuloDobra = e.target.closest('.cfg-dobra-rotulo');
      if (rotuloDobra && formulario.contains(rotuloDobra)) {
        const cartao = rotuloDobra.closest('.cfg-dobravel');
        return dobrar(cartao, cartao.classList.contains('cfg-fechado'));
      }
      const alvo = e.target.closest('button');
      if (!alvo || !container.contains(alvo)) return;
      if (alvo.dataset.secao) return trocarSecao(alvo.dataset.secao);
      if (alvo === btnSalvar) return salvar();
      if (alvo === btnDescartar) return descartar();
      const acao = alvo.dataset.acao;
      if (!acao || estado === null) return;
      if (acao === 'restaurar') return restaurar(alvo.dataset.hid);
      if (acao === 'inserir-var') return inserirVariavel(alvo.dataset.alvo, alvo.dataset.var);
      if (acao === 'adicionar') {
        const abs = alvo.dataset.lista;
        const campo = descritorDe(abs);
        let arr = lerCaminho(estado, abs);
        if (!Array.isArray(arr)) {
          gravarCaminho(estado, abs, []);
          arr = lerCaminho(estado, abs);
        }
        arr.push(campo.novo());
        dobras.set(abs + '.' + (arr.length - 1), true);
        desenhar();
        const ultima = abs + '.' + (arr.length - 1);
        const foco = [...formulario.querySelectorAll('[data-caminho]')].find((x) =>
          x.dataset.caminho.startsWith(ultima),
        );
        const el =
          foco && (foco.matches('input, textarea') ? foco : foco.querySelector('input, textarea'));
        if (el) el.focus();
      } else if (acao === 'remover') {
        // Os itens seguintes mudam de número: a escolha de abrir e fechar deles se perde.
        const prefixo = paiDe(alvo.dataset.item) + '.';
        [...dobras.keys()].filter((k) => k.startsWith(prefixo)).forEach((k) => dobras.delete(k));
        gravarCaminho(estado, alvo.dataset.item, undefined);
        desenhar();
      } else if (acao === 'criar-grupo') {
        const abs = alvo.dataset.grupo;
        gravarCaminho(estado, abs, descritorDe(abs).novo());
        dobras.set(abs, true);
        desenhar();
      } else if (acao === 'remover-grupo') {
        gravarCaminho(estado, alvo.dataset.grupo, undefined);
        desenhar();
      } else if (acao === 'remover-chave') {
        gravarCaminho(estado, alvo.dataset.chave, undefined);
        desenhar();
      } else if (acao === 'adicionar-chave') {
        const abs = alvo.dataset.mapa;
        const campo =
          abs === ''
            ? secao.campos.find((c) => c.tipo === 'mapa' && c.caminho === '')
            : descritorDe(abs);
        const entrada = [...formulario.querySelectorAll('.cfg-chave-nova')].find(
          (x) => x.dataset.mapaChave === abs,
        );
        const chave = entrada ? entrada.value.trim() : '';
        const atual = lerCaminho(estado, abs);
        if (!chave || /[.\s]/.test(chave)) {
          mostrarAviso('Digite o código do novo item, sem espaços nem pontos.', 'erro');
          return;
        }
        if (ehObjeto(atual) && Object.prototype.hasOwnProperty.call(atual, chave)) {
          mostrarAviso('Já existe um item com o código "' + chave + '".', 'erro');
          return;
        }
        mostrarAviso('', '');
        gravarCaminho(estado, junta(abs, chave), campo.novo());
        dobras.set(junta(abs, chave), true);
        desenhar();
      }
    }
    container.addEventListener('click', aoClicar);
    // Clicar fora da aba ou Esc em qualquer lugar também fecham o texto aberto.
    document.addEventListener(
      'click',
      (e) => {
        if (!container.contains(e.target)) fecharAjudas(null);
      },
      true,
    );
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') fecharAjudas(null);
    });
    // Hover e foco abrem pelo CSS; aqui só o encaixe na tela.
    ['mouseover', 'focusin'].forEach((tipo) =>
      container.addEventListener(tipo, (e) => {
        const btn = e.target.closest && e.target.closest('.cfg-info');
        if (btn) encaixarAjuda(btn);
      }),
    );

    const controle = {
      secoes: () => SECOES.map((s) => s.id),
      abrir: (id) => abrir(id),
      sujo: estaSujo,
    };
    container._cfgEditor = controle;
    abrir(SECOES[0].id);
    return controle;
  }

  return {
    SECOES,
    GRUPOS_NAV,
    GRUPOS_MENSAGENS,
    montar,
    variaveisDoTexto,
    contarMudancas,
    conferirPix,
    partesDoTelefone,
    telefoneDasPartes,
    mascaraDoNumero,
  };
})();
