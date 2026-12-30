// ─── Baby Gym Londrina — Manual e Novidades do CRM ───────────────────────────
// Carregado SÓ pelo crm.html (aba 📖 Ajuda). Conteúdo, não lógica: o desenho
// mora no `AjudaRenderer` do crm.html. Separado dele de propósito — o manual
// muda a cada entrega e não deve inchar a tela (mesma razão do crm-config.js).
//
// PADRÕES (sem reinventar):
//   • `novidades` segue o Keep a Changelog (keepachangelog.com/pt-BR): versões
//     da mais nova para a mais antiga, cada uma com data ISO e mudanças
//     agrupadas em Adicionado / Alterado / Corrigido / Removido.
//   • As versões são as de `BGL_CONST.APP_VERSION` (constants.js) — o mesmo
//     número que aparece no topo da tela.
//   • Cada seção do `manual` diz `desde` qual versão a funcionalidade existe,
//     como os "added in vX" das documentações de produto.
//
// VERSÃO AUTOMÁTICA (issue #761): a PR NÃO edita o array `novidades` nem o
// APP_VERSION. Ela cria `novidades/<issue>.md` (formato em novidades/README.md),
// e seção nova do manual leva o desde = 'proxima'. No merge na `staging`, o job
// `versionar` do deploy-hml.yml sobe a versão, junta os arquivos numa entrada
// nova no topo deste array e troca o 'proxima' pela versão. A PR que mexe aqui
// à mão reprova no CI. A seção do manual que mudou continua sendo editada pela
// própria PR, no mesmo commit.
//
// O `html` das seções é conteúdo NOSSO, escrito aqui, nunca dado de lead ou da
// API — por isso entra na tela sem `esc()`. Não cole texto vindo de fora.
//
// Nunca commite sem rodar: npm run lint && npm test

const BGL_CRM_AJUDA = {
  manual: [
    {
      id: 'comecar',
      titulo: 'Primeiros passos',
      desde: '3.8',
      html: `
        <p>O CRM é a tela do dia a dia da equipe: mostra quem vem para a Primeira Experiência Baby Gym, deixa registrar o que aconteceu, mostra os leads a recuperar, busca qualquer família e prepara a proposta de planos.</p>
        <h4>Entrar</h4>
        <ol>
          <li>Abra o link do CRM e clique em <b>Entrar com Google</b>, com a sua conta autorizada.</li>
          <li>A sessão dura 24 horas.</li>
          <li>Se o Google abrir dentro de outro aplicativo (Instagram, WhatsApp), a tela avisa para abrir no navegador.</li>
          <li>Se o seu e-mail não tiver acesso, peça um convite a quem cuida da aba <b>👥 Usuários</b>. O convite vale 7 dias.</li>
        </ol>
        <h4>O topo da tela</h4>
        <p>Mostra o seu e-mail, o ambiente (produção ou homologação), a versão da tela, o botão <b>↻ Atualizar</b> e o botão <b>Sair</b>. O topo e as abas acompanham a rolagem. No celular as abas ficam mais compactas e a barra rola de lado: a aba aberta vem para o meio da barra, e o degradê na borda direita avisa que há mais abas.</p>
        <h4>As abas</h4>
        <div class="tabela-wrap"><table>
          <thead><tr><th>Aba</th><th>Para que usar</th></tr></thead>
          <tbody>
            <tr><td><b>📌 Hoje</b></td><td>A agenda de hoje, dividida pelo horário. É onde você trabalha durante o dia.</td></tr>
            <tr><td><b>🗓️ Semana</b></td><td>Os 7 dias anteriores e os 7 seguintes, dia a dia.</td></tr>
            <tr><td><b>📅 Mês</b></td><td>O mês inteiro numa tabela só, com filtros.</td></tr>
            <tr><td><b>📊 Dashboard</b></td><td>Os indicadores do funil do mês, comparados com o mês anterior e com a média.</td></tr>
            <tr><td><b>📣 Marketing</b></td><td>Só para quem tem a permissão de marketing, com duas subabas. <b>💰 Custos</b>: quanto o anúncio da Meta custou no mês (gasto, custo por lead, por PE agendada, por PE paga e por matrícula) e as campanhas do mês. <b>📸 Fila de posts</b>: aprovar, pedir ajuste, descartar e republicar os posts do Instagram.</td></tr>
            <tr><td><b>🗂️ Funil</b></td><td>Os leads em andamento, em 4 colunas: Contato, Agendado, Compareceu e Fechado.</td></tr>
            <tr><td><b>❄️ Recuperar</b></td><td>Os leads frios: quem esfriou e vale chamar de novo.</td></tr>
            <tr><td><b>🔎 Buscar</b></td><td>Procura qualquer família por nome ou telefone.</td></tr>
            <tr><td><b>📋 Propostas</b></td><td>Abre direto na lista das propostas que você gerou, com data, responsável e o link de cada uma. O formulário da proposta só abre a partir de um lead: use <b>📄 Gerar proposta</b> no detalhe do lead ou <b>Editar a proposta</b> na agenda. Ele abre como painel dentro desta aba, já preenchido, e um botão leva de volta à lista. Para achar a família, use a aba <b>🔎 Buscar</b>. Confira o resumo <b>A família vai ver</b> e clique em <b>✨ Gerar link</b>: abre a janela de revisão do texto, e o <b>📤 Enviar pela Alice</b> só manda quando você confirma (ou use <b>📲 Abrir no WhatsApp Web</b>). Saiu da aba no meio da proposta? Ao voltar, clique em <b>↩️ Voltar à proposta em edição</b>: o que você digitou continua lá. Abrir a proposta de outro lead troca o formulário. Os links de proposta da planilha e os links antigos também abrem o formulário aqui, já preenchido. O servidor grava a proposta. Sem lead cadastrado a proposta não é gerada.</td></tr>
            <tr><td><b>⚙️ Configuração</b></td><td>Preços, campanhas de desconto, textos das mensagens, horários, FAQ, turmas, dados da unidade, Termos do aceite online, as metas do Dashboard e as opções prontas do ➕ Agendar (o Config Editor). Cada seção é um formulário com campos, sem código. Só aparece para quem tem a permissão; para liberar outra pessoa, fale com o Michel. Tudo que é de negócio mora aqui, sem cópia no sistema: se faltar algum item (por exemplo o recebedor do PIX), a aba 📋 Propostas mostra um aviso dizendo o que falta e não gera link até alguém preencher.</td></tr>
            <tr><td><b>👥 Usuários</b></td><td>Quem entra no CRM e o que cada pessoa pode fazer. Só aparece para quem tem a permissão. Veja a seção "Usuários e perfis".</td></tr>
            <tr><td><b>📖 Ajuda</b></td><td>Este manual e as novidades de cada versão. No manual, o campo <b>Buscar no manual</b> esconde as seções que não têm o que você digitou.</td></tr>
          </tbody>
        </table></div>
      `,
    },
    {
      id: 'usuarios',
      titulo: 'Usuários e perfis',
      desde: '3.116',
      html: `
        <p>A aba <b>👥 Usuários</b> diz quem entra no CRM e o que cada pessoa pode fazer. Cada <b>perfil</b> é um conjunto de permissões, e cada pessoa tem um ou mais perfis. Quem tem mais de um perfil soma as permissões.</p>
        <h4>Convidar uma pessoa</h4>
        <ol>
          <li>Em <b>👥 Usuários</b>, clique em <b>➕ Convidar</b>.</li>
          <li>Escreva o nome e o e-mail da conta Google da pessoa, e marque os perfis.</li>
          <li>Abra <b>O que esta pessoa pode fazer</b> para conferir a soma das permissões.</li>
          <li>Clique em <b>Convidar</b> e depois em <b>📋 Copiar</b>. Mande o texto para a pessoa: o CRM não manda.</li>
        </ol>
        <p>O convite vale 7 dias. Se vencer, clique em <b>🔁 Renovar o convite</b>. Errou o e-mail? Clique em <b>✖️ Cancelar o convite</b> e convide de novo.</p>
        <h4>Mudar o acesso</h4>
        <ul>
          <li><b>✏️ Editar:</b> muda o nome e os perfis. Vale no próximo clique da pessoa. Ninguém muda os próprios perfis.</li>
          <li><b>⛔ Bloquear:</b> tira o acesso agora. O cadastro continua, e <b>✅ Reativar</b> devolve os mesmos perfis.</li>
          <li><b>🚪 Encerrar as sessões:</b> a pessoa sai do CRM em todos os aparelhos e entra de novo. Use quando alguém perde o celular. Vale na produção e na homologação.</li>
        </ul>
        <h4>Perfis</h4>
        <p>Em <b>🔑 Perfis</b> você cria, edita, duplica e apaga perfis. Uma mudança no perfil vale para todos que o usam. O perfil <b>Dono</b> tem tudo e não muda. Só dá para apagar um perfil que ninguém usa. Ninguém dá uma permissão que não tem.</p>
        <h4>Histórico</h4>
        <p>A subaba <b>🕓 Histórico</b> mostra as últimas 200 mudanças: quando, em quem, quem fez e o que mudou.</p>
        <div class="aviso aviso-info">A produção e a homologação têm cadastros separados: convidar ou bloquear em uma não muda a outra.</div>
      `,
    },
    {
      id: 'planilha',
      titulo: 'O CRM e a planilha: use só o CRM',
      desde: '3.9',
      html: `
        <div class="aviso aviso-info"><b>Planilha congelada (#274):</b> depois do corte, o CRM <b>não escreve mais na planilha</b> e a planilha <b>não envia mais nada ao CRM</b>. Ela fica só como cópia de segurança da data do corte. A tabela abaixo vale <b>enquanto o corte não foi feito</b>. Depois dele, faça tudo só pelo CRM.</div>
        <p>Tudo o que você faz no CRM é <b>sincronizado com a planilha "Dados de atendimento IA"</b> (até o corte). Ao clicar em um botão de ação, o CRM grava no seu banco e, no mesmo instante, escreve a célula correspondente na planilha:</p>
        <div class="tabela-wrap"><table>
          <thead><tr><th>No CRM</th><th>Célula atualizada na planilha</th></tr></thead>
          <tbody>
            <tr><td>Marcar presença</td><td>DadosAgendamento, coluna V (Compareceu)</td></tr>
            <tr><td>Marcar fechou</td><td>DadosAgendamento, coluna X (Fechou)</td></tr>
            <tr><td>↩️ Desfazer presença ou fechou</td><td>DadosAgendamento, coluna V ou X volta a desmarcada</td></tr>
            <tr><td>Cancelar</td><td>DadosAgendamento, coluna T (status de confirmação = cancelado)</td></tr>
            <tr><td>Travar ou destravar recuperação</td><td>LeadsFrios, coluna A (Travar)</td></tr>
            <tr><td>Anotações pós-PE</td><td>DadosAgendamento, colunas Y, Z e AA</td></tr>
            <tr><td>💰 Marcar PE paga</td><td>DadosAgendamento, colunas AB (pago), AN (valor), AO (seu e-mail) e AP (o motivo); e a T passa de "aguardando_pagamento" para "a confirmar"</td></tr>
          </tbody>
        </table></div>
        <p>O caminho contrário também existe até o corte: o que muda na planilha chega ao CRM automaticamente, em até cerca de 30 minutos.</p>
        <p><b>Mas o ideal é operar somente pelo CRM.</b> Até o corte, a planilha continua sendo a base mestre e recebe os agendamentos novos do atendimento, porém:</p>
        <ul>
          <li><b>Clicou no CRM, não edita a célula. Editou a célula, não clica no CRM.</b> Fazer as duas coisas para a mesma ação duplica a escrita e suja a conferência que valida o sistema.</li>
          <li>O CRM junta o dia, a confirmação, o pagamento da PE, as anotações e as propostas num lugar só.</li>
          <li>Use a planilha só para o que o CRM ainda não faz (veja "O que o CRM ainda não faz").</li>
        </ul>
        <div class="aviso aviso-info"><b>Aviso "não atualizou a planilha":</b> às vezes o clique é salvo no CRM mas a planilha não recebe a célula (planilha fora do ar, linha que não existe mais). O clique não se perde. Confira a linha na planilha e atualize essa célula à mão. Se for frequente, avise o Michel.</div>
      `,
    },
    {
      id: 'painel',
      titulo: 'Hoje',
      desde: '3.8',
      html: `
        <p>Segue o relógio do computador e muda sozinho, sem recarregar. A linha de status mostra a hora ("agora são 14:05").</p>
        <div class="tabela-wrap"><table>
          <thead><tr><th>Faixa</th><th>O que é</th></tr></thead>
          <tbody>
            <tr><td><b>Agora</b></td><td>O horário corrente, em destaque: quem deve chegar agora.</td></tr>
            <tr><td><b>Já passou</b></td><td>Horários anteriores, esmaecidos. É a sua lista de conferência. Aqui aparece também o botão 📄 Proposta.</td></tr>
            <tr><td><b>Ainda vem</b></td><td>Os próximos horários de hoje.</td></tr>
          </tbody>
        </table></div>
        <p>Às 13:59 o bloco das 14h está em "Ainda vem". Às 14:00 vira "Agora". Às 15:00 vai para "Já passou".</p>
        <p>Cada bloco mostra o horário, a turma (uma vez só) e quantos agendamentos tem. Cada linha mostra o bebê (👦 ou 👧 quando o sexo está cadastrado), a mãe, as etiquetas de confirmação e de pagamento da PE e os botões de ação.</p>
        <p>Embaixo das faixas fica <b>"Todos os agendamentos de hoje"</b>: a lista de conferência da manhã, com hora, bebê, mãe, turma, telefone, confirmação e pagamento da PE. Ali só existem Detalhe e Conversa (as ações ficam nas faixas, para não repetir o botão).</p>
        <p>Agendamento sem horário na planilha não entra em nenhuma faixa: aparece num aviso laranja e na lista completa. Se acontecer com frequência, a coluna de horário está ficando vazia na planilha.</p>
      `,
    },
    {
      id: 'etiquetas',
      titulo: 'Etiquetas das linhas',
      desde: '3.8',
      html: `
        <div class="tabela-wrap"><table>
          <thead><tr><th>Etiqueta</th><th>Significado</th></tr></thead>
          <tbody>
            <tr><td>Confirmado (verde)</td><td>A família confirmou presença.</td></tr>
            <tr><td>Pendente, A confirmar (laranja)</td><td>Ainda não confirmou.</td></tr>
            <tr><td>Aguardando pagamento (laranja)</td><td>Confirmou, mas a PE não foi paga.</td></tr>
            <tr><td>Sem confirmação (cinza)</td><td>Nenhuma confirmação registrada.</td></tr>
            <tr><td>PE paga (verde)</td><td>A Primeira Experiência foi paga.</td></tr>
            <tr><td>PE paga (passou para o novo horário)</td><td>A família reagendou: o pagamento já está na PE do agendamento novo. Este (antigo) fica só como histórico.</td></tr>
            <tr><td>PIX gerado (laranja)</td><td>O PIX foi gerado, mas ainda não foi pago.</td></tr>
            <tr><td>Cobrança cancelada (laranja)</td><td>O agendamento foi cancelado e a cobrança foi encerrada junto. O PIX gerado pelo sistema não pode mais ser pago; a chave PIX da unidade continua válida, então confira se algo entrar depois.</td></tr>
            <tr><td>PE não paga (cinza)</td><td>Sem PIX nem pagamento.</td></tr>
            <tr><td>✓ Presença, ✓ Fechou</td><td>A ação já foi marcada.</td></tr>
          </tbody>
        </table></div>
      `,
    },
    {
      id: 'acoes',
      titulo: 'Botões de ação',
      desde: '3.9',
      html: `
        <div class="tabela-wrap"><table>
          <thead><tr><th>Botão</th><th>O que faz</th></tr></thead>
          <tbody>
            <tr><td><b>✅ Marcar presença</b></td><td>Registra que a família compareceu (planilha, coluna V) e abre a pergunta sobre a proposta (próxima seção). Depois vira "✓ Presença". Se marcou errado, quem tem a permissão usa o <b>↩️ Desfazer presença</b> (veja "Desfazer presença e fechou"); quem não tem, avisa o Michel. Aparece nas três faixas, porque a presença é marcada quando a mãe chega, dentro do horário corrente.</td></tr>
            <tr><td><b>🤝 Marcar fechou</b></td><td>Registra que a família fechou o plano (coluna X) e <b>marca a presença junto</b> (coluna V), porque quem fechou compareceu. Também <b>manda a mensagem de boas-vindas pelo WhatsApp</b>. Depois vira "✓ Fechou" e o botão some (para corrigir um clique errado, veja o ↩️ Desfazer fechou logo abaixo). Quem fechou continua na lista, com o selo.</td></tr>
            <tr><td><b>↩️ Desfazer presença / ↩️ Desfazer fechou</b></td><td>Corrige um clique errado (planilha, colunas V e X voltam a vazio). Fica sempre no mesmo lugar e só funciona para quem tem a permissão e em agendamento com identificação; nos outros casos fica desabilitado. Veja a seção "Desfazer presença e fechou".</td></tr>
            <tr><td><b>➕ Agendar</b></td><td>Fica no topo da tela, ao lado de ↻ Atualizar, e só aparece quando o Michel libera. Cria a Primeira Experiência de uma família e a linha na planilha. Veja a seção "Agendar uma Primeira Experiência".</td></tr>
            <tr><td><b>💰 Marcar PE paga</b></td><td>Registra à mão que a Primeira Experiência foi paga (planilha, colunas AB, AN, AO e AP, e a T de "aguardando_pagamento" para "a confirmar"). Pede o valor recebido e o motivo. Quando a PE já consta como paga, o mesmo lugar mostra o <b>✏️ Corrigir</b>. Veja a seção "Marcar a PE como paga à mão".</td></tr>
            <tr><td><b>🚫 Cancelar</b></td><td>Cancela o agendamento (coluna T). Pede confirmação ("Cancelar o agendamento de [bebê]? Ele sai da agenda."), por ser a ação mais difícil de desfazer. Se a família tem um PIX da Primeira Experiência em aberto, o CRM cancela o PIX também. Se a família já pagou, ou se o PIX não pôde ser cancelado, a tela avisa o que fazer.</td></tr>
            <tr><td><b>📄 Proposta</b></td><td>Só na faixa "Já passou". Abre o detalhe do lead, de onde sai a proposta.</td></tr>
            <tr><td><b>📄 Detalhe</b></td><td>Nas tabelas (Semana, Mês, Recuperar, lista do rodapé da aba Hoje) e nos cards das faixas "Agora" e "Ainda vem" da aba Hoje, como 🔍 Detalhe. Abre o detalhe do lead. Na Semana, no Mês e em Recuperar aparece como 🔍.</td></tr>
            <tr><td><b>💬 Conversa</b></td><td>Abre a conversa no WhatsApp com o telefone do lead. Só aparece se há telefone.</td></tr>
          </tbody>
        </table></div>
        <p>Cada clique aparece na tela <b>na hora</b>, antes de a planilha confirmar. O botão fica desabilitado enquanto o pedido está no ar, o que evita clique duplo. Se algo falhar (sem internet, sessão expirada), a tela desfaz o que mostrou e avisa em vermelho: clique de novo.</p>
        <p>Presença, Fechou e Cancelar funcionam na aba Hoje, na Semana e no Mês. <b>Cancelar só funciona</b> enquanto a presença não foi marcada e o agendamento não fechou: quem já veio não se cancela.</p>
        <p><b>Cada botão fica sempre no mesmo lugar</b>, em todas as linhas, numa grade de três por três. A primeira fileira segue o caminho da família: ✅ Presença, 📤 Proposta e 🤝 Fechou. A segunda tem 🚫 Cancelar, 📅 Reagendar e 💰 PE paga (ou ✏️ Corrigir). A terceira tem 💬 Conversa, 🔍 Detalhe e ↩️ Desfazer. O botão que não vale para aquela linha fica <b>apagado (desabilitado)</b>. Passe o mouse sobre ele para ver o motivo, por exemplo "já fechou" ou "sem permissão para desfazer".</p>
      `,
    },
    {
      id: 'presenca',
      titulo: 'Marcar presença e a proposta',
      desde: '3.13',
      html: `
        <p>Ao clicar em <b>Marcar presença</b> abre o diálogo "Presença de [bebê]" com a pergunta "Marcar presença e…". Clicar fora do diálogo ou em Cancelar não marca nada.</p>
        <ol>
          <li><b>📤 Revisar e enviar a proposta padrão pelo WhatsApp</b>: marca a presença e o sistema monta a proposta com as configurações padrão (plano em destaque Semestral, validade de 30 dias, Primeira Experiência, nome da mãe, nome do bebê, sexo e turma do cadastro). O texto da mensagem e os preços vêm das configurações do Config Editor, o mesmo que o proposta.html usa: mudou um preço lá, a proposta padrão acompanha. <b>Nada sai sozinho:</b> abre uma janela com o texto numa caixa que você pode editar, e só o botão <b>📤 Enviar pela Alice</b> manda. Só existe uma proposta padrão por agendamento; se já foi enviada, a tela avisa "já tinha sido enviada, não mandei de novo" com um link "Ver proposta".</li>
          <li><b>✏️ Editar a proposta antes de enviar</b>: marca a presença e abre o formulário na aba <b>📋 Propostas</b> do CRM, já preenchido (mãe, bebê, sexo, turma, telefone, PE paga). Ajuste desconto, destaque ou validade, gere o link e use <b>📤 Enviar pela Alice</b>: ele mostra o texto numa caixa editável e só envia quando você confirma (ou use Abrir no WhatsApp).</li>
          <li><b>✅ Só marcar presença, sem proposta.</b></li>
        </ol>
        <p><b>A Alice para de responder.</b> Marcar a presença (ou o Fechou) passa a conversa da família no WhatsApp para <b>atendimento humano</b>: daí em diante quem responde é a equipe, pelo GPT Maker, também fora do horário. A pesquisa enviada depois da Primeira Experiência não devolve a conversa à Alice. A confirmação da véspera de outro agendamento da família devolve, porque é a Alice que lê a resposta. Se a passagem falhar, a presença fica marcada e a tela pede para você assumir o atendimento no GPT Maker.</p>
        <p><b>Depois de marcar a presença</b>, o botão <b>📤 Enviar proposta</b> aparece na linha do bebê (até o Fechou) e reabre o diálogo só com as opções de proposta: <b>revisar e enviar a proposta padrão</b> ou <b>editar a proposta</b>. Ele não marca a presença de novo. Use quando você escolheu "Editar a proposta" e saiu sem enviar, escolheu "Só marcar presença" e mudou de ideia, ou quando a proposta padrão não foi gerada.</p>
        <p><b>Cuidado com proposta duplicada:</b> se uma proposta (por exemplo a editada) já foi enviada para aquele agendamento, a janela de revisão da proposta padrão mostra um aviso em destaque ("Já saiu uma proposta… a família recebe DUAS") com data e quem enviou. O sistema só avisa: confira na lista Propostas e nas Comunicações do detalhe do lead antes de enviar outra.</p>
        <p>Avisos possíveis depois da proposta padrão:</p>
        <ul>
          <li>"Proposta enviada para [mãe] pelo WhatsApp. ✓"</li>
          <li>"Proposta gerada, mas não enviada": você cancelou a janela do texto. A proposta ficou gravada e o link continua valendo; o link <b>Enviar pelo WhatsApp</b> abre o WhatsApp Web com o texto.</li>
          <li>"Proposta gerada, mas a mensagem automática não saiu": a proposta ficou gravada e aparece o link <b>Enviar pelo WhatsApp</b> (WhatsApp Web com o texto pronto). Clique e envie.</li>
          <li>"Presença marcada, mas a proposta padrão não foi gerada": o aviso diz o motivo (sem agendamento, sem nome da mãe, sem turma reconhecida ou texto não configurado). Use <b>Gerar proposta</b> no detalhe do lead.</li>
        </ul>
        <p>Se o clique falhou em dois lugares (planilha e WhatsApp), o aviso conta as duas coisas.</p>
      `,
    },
    {
      id: 'pe-paga',
      titulo: 'Marcar a PE como paga à mão',
      desde: '3.20',
      html: `
        <p>Quando a família pagou a Primeira Experiência <b>por fora do PIX do sistema</b> (PIX direto na conta da BGL, por exemplo), registre no CRM em vez de digitar na planilha. O botão <b>💰 Marcar PE paga</b> aparece na linha do bebê enquanto a PE não consta como paga.</p>
        <ol>
          <li><b>Valor recebido (R$)</b>: o que realmente entrou, como <b>47,00</b> ou <b>23,50</b>. É esse número que a proposta abate do plano. Se já havia um valor do PIX do sistema, ele vem preenchido: corrija se o recebido for outro. Acima do valor máximo da PE a tela recusa (provável erro de digitação). O valor máximo fica na aba ⚙️ Configuração, seção <b>Regras do CRM</b>.</li>
          <li><b>Por que está marcando à mão?</b>: campo <b>obrigatório</b>, com o mínimo de caracteres da seção <b>Regras do CRM</b>. Escreva o motivo de verdade, por exemplo "PIX direto na conta da BGL, conferi o comprovante no extrato". Ele fica gravado junto da PE.</li>
          <li><b>💰 Marcar como paga</b>: só libera com o valor e o motivo preenchidos.</li>
        </ol>
        <ul>
          <li><b>Seu e-mail fica registrado</b> como quem conferiu o pagamento. Não dá para assinar por outra pessoa.</li>
          <li><b>Só marque depois de receber.</b> "Vai pagar" ainda não é pago: a proposta passaria a abater um valor que não entrou.</li>
          <li><b>PIX do sistema ainda pendente:</b> se já existe um PIX gerado para essa PE e ele <b>ainda não venceu</b>, o diálogo avisa. Se a família ainda puder pagá-lo, o dinheiro entra duas vezes: peça para ela ignorar o PIX antigo. PIX já vencido não pode mais ser pago, então não há aviso.</li>
          <li><b>Já confirmada pelo Mercado Pago:</b> não dá para marcar à mão, porque o pagamento já foi confirmado pelo sistema. A tela avisa e nada muda.</li>
          <li><b>Digitou o valor errado?</b> Depois de marcada, a tela não oferece corrigir (o botão some). Avise o Michel, que corrige.</li>
          <li><b>A confirmação do dia anterior:</b> se a família estava como "aguardando pagamento" (a mensagem da véspera cobraria a PE), ela passa sozinha para "a confirmar", na planilha e no CRM, e <b>não recebe mais o aviso para pagar</b>. Confirmações já "confirmado" ou "cancelado" não mudam.</li>
          <li>O botão mostra <b>⏳ Gravando na planilha…</b> até o servidor responder (alguns segundos): aguarde o diálogo fechar.</li>
          <li>Se o servidor recusar, o diálogo <b>continua aberto</b> com o motivo em vermelho e o que você digitou fica lá.</li>
        </ul>
        <div class="aviso aviso-info"><b>Se vier o aviso "não atualizou a planilha":</b> a PE foi salva no CRM, mas a planilha ainda está com o estado antigo, e <b>na próxima sincronização (até cerca de 30 minutos) a PE volta a "não paga"</b>. Digite você mesma na linha do bebê: <b>AB = pago</b>, <b>AN</b> = o valor, <b>AO</b> = seu e-mail e <b>AP</b> = o motivo; e, se a coluna <b>T</b> estiver como <b>aguardando_pagamento</b>, troque para <b>a confirmar</b> (senão a mãe recebe o aviso para pagar na véspera). Depois disso nada mais se perde.</div>
        <p><b>Sem o botão?</b> Agendamentos antigos, sem identificação da linha, não têm o botão 💰: a marcação não teria onde ser gravada na planilha e voltaria sozinha. Nesses, marque direto na planilha (AB, AN, AO e AP) e, se a T estiver como aguardando_pagamento, troque para a confirmar.</p>
      `,
    },
    {
      id: 'agendar',
      titulo: 'Agendar uma Primeira Experiência',
      desde: '3.22',
      html: `
        <p>O botão <b>➕ Agendar</b> marca a Primeira Experiência de uma família que você captou e <b>cria a linha na planilha sozinho</b>, no lugar certo. Acabou o "colar a linha": o sistema grava, e você só confere.</p>
        <ol>
          <li><b>Procure a família primeiro.</b> Atalho: no detalhe do lead, o botão <b>➕ Agendar</b> já abre o formulário com a família (desde a versão 3.53). Digite o <b>telefone</b> ou o <b>nome</b> (da mãe ou do bebê) e clique em 🔎 Buscar. Se a família aparecer, clique em <b>Usar esta família</b>: o formulário já vem com o cadastro dela. <b>Só cadastre uma família nova se ela não estiver na lista</b>: o botão para isso diz "Nenhuma destas é a família", justamente para ninguém criar uma família repetida só porque ela está com outro número. <b>O número com e sem o 9º dígito é o mesmo:</b> se você digitar o telefone sem o 9 e a família estiver cadastrada com ele (ou o contrário), a busca a mostra com o aviso "mesmo número, com ou sem o 9º dígito". Se mesmo assim você tentar criar uma família nova nesse número, o sistema recusa e diz qual família já existe.</li>
          <li><b>Preencha o formulário.</b> Os <b>9 dados são obrigatórios</b>, para família nova ou antiga, e o sistema <b>não deixa agendar</b> se algum faltar (nem pela tela, nem pela Alice): <b>nome do responsável, e-mail, nome completo do bebê, data de nascimento, sexo do bebê, se possui alguma alergia</b>, <b>se é prematuro(a)</b>, <b>como chegou até nós</b> e a <b>turma</b>. Se o cadastro antigo da família não tiver o e-mail ou o responsável, o campo vem liberado para você completar. Além disso: telefone (família nova), o <b>horário</b> da Primeira Experiência e a <b>cobrança da PE</b>. A <b>turma é sugerida pelo nascimento</b>, pela faixa de idade de cada turma cadastrada na aba ⚙️ Configuração, seção Turmas. É só uma sugestão: se a turma que cabe no horário for outra, troque, e a sugestão não volta a mexer. Fora das faixas, escolha você. Se a lista de turmas não carregar, a tela avisa e não deixa agendar.
            <p><b>Atalhos para preencher rápido</b> (desde a versão 3.90):</p>
            <ul>
              <li><b>E-mail:</b> digite só o começo (por exemplo <i>maria</i>) e toque no fim do e-mail (<b>@gmail.com</b>, <b>@hotmail.com</b>…). Se o fim vier digitado errado (<i>gmial.com</i>), a tela pergunta "Você quis dizer…?" e o botão <b>Corrigir</b> arruma.</li>
              <li><b>Como chegou até nós:</b> toque numa das opções. A opção padrão (por exemplo Instagram) já vem marcada: troque se for outra. <b>Outro</b> abre o campo para escrever.</li>
              <li><b>Sexo, alergia e prematuro:</b> um toque. Alergia: <b>Não tem</b>, <b>Não sei</b> ou escreva qual. Prematuro: <b>Não</b>, <b>Sim</b> ou <b>Não sei</b>. Nada vem marcado: confirme com a família.</li>
              <li><b>Nomes:</b> pode digitar em minúsculas. Ao sair do campo, a tela põe a maiúscula (<i>maria da silva</i> vira <i>Maria da Silva</i>).</li>
            </ul>
            <p>As opções de "como chegou" e os fins de e-mail ficam na aba ⚙️ Configuração, seção <b>Cadastro no Agendar</b>. Sem essa configuração, "como chegou" é um campo de texto.</p>
          </li>
          <li><b>Escolha o horário da turma.</b> Não se digita data nem hora: com a turma escolhida, aparecem os <b>horários dela</b> (por exemplo "Terça 11:00" e "Quinta 14:00"). Clique no horário e a tela lista as <b>próximas datas</b> que caem naquele dia da semana; clique na data. A Primeira Experiência <b>só pode ser marcada dentro dos horários cadastrados</b>, nunca fora (o sistema recusa). A lista mostra os horários da turma, não as vagas: confira a lotação como sempre. Se mudar a turma, escolha o horário de novo. Se a lista disser que não conseguiu carregar, clique em "Tentar de novo".</li>
          <li><b>Escolha a cobrança da PE.</b> Não vem nada marcado de propósito:
            <ul>
              <li><b>PIX pelo provedor (Mercado Pago):</b> o sistema <b>gera o PIX no Mercado Pago</b> e a mãe recebe as duas mensagens pelo WhatsApp (o link do PIX e os dados do pagamento). É o único que fala com ela, e isso não se desfaz: a tela avisa antes de gravar. <b>Vale para qualquer família</b>, também a que você acabou de cadastrar pela tela. <b>Precisa do e-mail do responsável</b> (o Mercado Pago exige): sem ele a tela recusa e nada é criado. <b>O valor da PE</b> aparece num campo logo abaixo: a lista traz os valores que estão <b>valendo hoje</b> (cadastrados com início e fim) e já vem marcado o mais recente; escolha outro se for o caso. O valor que a mãe paga é o escolhido. Se nenhum valor estiver cadastrado, a tela avisa e pede para falar com o Michel. A validade do PIX é calculada pela aula (vence 12 horas antes dela, no mínimo 2 horas depois de gerado). Se o Michel ainda não tiver ligado o PIX por aqui, o sistema recusa ao confirmar e nada é criado.</li>
              <li><b>Chave PIX enviada pelo sistema:</b> o sistema manda à mãe, pelo WhatsApp, a <b>chave PIX da unidade</b>, o valor e o copia-e-cola, <b>sem taxa de provedor</b>. O valor da PE aparece como na opção do provedor. <b>O sistema não confere o pagamento</b>: quando ela pagar, confira o comprovante e use 💰 Marcar PE paga. A linha fica como "PIX enviado" até lá. Só aparece se a unidade cadastrou a chave PIX na aba ⚙️ Configuração. Também fala com a mãe e não se desfaz.</li>
              <li><b>PIX já enviado:</b> você já mandou o PIX à mãe. Nada sai pelo sistema. Quando ela pagar, use 💰 Marcar PE paga.</li>
              <li><b>Não vai pagar a PE:</b> exige uma <b>justificativa</b> (no mínimo 10 caracteres). A PE fica como dispensada e nunca abate o plano.</li>
            </ul>
          </li>
          <li><b>Revise e confirme.</b> A tela mostra um resumo em texto (bebê, responsável, data, turma, cobrança). Confira com calma, principalmente nome e data: é a única ação do CRM que cria um agendamento e não dá para desfazer por ele. Clique em <b>✅ Confirmar e criar</b>.</li>
        </ol>
        <h3>Preencher a partir do ChatGPT</h3>
        <p>O caminho do print continua valendo, com o passo ruim trocado. No formulário, abra <b>Preencher a partir do ChatGPT</b>: clique em <b>📋 Copiar prompt</b>, cole no ChatGPT junto com o print da conversa e <b>traga de volta o JSON</b> que ele devolver. Cole no campo e clique em <b>⬇️ Preencher o formulário</b>. O JSON <b>só preenche</b>: nada é gravado até você revisar e confirmar. O que o ChatGPT não achou na conversa fica em branco (ele foi instruído a não inventar), e uma data como "sexta que vem" não é convertida: você preenche. A data e a hora do JSON só valem se caírem nos horários da turma; se não caírem, a tela avisa e você escolhe o horário. Se o texto colado não for um JSON válido, o formulário não é alterado. <b>Use sempre o prompt da tela</b> (não o que você tinha guardado): ele já traz as turmas atuais e pede o JSON, não mais a linha da planilha.</p>
        <h3>Se algo der errado</h3>
        <ul>
          <li><b>"Salvo no CRM, mas a linha NÃO entrou na planilha":</b> o agendamento existe, só a linha faltou. Clique em <b>🔁 Tentar de novo</b>. <b>Não crie de novo</b>: o agendamento já existe e a tela vai recusar. Se continuar falhando, avise o Michel.</li>
          <li><b>"Fora do ar" ou erro de conexão:</b> o pedido fica na tela, com tudo o que você digitou. Clique em Confirmar de novo: o sistema reconhece que é o mesmo pedido e não cria duas vezes.</li>
          <li><b>"O PIX NÃO foi gerado":</b> o agendamento e a linha estão salvos, só o PIX não saiu (o Mercado Pago recusou, por exemplo). Clique em <b>🔁 Tentar de novo</b>: ele gera o PIX de novo, <b>sem criar outro agendamento e sem cobrar duas vezes</b>. Se continuar falhando, avise o Michel e peça o PIX pelo caminho de sempre.</li>
          <li><b>"Não respondeu a tempo" ou "a planilha/o CRM não gravou":</b> o Mercado Pago, a planilha ou o CRM demorou ou falhou no meio. <b>Nada foi enviado à mãe</b> até terminar tudo. Aguarde alguns segundos e clique em <b>🔁 Tentar de novo</b>: ele termina o que faltou e o sistema <b>não cobra duas vezes</b>.</li>
          <li><b>"O PIX foi gerado, mas as mensagens NÃO saíram":</b> o PIX existe. A tela mostra o <b>link</b>: mande-o à mãe pelo WhatsApp. <b>Não use Tentar de novo.</b></li>
          <li><b>O bebê já tem um agendamento ativo:</b> a tela avisa e trava. Use o botão <b>📅 Reagendar</b> do próprio agendamento na agenda para trocar o horário (veja o capítulo seguinte).</li>
          <li>Na planilha, a linha nova mostra seu e-mail na coluna <b>agendadoPor</b>, no lugar do nome genérico de antes.</li>
        </ul>
      `,
    },
    {
      id: 'reagendar',
      titulo: 'Reagendar uma Primeira Experiência',
      desde: '3.27',
      html: `
        <p>O botão <b>📅 Reagendar</b> aparece em cada agendamento da agenda (Hoje, Semana e Mês) <b>enquanto a criança ainda não veio</b> e o agendamento tem identidade na planilha. Ele troca o horário da Primeira Experiência: cria a linha nova, encerra a antiga e cuida do PIX da PE sozinho.</p>
        <ol>
          <li>Clique em <b>📅 Reagendar</b>. A janela mostra o horário de agora.</li>
          <li><b>Escolha o novo horário</b> na grade da turma, como no ➕ Agendar: primeiro o dia e a hora, depois a data. A turma já vem escolhida e pode ser trocada.</li>
          <li><b>A PE:</b>
            <ul>
              <li>Se a PE <b>já está paga</b>, o pagamento acompanha o novo horário e <b>nada é cobrado de novo</b>. A janela só avisa; você não escolhe nada.</li>
              <li>Se a PE foi <b>enviada por PIX à mão</b> ou está <b>dispensada</b>, continua do mesmo jeito.</li>
              <li>Se ainda <b>falta pagar</b> (PIX gerado ou esperando), você escolhe, <b>sem opção marcada de início</b>: gerar um PIX novo pelo provedor (o PIX atual é cancelado no Mercado Pago e as mensagens do PIX novo saem à mãe), mandar a chave PIX da unidade (o sistema manda a chave e o valor à mãe e você confere o comprovante), dizer que o PIX já foi enviado (o atual também é cancelado), ou dizer que ela não vai pagar (exige justificativa).</li>
            </ul>
          </li>
          <li>Clique em <b>Revisar e confirmar</b>, confira o resumo e clique em <b>✅ Confirmar e reagendar</b>. Reagendar cria uma linha e encerra outra, e a tela não desfaz.</li>
        </ol>
        <h3>Se algo der errado</h3>
        <ul>
          <li><b>"A linha NÃO entrou na planilha":</b> o novo horário está salvo no CRM, mas a planilha não recebeu a linha, e a antiga ainda não foi encerrada. Clique em <b>🔁 Tentar de novo</b>. <b>Não reagende de novo.</b></li>
          <li><b>"O PIX ANTIGO não pôde ser cancelado":</b> nenhum PIX novo foi gerado e a linha antiga continua aberta, porque a mãe poderia pagar o antigo. Clique em <b>🔁 Tentar de novo</b>; se continuar, avise o Michel.</li>
          <li><b>"O PIX novo NÃO foi gerado":</b> o horário e a linha estão salvos, só o PIX não saiu. Clique em <b>🔁 Tentar de novo</b>: não cobra duas vezes.</li>
          <li><b>"O agendamento mostrado não é mais o ativo":</b> alguém já reagendou ou a criança já veio. A agenda é recarregada; confira e tente de novo se ainda fizer sentido.</li>
          <li><b>Se o sistema pedir o e-mail da mãe</b> para gerar o PIX, volte e preencha o campo de e-mail.</li>
          <li>Erro de conexão: o pedido fica na janela, com tudo o que você escolheu. Clique em Confirmar de novo: o sistema reconhece que é o mesmo pedido.</li>
        </ul>
      `,
    },
    {
      id: 'feriados',
      titulo: 'Feriados e recesso: dias sem Primeira Experiência',
      desde: '3.91',
      html: `
        <p>Nos feriados e no recesso da unidade (férias coletivas) não se marca Primeira Experiência. O cadastro fica na aba <b>⚙️ Configuração</b>, seção <b>Feriados e recesso</b> (grupo Unidade).</p>
        <h4>Cadastrar</h4>
        <ol>
          <li>Na primeira vez, a seção já abre com os <b>feriados nacionais</b>. Confira e clique em <b>💾 Salvar</b>: até o primeiro Salvar, nada é conferido.</li>
          <li>Para um feriado estadual ou municipal, clique em <b>Adicionar</b> e preencha o nome e a abrangência.</li>
          <li>Escolha a <b>repetição</b>:
            <ul>
              <li><b>Todo ano na mesma data</b>: preencha o dia e o mês (ex.: <code>10/12</code>).</li>
              <li><b>Pela Páscoa</b>: preencha quantos dias antes (número negativo) ou depois da Páscoa. Ex.: Sexta-feira Santa = −2, Corpus Christi = 60. O sistema calcula a data de cada ano.</li>
              <li><b>Só uma vez</b>: preencha a data.</li>
            </ul>
          </li>
          <li>Para o <b>recesso</b>, preencha o nome, o início e o fim. Os dois dias entram no recesso.</li>
          <li>Ponto facultativo não fecha a unidade: não o cadastre.</li>
        </ol>
        <h4>O que muda no dia a dia</h4>
        <ul>
          <li>No <b>➕ Agendar</b> e no <b>📅 Reagendar</b>, as datas fechadas não aparecem. Uma nota diz qual data saiu e por quê.</li>
          <li>O servidor recusa o dia fechado, inclusive quando a Alice agenda. Ela recebe o motivo e oferece outra data à mãe.</li>
          <li>Uma PE já marcada num dia que depois fechou mostra <b>Dia fechado</b> na agenda. Ao entrar no CRM, um aviso lista essas PEs: ligue para a família e reagende.</li>
          <li>Se o cadastro não estiver salvo ou tiver erro, o agendamento continua sem conferir feriados, e a tela avisa.</li>
        </ul>
      `,
    },
    {
      id: 'fechou',
      titulo: 'Marcar fechou: a mensagem que a família recebe',
      desde: '3.12',
      html: `
        <p>Ao clicar em <b>Marcar fechou</b>, abre uma janela com a mensagem de boas-vindas numa caixa que você pode <b>editar</b>. Ela substitui a mensagem manual que a equipe mandava com o app Tecnofit, e só sai pela Alice quando você escolhe:</p>
        <ul>
          <li><b>✅ Marcar e enviar</b>: marca o Fechou e envia o texto que está na caixa (editado ou não).</li>
          <li><b>☑️ Só marcar, sem mensagem</b>: marca o Fechou e não manda nada.</li>
          <li><b>Cancelar</b>: não marca nada.</li>
        </ul>
        <p><b>Plano e valor fechados.</b> A janela sempre pede três coisas, e os botões de marcar só funcionam depois delas:</p>
        <ol>
          <li><b>Plano fechado</b>: o plano e a frequência da tabela, <b>Outro plano ou valor</b> ou <b>Cortesia (R$ 0)</b>.</li>
          <li><b>Valor total do contrato</b>: já vem preenchido com o total no cartão da última proposta, com o desconto dela. A linha abaixo do campo mostra também o total no PIX. Se a família aceitou o plano online, vem o valor do aceite. Sem proposta, vem o valor da tabela. Corrija se a família fechou outro valor. Em "Outro plano ou valor", digite o total. Cortesia não tem valor.</li>
          <li><b>Confirmo</b>: marque a caixa depois de conferir o plano e o valor. Se você mudar um dos dois, confirme de novo.</li>
        </ol>
        <p>O valor <b>não é enviado para a família</b>. Ele é importante para ficar tudo certo no CRM e nos controles: alimenta a receita e o ROAS do Dashboard, que só aparecem com a permissão de marketing.</p>
        <p><b>O Fechou também pode ser marcado sozinho.</b> Quando a família aceita o plano na página de planos e o PIX do plano é pago, o sistema marca o Fechou e manda a mensagem de boas-vindas padrão, sem esta janela. O plano e o valor são os do aceite. No histórico, a origem aparece como "Pagamento online (PIX do plano)".</p>
        <p>Se a janela não conseguir carregar o texto, o Fechou <b>não é marcado</b> e a tela avisa: tente de novo. Se o envio automático estiver desligado, a janela avisa e oferece <b>📲 Abrir no WhatsApp Web com este texto</b>; marcar então não manda mensagem.</p>
        <p>A mensagem só sai <b>uma vez</b>, no momento em que o agendamento passa de "não fechou" para "fechou": clicar de novo, ou a planilha reenviar a linha, não repete a mensagem (nem a editada).</p>
        <p>O texto da mensagem e a frase de cada turma ficam na aba ⚙️ Configuração, em <b>CRM → Mensagens às famílias</b>. A janela mostra o texto já montado para a família.</p>
        <ul>
          <li>A mensagem usa só o <b>primeiro nome</b> da mãe e do bebê.</li>
          <li>Se faltar um dado (nome da mãe, turma), a linha que usa esse dado sai inteira, em vez de sair quebrada. Sem sexo do bebê, as frases saem sem artigo.</li>
          <li>Sem o texto salvo na ⚙️, a janela avisa que a mensagem não está configurada e oferece marcar o Fechou sem mensagem. O plano, o valor e a confirmação continuam obrigatórios.</li>
          <li><b>Antes de clicar em Fechou, confira se a família já passou o e-mail do cadastro do app</b>: a mensagem diz "use o mesmo e-mail que você passou pra gente".</li>
          <li>O envio depende de uma chave de liberação no servidor. Se estiver desligada ou falhar, a tela avisa "A mensagem automática no WhatsApp não saiu." com o link <b>Enviar pelo WhatsApp</b> (o WhatsApp Web com o texto que você revisou), e o Fechou fica registrado do mesmo jeito.</li>
          <li>No ambiente de testes (homologação) a mensagem nunca vai para a família: vai para um número de teste, com o prefixo "[HML]".</li>
        </ul>
        <div class="aviso aviso-info"><b>Atenção:</b> mensagem enviada não tem como ser desfeita. Clique em Marcar fechou só quando a matrícula está de fato fechada.</div>
      `,
    },
    {
      id: 'desfazer',
      titulo: 'Desfazer presença e fechou',
      desde: '3.37',
      html: `
        <p>Marcou presença ou fechou no agendamento errado? O botão <b>↩️ Desfazer</b> fica no canto de baixo, à direita, da grade de botões e desfaz o último passo marcado: o Fechou, ou a presença quando não há Fechou. Quem <b>não</b> tem a permissão vê o botão apagado: peça ao Michel, que define quem pode.</p>
        <ul>
          <li>O botão só funciona em agendamento com identificação (os criados pelo CRM ou pela Alice). Nos antigos, sem identificação, a correção é na planilha.</li>
          <li>Para desfazer a presença de quem já fechou, <b>desfaça o Fechou primeiro</b>: não existe fechou sem presença.</li>
          <li>Desfazer o Fechou <b>não</b> desfaz a presença que o Fechou marcou junto. Se a família não veio, clique no ↩️ Desfazer de novo.</li>
          <li>Desfazer a presença devolve a conversa do WhatsApp para a Alice, a menos que outro agendamento da família já tenha presença. Desfazer o Fechou não muda quem atende.</li>
          <li>A tela pede confirmação e diz o que <b>não</b> volta. Ao confirmar, a marca some do CRM e a célula da planilha (V ou X) é desmarcada. Fica registrado quem desfez e quando, no histórico de alterações do lead.</li>
        </ul>
        <div class="aviso aviso-info"><b>O que o desfazer NÃO faz:</b><ul>
          <li><b>Mensagem já enviada continua entregue.</b> A boas-vindas do Fechou e a proposta da presença já chegaram à família; desfazer não apaga nem reenvia nada.</li>
          <li><b>Não mexe na recuperação.</b> Se o lead estava travado, a comissão deixa de contar quando o Fechou é desfeito: é o efeito esperado de um clique errado, mas confira antes.</li>
        </ul></div>
        <div class="aviso aviso-info"><b>Marcou o Fechou de novo?</b> A janela da mensagem avisa quando a boas-vindas <b>já foi enviada</b> para aquela família e abre com "Só marcar" em foco, para ela não receber a mensagem duas vezes. A decisão continua sendo sua. O aviso só enxerga o que o CRM enviou: se você mandou a boas-vindas por fora (WhatsApp Web, ou antes do histórico existir), ele não aparece.</div>
        <div class="aviso aviso-info"><b>Aviso "não atualizou a planilha":</b> se a célula não for desmarcada, a planilha pode devolver a marca ao CRM em até cerca de 30 minutos. Desmarque a célula V ou X à mão.</div>
      `,
    },
    {
      id: 'corrigir-dados',
      titulo: 'Corrigir dados da família',
      desde: '3.39',
      html: `
        <p>Digitou o nome, o e-mail ou a data de nascimento errado? No detalhe do lead, clique em <b>✏️ Corrigir dados</b> no card do bebê. A janela abre com os dados atuais; altere só o que está errado e clique em <b>Revisar correção</b>. A tela mostra cada campo como <i>antes → depois</i>: confira e clique em <b>Confirmar e gravar</b> (ou em <b>Voltar e editar</b> para ajustar). Nada é gravado antes da confirmação.</p>
        <ul>
          <li><b>O que se corrige aqui:</b> nome e e-mail da mãe, como chegou até nós, e nome, nascimento, sexo, alergia e prematuro do bebê. Os dados obrigatórios não podem ficar vazios.</li>
          <li><b>O que não se corrige aqui:</b> data, hora e turma (use <b>📅 Reagendar</b>) e telefone (use <b>📞 Corrigir telefone</b>, na seção abaixo).</li>
          <li><b>Nome do bebê:</b> vale para <b>todos os agendamentos dele</b>, na planilha também, e a Alice passa a reconhecer o bebê pelo nome novo. Use o nome completo. Se já existe outro bebê com esse nome na família, o sistema recusa.</li>
          <li>A correção vale para <b>todos os agendamentos</b> da família (e do bebê) na planilha, não só o da linha aberta. Fica registrado quem corrigiu e qual campo, sem guardar o valor.</li>
          <li>O botão só aparece em agendamento com identificação. Nos antigos, sem identificação, a correção é na planilha.</li>
          <li><b>PE marcada paga à mão com valor errado?</b> Use <b>✏️ Corrigir PE paga</b> na linha. PE confirmada pelo Mercado Pago não se corrige.</li>
        </ul>
        <div class="aviso aviso-info"><b>Aviso "não atualizou a planilha":</b> se aparecer, a correção ficou no CRM mas a planilha não recebeu. Corrija a célula na planilha também, senão ela devolve o dado errado em até cerca de 30 minutos.</div>
      `,
    },
    {
      id: 'corrigir-telefone',
      titulo: 'Corrigir o telefone da família',
      desde: '3.61',
      html: `
        <p>Digitou o telefone errado? No detalhe do lead, clique em <b>📞 Corrigir telefone</b>. A janela mostra o telefone atual. Digite o certo, com DDD, e clique em <b>📞 Corrigir telefone</b> na janela. Toda a equipe pode corrigir.</p>
        <ul>
          <li><b>O que muda:</b> a ficha passa para o número novo, com os agendamentos, os bebês, as mensagens, as propostas e o histórico. A planilha recebe o número novo em todas as linhas da família.</li>
          <li><b>O número já é de outra família:</b> a tela mostra o nome do responsável e dos bebês dessa família e pergunta se é a mesma. <b>Sim</b> une as duas fichas, como o 🔗 Unir. <b>Não</b> volta para você digitar outro número.</li>
          <li><b>A conversa do WhatsApp não muda:</b> a Alice continua achando a família pela conversa.</li>
          <li><b>O número antigo deixa de valer:</b> uma busca pelo número errado não acha mais a família.</li>
          <li>O Histórico de alterações registra <b>Telefone corrigido</b> e quem corrigiu, sem os números.</li>
        </ul>
        <div class="aviso aviso-info"><b>Quando a tela recusa:</b> o número é inválido ou igual ao atual; uma linha antiga está sem identificação (corrija na planilha); ou a planilha não aceitou a alteração (nada muda; tente de novo).</div>
      `,
    },
    {
      id: 'bebe-de-outra-familia',
      titulo: 'Bebê de outra família: selo e mover',
      desde: '3.101',
      html: `
        <p>A mãe agenda a Primeira Experiência de uma criança que não é dela, por exemplo a de uma amiga. Se essa criança fecha, a comissão não pode contar como fechamento do lead da mãe. Há duas ferramentas no detalhe do lead. Só aparecem para quem o perfil de acesso autoriza (hoje, o Michel e a conta do estúdio).</p>
        <ul>
          <li><b>🏷️ De outra família</b> (no agendamento): marca à mão que aquele agendamento é de outra família. O agendamento ganha a etiqueta <b>De outra família</b> e o Fechou dele não conta na comissão de lead travado. <b>🏷️ Tirar o selo</b> desfaz. O selo vale só para aquele agendamento e acompanha o reagendamento.</li>
          <li><b>👪 Mover para outra família</b> (no bebê): leva o bebê e TODOS os agendamentos dele para a ficha da outra família. Digite o telefone dela. Se ele já é de uma família, a tela mostra o responsável e os bebês e pergunta <b>É esta família?</b>. <b>Sim</b> move. <b>Não</b> volta para você digitar outro número. Se o número é novo, a tela pede nome, e-mail e "como chegou" da nova família.</li>
        </ul>
        <ul>
          <li><b>O que vai junto:</b> presença, Fechou, pagamento da PE, anotações pós-PE, e as mensagens, o histórico e as propostas daquele bebê. As linhas da planilha ganham o telefone e os dados da outra família.</li>
          <li><b>O que fica na mãe:</b> a conversa do WhatsApp dela, o Lead travado e os outros bebês. A conversa da mãe nunca passa para a outra família.</li>
          <li><b>O selo some ao mover:</b> na ficha certa, o Fechou conta normalmente.</li>
          <li>O Histórico de alterações registra <b>Bebê movido para outra família</b> na ficha de origem e <b>Bebê recebido de outra família</b> na de destino, só com a contagem de agendamentos.</li>
          <li><b>Não dá para desfazer pela tela.</b> Confira o telefone antes de confirmar.</li>
        </ul>
        <div class="aviso aviso-info"><b>Quando a tela recusa:</b> o telefone é o da própria família; o mesmo bebê tem agendamento ativo nas duas fichas (cancele ou reagende um antes); uma linha antiga está sem identificação (use a planilha); ou a planilha não aceitou a alteração (nada muda; tente de novo).</div>
        <div class="aviso aviso-info"><b>Limite conhecido:</b> se a mãe pedir pela Alice para remarcar a criança que você moveu, a Alice não acha o bebê na ficha dela e cria um agendamento novo ali. Avise a equipe quando mover.</div>
      `,
    },
    {
      id: 'unir-familias',
      titulo: 'Unir duas fichas da mesma família',
      desde: '3.43',
      html: `
        <p>A mesma mãe aparece em <b>duas fichas</b>? Acontece quando o número foi escrito com e sem o 9º dígito: a Alice cadastra uma ficha e a equipe, outra. No detalhe de uma delas, clique em <b>🔗 Unir a outra família</b>. O botão só aparece para quem o perfil de acesso autoriza (hoje, o Michel e a conta do estúdio).</p>
        <ol>
          <li>A tela procura sozinha pelo telefone da ficha aberta. Clique na <b>outra</b> ficha da lista (se ela não apareceu, mude o texto e clique em <b>Procurar</b>).</li>
          <li>A tela mostra <b>✅ Fica</b> e <b>🗑️ Desaparece</b>. Por padrão fica a ficha da Alice (a que tem conversa do WhatsApp). O botão <b>⇄ Inverter</b> troca os papéis. A conversa do WhatsApp da ficha que desaparece não se perde: a ficha que fica a recebe ou, se já tem outra, guarda a dela como conversa anterior, e a Alice continua achando a família. A tela avisa quando isso acontece.</li>
          <li>Confira e clique em <b>🔗 Unir as famílias</b>. Nada muda antes desse clique.</li>
        </ol>
        <ul>
          <li><b>O que entra na ficha que fica:</b> agendamentos, bebês, mensagens enviadas, propostas e o histórico de quem mexeu. Se o bebê é o mesmo nas duas, os dados dele se completam.</li>
          <li><b>De onde veio cada coisa:</b> no Histórico de alterações, a linha <b>Duas famílias unidas</b> diz de qual ficha a família veio: o nome do responsável, se era só conversa do WhatsApp ou tinha telefone, e quantos bebês, agendamentos e propostas ela tinha. O que veio dela aparece com a etiqueta <b>Migrado</b> no Histórico, nas Comunicações e nas Propostas <small>(desde a versão 3.61)</small>.</li>
          <li><b>O que vale:</b> nome, e-mail e "como chegou" da ficha que <b>fica</b>. Os da outra só entram se a que fica estiver com o campo vazio.</li>
          <li><b>Lead travado:</b> se qualquer uma das fichas estava travada, a união fica travada (a comissão não se perde).</li>
          <li><b>A planilha acompanha:</b> as linhas da ficha antiga ganham o telefone e os dados da ficha que fica, para a planilha não recriar a ficha antiga.</li>
          <li><b>Não dá para desfazer pela tela.</b> Confira antes de confirmar.</li>
        </ul>
        <div class="aviso aviso-info"><b>Quando a tela recusa:</b> a ficha que fica não tem telefone (inverta); o mesmo bebê tem agendamento ativo nas duas (cancele ou reagende um deles antes); uma linha antiga está sem identificação; ou a planilha não aceitou a alteração (nada é unido; tente de novo).</div>
      `,
    },
    {
      id: 'proposta',
      titulo: 'Aba 📋 Propostas',
      desde: '3.55',
      html: `
        <p>É o formulário da proposta de planos, dentro do CRM. Ele grava a proposta pelo servidor: o servidor confere os campos e calcula preço e texto. A tela só mostra o erro debaixo do campo errado.</p>
        <ol>
          <li>A aba abre na lista das propostas que você gerou. Para gerar uma proposta, ache a família na aba 🔎 Buscar e use <b>📄 Gerar proposta</b> no detalhe do lead (ou <b>Editar a proposta</b> na agenda). O formulário abre como painel desta aba, já preenchido.</li>
          <li>Ajuste o que precisar nos cartões <b>Família</b>, <b>O link</b>, <b>Desconto especial</b> e <b>Itens extras</b>. Tipo, sexo, plano em destaque e validade são botões: toque na opção. O que você digitou nunca é trocado pelo preenchimento automático.</li>
          <li>Confira o resumo <b>A família vai ver</b>, ao lado. Ele descreve o que você escolheu e mostra os <b>valores</b> de cada plano, por frequência: o que a família vai ver, no cartão e no PIX, com o preço cheio riscado quando há desconto. Os valores mudam na hora quando você muda o tipo, a PE, o desconto ou a avulsa. O link gravado é sempre o do servidor.</li>
          <li>Clique em <b>✨ Gerar link</b>. Se um campo estiver errado, o erro aparece debaixo dele e nada é gravado. Corrija e gere de novo.</li>
          <li>Abre a janela com o texto da mensagem. Edite o texto, se quiser, e clique em <b>📤 Enviar pela Alice</b>. Nada sai sozinho. Se a Alice não mandar, use <b>📲 Abrir no WhatsApp Web</b>.</li>
        </ol>
        <h4>Campanhas de desconto</h4>
        <p>No cartão <b>Desconto especial</b>, cada campanha em vigor hoje aparece como um botão 🛍️ com o nome, o % e os planos. Marque o botão para preencher o desconto da campanha. Desmarque para limpar o desconto. Se você mudar o %, onde o % vale ou os planos, o botão se desmarca, porque o desconto já não é o da campanha. O motivo continua o que está no campo. Só a campanha em vigor aparece: as campanhas moram na aba ⚙️ Configuração, seção <b>Campanhas de desconto</b>. O desconto fica gravado no link: mudar a campanha depois não muda o link já enviado.</p>
        <p>Gerar duas vezes seguidas no mesmo clique não cria duas propostas. Sem lead cadastrado a tela avisa e não gera: cadastre a família em ➕ Agendar e abra a proposta a partir dela.</p>
        <h4>Lista de propostas</h4>
        <p><b>📋 Propostas</b> lista as propostas que você gerou, da mais nova para a mais antiga. A proposta gerada por outra pessoa só aparece para quem pode ver as de toda a equipe (Dono e Gestor): essa pessoa vê os botões <b>As minhas</b> e <b>De toda a equipe</b>, e a lista diz quem gerou cada uma. No formulário, o botão <b>← Propostas</b> leva a esta lista.</p>
        <ul>
          <li>Escolha o período: <b>Todas</b>, <b>Hoje</b>, <b>7 dias</b>, <b>30 dias</b> ou <b>Escolher período</b> (datas de e até).</li>
          <li>Use <b>Buscar por nome</b> para achar a mãe ou o bebê na lista. A busca ignora acento e maiúscula.</li>
          <li>A coluna <b>Abriu o link</b> mostra quantas vezes a família abriu a proposta. <b>Venceu</b> aparece quando o link não vale mais.</li>
          <li><b>Abrir</b> mostra a página da família. <b>Copiar link</b> copia o link para você colar onde precisar.</li>
        </ul>
      `,
    },
    {
      id: 'configuracao',
      titulo: 'Aba ⚙️ Configuração',
      desde: '3.55',
      html: `
        <p>Só aparece para quem tem a permissão. Para liberar outra pessoa, fale com o Michel. O selo <b>PROD</b> ou <b>HML</b> no topo mostra qual ambiente você está editando.</p>
        <ol>
          <li>Escolha a seção no menu. Em <b>Página dos planos</b>: Planos e preços, Campanhas de desconto, Mensagens, Perguntas frequentes e Termos do aceite. Em <b>Unidade</b>: Dados da unidade, Turmas, Horários e Feriados e recesso. Na seção <b>Turmas</b>, cada turma tem código, nome, idade e a <b>faixa de idade em meses</b> (de, inclusive; até, exclusive; sem sobrepor outra turma). O <b>código</b> da turma não muda depois de salvo. A lista de turmas vale para o ➕ Agendar, o 📅 Reagendar, a proposta, os Horários e o link da planilha. A turma salva vale na hora para você; quem já estava com o CRM aberto em outro computador precisa recarregar a página. Em <b>CRM</b>: Dashboard e metas, Avisos à equipe, Regras do CRM, Cadastro no Agendar, Mensagens programadas, Mensagens às famílias e Mensagens à equipe.</li>
          <li>Clique no título de um grupo (ou na seta ▸) para abrir. Os grupos da seção abrem fechados, só com o título. Em Horários, Perguntas frequentes e Turmas, cada item é um grupo. Todo item de uma lista (uma pergunta, um feriado, um dia) mostra o nome dele e o 🗑 Remover no título. Clique de novo para fechar. Um grupo com alteração não salva, de um Restaurar por exemplo, abre sozinho.</li>
          <li>Na dúvida sobre um campo, ponha o mouse no ícone <b>(i)</b> ao lado do título, ou toque nele no celular. A explicação diz para que serve o campo e onde ele aparece. Toque de novo, ou fora, para fechar.</li>
          <li>Edite os campos. O campo alterado fica destacado e mostra o valor de antes.</li>
          <li>Confira a barra no rodapé: ela diz quantas alterações ainda não foram salvas. <b>Descartar</b> volta tudo ao que está gravado.</li>
          <li>Clique em <b>💾 Salvar</b>. O servidor confere tudo. Se um valor estiver errado, o grupo dele abre, o erro aparece debaixo do campo e nada é gravado.</li>
        </ol>
        <h4>Planos e preços: desconto do PIX</h4>
        <p>O campo <b>Desconto do PIX</b> guarda o % de desconto à vista no PIX (um número inteiro de 5 a 99: o PIX não fica abaixo do desconto do primeiro dia). Ele vale sem deploy: muda o botão PIX, as notas do PIX e a mensagem do WhatsApp da página dos planos, e decide quando um desconto especial vence o PIX. Os links já enviados guardam o % da hora em que foram gerados. Sem ele, a página dos planos não abre e o Salvar recusa. Nos textos de Mensagens (<b>pixNote</b>, <b>pagPixComOff</b> e <b>pagNote</b>), escreva <b>[pct]</b> no lugar do número.</p>
        <h4>Planos e preços: conferência do PIX</h4>
        <p>Cada frequência mostra se o <b>Total no PIX</b> bate com parcelas × parcela − o % do Desconto do PIX. Se não bate, a linha mostra o valor esperado. É só um aviso: o Salvar grava o valor que você digitou, e a família vê esse valor. Ao mudar o %, confira o Total no PIX de cada frequência.</p>
        <h4>Dados da unidade: recebedor, chave PIX e CNPJ</h4>
        <p>O <b>recebedor do PIX</b> é a razão social da empresa que recebe. A família o lê nas mensagens do PIX ("O pagamento será para …") e no aceite online do plano, ao lado do CNPJ. A <b>chave PIX</b> é para onde a família paga no modo chave PIX, e pode ser CNPJ, CPF, e-mail, telefone ou chave aleatória. O <b>CNPJ</b> aparece no aceite online do plano, no site e na política de privacidade. A chave e o CNPJ podem ter o mesmo valor, mas são campos separados, porque a chave pode ser outra. O (i) de cada campo explica os detalhes.</p>
        <h4>Mensagens: grupos, busca e prévia</h4>
        <p>Os textos ficam em grupos (Topo da página, Mensagem do WhatsApp, Aceite online e outros). Use <b>Buscar um texto</b> para achar pelo nome ou pelo conteúdo. Os botões <b>Inserir</b> põem a variável no ponto do cursor. Ao lado, a <b>Prévia</b> mostra o texto em que você está, com o exemplo da mãe Ana e do bebê Pedro.</p>
        <h4>Avisos à equipe: quem recebe cada aviso</h4>
        <p>Cada aviso tem a sua lista de números: PIX da Primeira Experiência que falhou, atendimento passado para humano, aceite online e pagamento do plano. O país é fixo (Brasil, +55): digite o DDD numa caixa e o número na outra. A caixa do número põe o hífen sozinha (0000-0000 ou 00000-0000). Número sem DDD ou com menos de 8 dígitos, o Salvar recusa. As listas do resumo da agenda e das falhas da rotina usam a mesma caixa. Um número pode estar em várias listas. Lista vazia = aquele aviso não sai para ninguém <small>(desde a versão 3.61)</small>.</p>
        <p>Duas listas são da rotina automática que substitui o Make: <b>Resumo da agenda e lista de amanhã</b> recebe o resumo de status e a lista dos agendamentos de amanhã, nos horários de <b>Mensagens programadas</b>. Sem agendamento, a mensagem não sai. <b>Confirmação D-1 ou pesquisa que não saiu</b> recebe o nome da família e a mensagem pronta, para a equipe mandar à mão <small>(desde a versão 3.68)</small>.</p>
        <h4>Mensagens programadas: textos e horários da rotina automática</h4>
        <p>Em <b>CRM → Mensagens programadas</b> ficam os textos da confirmação D-1 e da pesquisa pós-PE e o horário de cada mensagem da rotina automática.</p>
        <ul>
          <li><b>Horários</b>: hora cheia de Londrina, de 0 a 23. Cada mensagem aceita mais de uma hora (o resumo de status sai às 10h e às 17h). Sem hora, a mensagem não sai. A mudança vale a partir da próxima hora cheia.</li>
          <li><b>Textos</b>: a confirmação D-1 tem dois textos. Um é para a PE paga ou dispensada. O outro é para o PIX da PE ainda não pago. O link do formulário da pesquisa vai escrito no próprio texto.</li>
          <li><b>Variáveis</b>: [responsavel] e [bebe] (primeiros nomes), [dia] (dia da semana), [data] (dd/mm), [hora], [turma]. O gênero sai do sexo do bebê: [artigo] vira a/o, [do] vira da/do e [pequeno] vira pequena/pequeno. A pesquisa não tem dia, data, hora nem turma. Os botões <b>Inserir</b> debaixo de cada texto põem a variável no ponto do cursor. Variável escrita errada, o Salvar recusa.</li>
          <li>Na primeira vez, a seção abre com os textos e horários atuais, ainda <b>não salvos</b>. Confira e clique em <b>💾 Salvar</b>. Sem salvar, a rotina automática não manda nada e avisa a lista de falhas uma vez por dia.</li>
          <li>Hoje a rotina automática roda só em HML. Em produção as mensagens ainda saem pelo Make, até a troca (issue #707). Até lá, não mude os textos de produção: a mudança não chega às famílias e faz a conferência diária com a planilha acusar diferença.</li>
        </ul>
        <h4>Campanhas de desconto</h4>
        <p>Cada campanha tem código, nome, % de desconto, onde o % vale (<b>todas</b> = todas as parcelas; <b>primeira_parcela</b> = só na 1ª), planos (anual, semestral, trimestral), início e fim. Fim vazio = vale a partir do início. No dia entre o início e o fim (os dois contam), a campanha aparece como atalho no formulário da proposta. O nome vai no link como motivo do desconto. Sem campanha cadastrada, nenhum atalho aparece.</p>
        <h4>Regras do CRM</h4>
        <p>Guarda as regras que antes ficavam no código: a <b>janela dos leads frios</b> (de quantos dias até quantos dias atrás um lead entra na aba Recuperar), o <b>valor máximo da PE</b>, a <b>data em que a PE passou a ser cobrada</b> e o <b>tamanho do motivo</b> da PE paga à mão. Sem esta seção preenchida, a aba Recuperar, a agenda e a PE paga à mão mostram erro em vez de usar um valor inventado.</p>
        <ul>
          <li><b>Janela dos frios:</b> ao mudar um dos dois números, aparece um aviso. A janela decide quais leads podem ser travados, e lead travado que fecha dobra a comissão. Combine com a equipe antes de salvar.</li>
          <li><b>Valor máximo da PE:</b> precisa ser maior ou igual ao valor padrão e às ofertas da PE em <b>Planos e preços</b>. Se for menor, o Salvar recusa e mostra o motivo.</li>
        </ul>
        <h4>Mensagens às famílias</h4>
        <p>Em <b>CRM → Mensagens às famílias</b> ficam os textos que a família recebe pela Alice fora da rotina automática:</p>
        <ul>
          <li><b>Boas-vindas do Fechou</b> e a <b>frase de cada turma</b>, que entra no lugar de [fraseTurma]. Turma nova: adicione a frase com o código da seção Turmas. Código errado ou turma que saiu: use o 🗑 Remover da frase.</li>
          <li><b>PIX da Primeira Experiência</b>: a mensagem com o link e a do recebedor.</li>
          <li><b>Pagamento confirmado</b>: o endereço vem de [endereco], que sai de Dados da unidade.</li>
          <li><b>Imprevisto</b>: a mensagem à família quando o PIX não sai por problema nosso.</li>
          <li><b>Variáveis</b>: cada texto mostra as suas no rótulo. [responsavel] é o primeiro nome da mãe. [artigo] vira a/o e [do] vira da/do, pelo sexo do bebê. A linha com um dado que falta sai inteira. Variável escrita errada, o Salvar recusa.</li>
          <li>Sem o doc salvo, nada destas mensagens sai, e o PIX da PE não é gerado. Por isso o doc é criado antes de subir a versão.</li>
        </ul>
        <h4>Mensagens à equipe</h4>
        <p>Em <b>CRM → Mensagens à equipe</b> fica o texto do que a equipe recebe pelo WhatsApp. Os números de quem recebe ficam em <b>Avisos à equipe</b>.</p>
        <ul>
          <li><b>Resumo de status e lista de amanhã</b>: o título, a linha de cada dia, a linha de cada turma e o bloco de cada agendamento.</li>
          <li><b>Avisos de atendimento, aceite e plano</b>: atendimento passado para humano, aceite online e plano pago.</li>
          <li><b>Avisos de falha</b>: PIX que não saiu, rotina automática e leitura dos anúncios.</li>
          <li><b>Variáveis</b>: cada texto mostra as suas. Nos avisos, um dado que falta vira um travessão (—). Na lista de amanhã, vira o texto do campo de dado que falta. O Salvar recusa variável escrita errada e aviso sem a variável que diz com quem é o problema.</li>
          <li>Sem a seção salva, o resumo e a lista de amanhã não saem. Os avisos saem só com os dados, sem texto.</li>
        </ul>
        <h4>Dados da unidade: site, anúncio e política de privacidade</h4>
        <p>O site (o link da bio), a página do anúncio e a política de privacidade mostram os dados desta seção: nome, cidade, endereço, WhatsApp, Instagram, CNPJ, recebedor e e-mail. O <b>Link do mapa</b> é o botão "Como nos encontrar". Os dois <b>Textos do botão do WhatsApp</b> são a mensagem que a família manda ao tocar no botão: um para o site, outro para o anúncio. Deixe os dois diferentes, para a equipe saber de onde a família veio. Todos são obrigatórios. A mudança vale sem deploy, na próxima vez que a página abrir.</p>
        <h4>Dados da unidade: CNPJ</h4>
        <p>O <b>recebedor do PIX</b> e o <b>CNPJ</b> aparecem para a família junto do PIX do plano, para ela saber para quem vai o pagamento. O Salvar recusa o CNPJ com número errado e grava o CNPJ com pontos, barra e hífen.</p>
        <h4>Tirar uma turma da grade</h4>
        <p>Em <b>Horários</b>, use <b>🗑 Remover</b> na turma e clique em <b>💾 Salvar</b>. A turma fora da grade deixa de receber agendamento, pela tela e pela Alice. A grade precisa de ao menos uma turma.</p>
        <h4>Histórico e Restaurar</h4>
        <p>Cada Salvar guarda no histórico a versão que existia <b>antes</b> dele. <b>↩️ Restaurar</b> só carrega aquela versão no formulário: nada muda até você clicar em <b>Salvar</b>. O histórico mostra quem salvou e quando.</p>
        <p>Itens de configuração que a tela ainda não conhece não são apagados ao salvar.</p>
      `,
    },
    {
      id: 'marketing',
      titulo: 'Aba 📣 Marketing',
      desde: '3.100',
      html: `
        <p>A subaba <b>📸 Fila de posts</b> da aba 📣 Marketing é a fila de posts do Instagram, a mesma da planilha <b>BGL · Fila de Posts</b>. A aba inteira só aparece para quem tem a permissão de marketing. Para liberar outra pessoa, fale com o Michel. A outra subaba é a <b>💰 Custos</b> (seção Marketing: custos).</p>
        <h4>Os blocos</h4>
        <ul>
          <li><b>🔧 Precisa de ação</b>: post bloqueado (falta algo, por exemplo a arte do Canva), com erro na publicação ou atrasado.</li>
          <li><b>✅ Para aprovar</b>: post pendente ou com ajuste pedido.</li>
          <li><b>🗓️ Vai sair</b>: post aprovado, esperando o horário.</li>
          <li><b>📚 Últimos 30 dias</b>: os já publicados e os descartados, só para consulta.</li>
        </ul>
        <h4>O que fazer em cada post</h4>
        <ol>
          <li>Abra a <b>Legenda</b> e confira o texto e as mídias.</li>
          <li>Clique em <b>✅ Aprovar</b> para o post sair no horário. O CRM grava quem aprovou.</li>
          <li>Use <b>✏️ Pedir ajuste</b> para escrever o que precisa mudar.</li>
          <li>Use <b>↩️ Voltar a pendente</b> num post bloqueado depois de resolver o que faltava.</li>
          <li>Use <b>🔁 Republicar</b> num post com erro ou atrasado: escolha a nova data e a hora.</li>
          <li>Use <b>🗑️ Descartar</b> para tirar o post da fila. Confirme no segundo botão.</li>
        </ol>
        <h4>A planilha continua valendo</h4>
        <p>O Make ainda publica a partir da planilha. Por isso a aprovação no CRM também grava a coluna Status da planilha. Post novo na planilha entra no CRM pelo botão <b>🔄 Atualizar da planilha</b>. Até o Make sair, a planilha manda: o botão deixa cada post igual à planilha, inclusive o status e o que o Make publicou. Se a planilha não responder, clique em <b>🔄 Atualizar da planilha</b> e confira o post antes de tentar de novo.</p>
        <h4>O ensaio da publicação</h4>
        <p>O bloco <b>🧪 Ensaio da publicação</b>, no fim da página, mostra o que o CRM publicaria em cada janela (9h, 12h e 15h) e compara com o que o Make fez. O CRM não publica nada: quem publica ainda é o Make. O bloco só aparece no ambiente em que o ensaio está ligado.</p>
      `,
    },
    {
      id: 'semana-mes',
      titulo: 'Semana e Mês',
      desde: '3.8',
      html: `
        <h4>Semana</h4>
        <ul>
          <li>De 7 dias atrás até 7 dias à frente, um grupo por dia, com cabeçalho do dia.</li>
          <li>Os dias passados servem para contato e acompanhamento de quem já fez a PE. Os futuros seguem a janela da mensagem das 18h.</li>
          <li>Ao entrar na aba, a tela já rola até hoje e deixa uma faixa do dia anterior à vista: role para cima para ver os dias passados.</li>
          <li>Hoje leva o selo <b>hoje</b>. Os dias passados levam o selo <b>já passou</b> e fundo mais apagado.</li>
          <li>Nada é escondido: quem já fechou continua na lista, com o selo Fechou.</li>
          <li><b>Família que faltou e vai remarcar</b> <small>(desde a versão 3.52)</small>: a linha marcada "reagendar" aparece na Semana e no Mês com o selo <b>A remarcar</b> na coluna Confirmação. Ela só tem 💰 PE paga e 📅 Reagendar e entra na contagem de agendamentos do dia e do mês. A aba Hoje não a mostra. Depois de reagendar, a linha sai e a nova aparece na data nova.</li>
          <li>Colunas: hora, bebê, mãe, turma, telefone, confirmação, PE e as ações. Cada dia é uma tabela de <b>linha fina, como a do Mês</b>, com as colunas alinhadas de um dia para o outro e a coluna dos botões chamada <b>Ações</b>: as ações são 🔍 Detalhe, ✅ Presença, 🤝 Fechou, 📤 Enviar proposta, 💰 PE paga, 📅 Reagendar, 🚫 Cancelar (só enquanto a presença não foi marcada) e 💬 Conversa. Em telas a partir de 1024px cada ação mostra o símbolo <b>e um nome curto</b>, na mesma ordem, e quebra linha quando não cabe: a ação que não vale para a linha não deixa espaço vazio. Entre 600px e 1024px fica só o símbolo, cada um na sua coluna, com o nome ao passar o mouse; a linha inteira acende e o cabeçalho de cada dia fica fixo ao descer (em telas a partir de 1200px).</li>
        </ul>
        <h4>Mês</h4>
        <ul>
          <li>O mês inteiro numa tabela só, com a coluna <b>Data</b> primeiro. As setas <b>◀ ▶</b> trocam o mês.</li>
          <li>Chips de filtro: <b>Compareceu</b>, <b>Fechou</b>, <b>PE paga</b>, <b>Confirmado</b> e <b>Pesquisa enviada</b> (a pesquisa de satisfação já foi enviada; a resposta não aparece).</li>
          <li>Os chips se combinam: a linha precisa atender a todos os chips marcados. O número em cada chip é sempre o total do mês, não do filtro.</li>
          <li>Cada agendamento é <b>uma linha fina</b>, como na planilha, e, em telas a partir de 1024px, cada ação mostra o <b>símbolo e um nome curto</b> (Detalhe, Presença, Fechou, Proposta, PE paga, Reagendar, Cancelar, Conversa). Em telas entre 600px e 1024px fica só o símbolo: passe o mouse (ou use o Tab) sobre o ícone para ler o nome da ação, e cada ação fica sempre na mesma coluna. A partir de 1024px as ações seguem a mesma ordem, sem espaço vazio para a ação que não vale: 🔍 Detalhe, ✅ Presença, 🤝 Fechou, 📤 Enviar proposta, 💰 Marcar PE paga, 📅 Reagendar, 🚫 Cancelar e 💬 Conversa.</li>
          <li>Ao descer a lista, o <b>cabeçalho da tabela fica fixo</b> abaixo das abas (em telas a partir de 1200px; em tela menor a tabela rola para o lado e o cabeçalho não gruda). A linha inteira acende ao passar o mouse. ✅ e 🤝 ainda não marcados aparecem em <b>cinza</b> (e ganham cor ao passar o mouse); ficam <b>verdes e sem clique</b> quando a presença ou o fechamento já foram marcados. Nomes compridos são cortados com reticências; o nome inteiro aparece ao passar o mouse.</li>
          <li>No celular (até 600px) cada agendamento vira um <b>cartão</b>: bebê no título, depois hora, mãe, turma, telefone, confirmação e PE, e embaixo todas as ações com o nome escrito. A tabela não rola para o lado.</li>
        </ul>
      `,
    },
    {
      id: 'resumo',
      titulo: 'Dashboard',
      desde: '3.45',
      html: `
        <p>A aba <b>📊 Dashboard</b> mostra os indicadores do funil da unidade, os mesmos da planilha "Dados de atendimento IA", mais a PE paga <small>(desde a versão 3.59)</small>. Ela só mostra números: não grava nada.</p>
        <h4>Escolher o mês</h4>
        <p><small>(desde a versão 3.64)</small> No topo da aba, o cabeçalho <b>◀ Mês ▶</b> funciona como o da aba 📅 Mês. O <b>◀</b> volta um mês e o <b>▶</b> avança até o mês de hoje. Num mês passado, a coluna do mês se chama <b>Mês escolhido</b>, e o mês anterior e a média de 6 meses contam a partir dele. O mês escolhido no Dashboard não muda o mês da aba 📅 Mês. O quadro do dia mostra sempre o mês de hoje.</p>
        <h4>Dados e Gráfico</h4>
        <p><small>(desde a versão 3.69)</small> Abaixo do cabeçalho do mês ficam duas subabas. <b>📋 Dados</b> mostra os cartões, descritos abaixo. <b>📈 Gráfico</b> mostra a evolução dos meses em volta do mês escolhido, com o mês escolhido em destaque. Trocar de subaba não recarrega os números.</p>
        <p>Cada cartão da subaba <b>📋 Dados</b> tem um minigráfico de linha com os 8 meses até o mês escolhido. O último ponto é o número grande do cartão. O ponto vazado é o mês em andamento. A linha quebra no mês sem número. Nas conversões com meta, uma linha tracejada mostra a meta. Clique no minigráfico para abrir o gráfico grande daquele indicador: numa conversão, só ela fica ligada e a meta aparece; num volume, o gráfico mostra aquele volume. O minigráfico sempre mostra esses 8 meses, qualquer que seja o período escolhido no gráfico grande.</p>
        <p>Escolha o período do gráfico nos botões <b>6 meses</b>, <b>12 meses</b> e <b>No ano</b> (de janeiro até o mês escolhido). O padrão é 12 meses. O período termina no mês escolhido no <b>◀ Mês ▶</b>: voltar um mês desloca o gráfico inteiro um mês para trás. Os gráficos ficam um embaixo do outro.</p>
        <ul>
          <li><b>Conversões mês a mês</b>: uma linha por conversão, cada uma com a sua cor. Toque no nome da conversão para ligar ou desligar a linha. Com uma só ligada, a meta dela aparece como linha tracejada.</li>
          <li><b>Volumes mês a mês</b>: escolha o volume nos botões acima do gráfico. Cada mês é uma coluna, e o número aparece em cima da coluna do mês escolhido.</li>
          <li>Passe o mouse num mês, toque nele no celular ou use a tecla Tab para ver os números do mês. Os números aparecem na faixa acima do gráfico, sem cobrir as linhas. Nas conversões aparecem também os dois números da conta. Nos volumes aparece a diferença contra o mês anterior.</li>
          <li><b>⤢ Expandir</b> abre o gráfico na tela toda. No celular Android, a tela gira para o modo paisagem. No iPhone, o gráfico gira na tela: vire o celular de lado. Toque em <b>Fechar</b> ou use Esc para voltar.</li>
          <li>O mês em andamento aparece <b>vazado</b> (ponto vazio ou coluna clara) e com o selo parcial. Mês sem número não tem ponto: a linha fica interrompida.</li>
          <li>Clique em <b>Ver os números em tabela</b> para ver os números de cada gráfico. Passe o mouse numa linha da tabela para destacar o mês no gráfico, ou num título de coluna para destacar a conversão.</li>
        </ul>
        <h4>Tendência do mês em andamento</h4>
        <p><small>(desde a versão 3.69)</small> No mês de hoje, os cartões mostram se o mês vai bem ou precisa de atenção. O funil muda com a época do ano. Por isso a comparação usa duas referências: o <b>mês anterior</b> e o <b>mesmo mês do ano passado</b>, sempre <b>até o mesmo dia</b>. Exemplo: no dia 14 de dezembro, a comparação é com 1 a 14 de novembro e com 1 a 14 de dezembro do ano passado.</p>
        <ul>
          <li><b>Pelo funil</b> (conversões): quantos o funil espera nesta etapa, a partir do que já aconteceu na etapa anterior, com a taxa de cada referência até o mesmo dia. Exemplo: 120 leads captados × 20% = 24 agendamentos esperados. A linha mostra o real e o esperado de cada referência.</li>
          <li><b>Até hoje</b> (volumes): o número do mês até hoje, ao lado do número de cada referência no mesmo dia.</li>
          <li><b>Previsão do mês</b> (leads, confirmados, comparecimentos e planos fechados): quanto o mês vai ter no fim, se continuar no mesmo ritmo, ao lado do total de cada referência. A previsão só aparece a partir do dia do mês configurado na aba ⚙️.</li>
          <li><b>▲ verde</b> = acima da referência. <b>=</b> = igual. <b>▼ vermelha</b> = abaixo: é a etapa que precisa de atenção.</li>
          <li><b>Pouco volume</b>: a referência é menor que o mínimo configurado na aba ⚙️, e a comparação ainda não diz nada.</li>
          <li>Os dois limites (o mínimo do "pouco volume" e o dia em que a previsão começa) moram na aba ⚙️ Configuração, seção <b>Dashboard e metas</b>, grupo <b>Tendência do mês</b>. Sem eles, a tendência não aparece.</li>
          <li>O mínimo do "pouco volume" pode ser diferente em cada indicador (campos <b>Mínimo por indicador</b>): 7 é pouco para leads captados, mas é a média de planos fechados. Campo vazio usa o mínimo geral.</li>
          <li>As Primeiras Experiências agendadas não têm previsão, porque já contam as PEs marcadas para os próximos dias.</li>
          <li>Antes de 16/04/2026 a Primeira Experiência era gratuita. Por isso a referência desse período não aparece em Agendamento → PE paga.</li>
          <li>O quadro do dia mostra a mesma linha "Pelo funil" em cada conversão.</li>
        </ul>
        <h4>O que cada cartão mostra</h4>
        <ul>
          <li><b>Mês atual</b>: o mês de hoje, ainda em andamento. Ele aparece com o selo <b>parcial</b>, sem seta e sem cor de variação, porque poucos dias não se comparam com um mês fechado <small>(desde a versão 3.52)</small>. Abaixo do selo aparece a tendência do mês, descrita abaixo <small>(desde a versão 3.69)</small>.</li>
          <li><b>Mês anterior</b>: o mês fechado logo antes.</li>
          <li><b>Média 6 meses</b>: a média dos 6 meses fechados mais recentes. O mês atual fica fora da média, porque um mês pela metade a puxaria para baixo.</li>
          <li><b>Meta</b>: aparece só nas conversões que têm meta na aba ⚙️ Configuração, seção <b>Dashboard e metas</b> <small>(desde a versão 3.59)</small>. Conversão sem meta e volumes não mostram meta nem barra. Sem a seção preenchida, nenhuma meta aparece.</li>
          <li>O número do <b>mês atual</b> aparece grande. Mês anterior, média e meta ficam menores.</li>
          <li>Nas conversões com meta, uma <b>barra de 0% a 100%</b> mostra até onde o mês atual chegou. O risco na barra marca a meta. Sem número no mês, a barra fica vazia.</li>
          <li>Num mês fechado, a seta mostra a variação contra o mês anterior: <b>▲</b> verde é alta, <b>▼</b> vermelha é queda. Em todos os indicadores, subir é bom. Nas conversões, a variação vem em pontos percentuais (p.p.).</li>
        </ul>
        <h4>Os indicadores</h4>
        <ul>
          <li><b>Volumes</b>: leads captados, Primeiras Experiências agendadas, agendamentos confirmados (D-1), comparecimentos e planos fechados.</li>
          <li><b>Cada volume conta no mês em que a ação ocorreu</b> <small>(desde a versão 3.64)</small>. Leads captados: no mês da captação. PEs agendadas e comparecimentos: no mês da PE. Agendamentos confirmados (D-1): no mês em que a família confirmou <small>(desde a versão 3.89)</small>; agendamento antigo sem essa data conta no mês da véspera da PE. Planos fechados: no mês em que o plano fechou, mesmo que a PE seja de um mês anterior. Por isso o volume pode ser diferente do número de fechados no cartão Comparecimento → Fechamento: esse cartão olha só as famílias que vieram à PE do mês.</li>
          <li><b>Conversões</b>: Leads → Agendamentos, Agendamentos → Comparecimento, Comparecimento → Fechamento, Lead → Fechamento e Agendamento → PE paga.</li>
          <li><b>Agendamento → PE paga</b> <small>(desde a versão 3.59)</small>: dos agendamentos do mês, quantos têm a Primeira Experiência paga. A PE dispensada fica fora da conta. A meta fica na aba ⚙️ Configuração, como as outras, e a conversão aparece também no quadro do dia.</li>
          <li><b>Leads → Agendamentos e Lead → Fechamento dividem pelos leads novos do mês</b>, como a planilha do funil. A conta é: famílias que agendaram (ou fecharam) no mês ÷ leads captados no mês. Entram as famílias de qualquer mês de captação: o lead de novembro que agenda em dezembro conta em dezembro. Por isso, num mês com muito agendamento de lead antigo, a conversão pode passar de 100%. O mês do agendamento é o mês da Primeira Experiência. Se a família reagenda para outro mês, ela conta nos dois meses: um mês fechado nunca muda. O fechamento conta uma vez só, no mês em que aconteceu. Ao lado do percentual aparecem os dois números da conta. Embaixo aparece quantos vêm de antes: em Leads → Agendamentos, as famílias que não são lead novo do mês; em Lead → Fechamento, os fechamentos de agendamentos de um mês anterior.</li>
          <li><b>Agendamentos → Comparecimento conta só a PE com compromisso</b>: a data já passou e a família veio, pagou a PE, teve a PE dispensada ou confirmou. A família que agendou e sumiu sem pagar nem confirmar fica fora desta conta, porque ela já aparece em Agendamento → PE paga. A falta remarcada entra com a mesma regra. A família que pagou, faltou e foi reagendada também conta, no mês da falta. Essa conversão fica sempre entre 0% e 100%.</li>
          <li>Cada agendamento conta uma vez: uma mãe com dois bebês agendados no mês conta 2 Primeiras Experiências. Nos volumes, agendamento reagendado ou cancelado não conta. Exceção: na conversão Agendamentos → Comparecimento, a falta remarcada com compromisso conta como PE já passada.</li>
        </ul>
        <h4>Quadro do dia</h4>
        <p><small>(desde a versão 3.59)</small> No primeiro login do dia, o CRM abre um quadro com as conversões do mês atual. Cada linha mostra o número atual, a média dos 6 meses e a meta.</p>
        <ul>
          <li><small>(desde a versão 3.87)</small> O quadro tem a forma de um funil, na ordem do atendimento: Leads → Agendamentos, Agendamento → PE paga, Agendamentos → Comparecimento e Comparecimento → Fechamento. Embaixo da ponta fica o <b>Resultado do funil</b>: Lead → Fechamento. A largura de cada faixa é só desenho e não mostra o tamanho do número.</li>
          <li>Abaixo do quadro aparece uma mensagem de incentivo: <b>meta batida</b>, <b>quase lá</b> (dentro da margem da meta) ou <b>mês em andamento</b>.</li>
          <li>O quadro abre uma vez por dia em cada navegador. Feche no <b>Fechar</b> ou abra a aba inteira no <b>Ver o Dashboard completo</b>.</li>
          <li>As metas, a margem do "quase lá" e os textos moram na aba ⚙️ Configuração, seção <b>Dashboard e metas</b>. Sem essa seção, o quadro não abre. A linha "Pelo funil" também precisa do grupo <b>Tendência do mês</b> da mesma seção.</li>
        </ul>
        <h4>Como ler os números</h4>
        <ul>
          <li><b>—</b> quer dizer "sem base para calcular" (por exemplo, nenhum lead no mês). Não é o mesmo que <b>0%</b>.</li>
          <li>O cartão de cada conversão mostra os dois valores abaixo do percentual (por exemplo, "30 comparecimentos ÷ 33 agendamentos já passados").</li>
          <li>Os <b>planos fechados</b> do CRM podem ser um pouco mais que os da planilha: a planilha desconta o contrato de R$ 0, e o CRM não conhece o valor do contrato.</li>
          <li>A aba atualiza com o botão <b>↻ Atualizar</b> e sozinha a cada poucos minutos, como as outras.</li>
        </ul>
      `,
    },
    {
      id: 'marketing-custos',
      titulo: 'Marketing: custos',
      desde: '3.102',
      html: `
        <p>A subaba <b>💰 Custos</b> da aba <b>📣 Marketing</b> mostra quanto os anúncios da Meta (Facebook e Instagram) custaram no mês e quanto custou cada resultado do funil. A aba só aparece para quem tem a permissão de marketing, a mesma da subaba <b>📸 Fila de posts</b> (seção Aba 📣 Marketing). Custos é a primeira a abrir. Para liberar outra pessoa, fale com o Michel.</p>
        <h4>Custos</h4>
        <ul>
          <li>Use <b>◀</b> e <b>▶</b> para trocar o mês. O ▶ para no mês atual.</li>
          <li>Cada cartão mostra o mês escolhido, o mês anterior e a <b>média dos 6 meses</b> fechados antes dele (só os que têm gasto lido da Meta): <b>Gasto na Meta</b>, <b>Custo por conversa iniciada</b>, <b>Custo por lead</b>, <b>Custo por PE agendada</b>, <b>Custo por PE paga</b> e <b>Custo por matrícula</b>.</li>
          <li>Embaixo do valor aparece o número que divide o gasto (por exemplo, "4 leads captados"). Os números do funil são os mesmos da aba 📊 Dashboard.</li>
          <li><b>—</b> quer dizer que não há como calcular: o mês não tem gasto lido da Meta ou o número que divide é zero.</li>
          <li>O <b>Custo por conversa iniciada</b> divide o gasto de todas as campanhas, inclusive a de site, que não abre conversa. O custo de cada campanha está na tabela.</li>
          <li>O gráfico <b>Campanhas do mês</b> compara as campanhas em barras. Escolha a medida nos botões: gasto, conversas, custo por conversa, cliques ou impressões.</li>
          <li>A tabela embaixo do gráfico mostra cada campanha com o gasto, as conversas iniciadas, o custo por conversa, os cliques e as impressões, da que mais gastou para a que menos gastou.</li>
        </ul>
        <h4>Cuidado ao ler</h4>
        <ul>
          <li>O gasto divide <b>todos</b> os leads, PEs e matrículas do mês, de qualquer origem. O CRM ainda não sabe qual lead veio do anúncio.</li>
          <li>Os dados da Meta são lidos uma vez por dia, de madrugada. A linha acima dos cartões diz quando foi a última leitura.</li>
          <li>A Meta ainda ajusta as conversas dos últimos 7 dias. Os números da última semana podem mudar um pouco.</li>
        </ul>
      `,
    },
    {
      id: 'resumo-marketing',
      titulo: 'Dashboard: marketing do mês',
      desde: '3.108',
      html: `
        <p>Na subaba <b>📋 Dados</b> da aba 📊 Dashboard, abaixo do funil, o bloco <b>📣 Marketing do mês</b> mostra os indicadores dos anúncios da Meta no mês escolhido, no mesmo formato dos indicadores do funil: mês anterior, média de 6 meses, meta, tendência e minigráfico.</p>
        <ul>
          <li>Para toda a equipe: <b>CTR</b> (dos que viram o anúncio, quantos clicaram) e <b>Conversa → lead</b> (leads captados ÷ conversas iniciadas pelo anúncio).</li>
          <li>Só para quem tem a permissão de marketing, porque são valores em reais: <b>CPC</b>, <b>CPM</b>, <b>CPL</b> (custo por lead), <b>Custo por PE agendada</b>, <b>Custo por PE paga</b> e <b>CAC</b> (custo por matrícula). Para quem não tem a permissão, esses cartões não aparecem.</li>
          <li>A tabela <b>Origem das PEs agendadas</b> conta as Primeiras Experiências do mês pelo "como chegou até nós" do cadastro. Ela aparece para toda a equipe.</li>
          <li>Os custos dividem o gasto por <b>todos</b> os leads do mês, de qualquer origem, como na aba 📣 Marketing.</li>
          <li>Também só com a permissão de marketing: <b>Receita das matrículas</b> (o valor total dos contratos fechados no mês, pelo plano escolhido no Fechou), <b>Ticket médio</b> (sem as cortesias de R$ 0) e <b>ROAS</b> (receita ÷ gasto na Meta). O cartão da receita diz quantas matrículas do mês têm o plano registrado: as que não têm ficam fora da conta. Nos meses antes de o Fechou pedir o plano, a receita vem do Tecnofit (os contratos novos), e o cartão diz isso.</li>
        </ul>
        <h4>Meta, tendência e gráfico</h4>
        <ul>
          <li>A <b>meta</b> se cadastra na aba ⚙️ Configuração, seção <b>Dashboard e metas</b>. Sem meta cadastrada, o cartão não a mostra. Em custo, a meta é um teto: "até R$ 10,00".</li>
          <li>A <b>tendência</b> aparece só no mês em andamento. Ela compara o número até o último dia lido da Meta com o mês anterior e com o mesmo mês do ano passado, até o mesmo dia.</li>
          <li>Em custo, subir é ruim: a cor segue isso. Verde é bom e vermelho é ruim, tanto no custo quanto no ROAS.</li>
          <li>Receita, ticket médio e ROAS de um mês em que falta o valor de alguma matrícula ficam fora da média, da comparação e do gráfico (<b>—</b>). O cartão do mês escolhido mostra o que já tem valor e diz quantas matrículas entraram.</li>
          <li><b>Pouco volume</b> quer dizer que há poucos casos para confiar na comparação. O limite é o mínimo de leads, de agendadas ou de planos fechados da aba ⚙️ (ex.: custo por matrícula usa o de planos fechados); sem ele, o mínimo geral. O mês atual e a referência precisam chegar a esse limite.</li>
          <li>Na subaba <b>📈 Gráfico</b>, o cartão <b>📣 Marketing mês a mês</b> mostra um indicador por vez, com a meta tracejada e a tabela. Clicar no minigráfico do cartão abre o gráfico já nele.</li>
        </ul>
        <h4>O (i) de cada indicador</h4>
        <p>Todo cartão do Dashboard e da aba 📣 Marketing tem um <b>(i)</b> ao lado do nome. Passe o mouse ou toque nele para ler o que o número é e como ler. Toque de novo, ou em outro lugar, para fechar.</p>
      `,
    },
    {
      id: 'quadro',
      titulo: 'Funil',
      desde: '3.46',
      html: `
        <p>A aba <b>🗂️ Funil</b> mostra os leads <b>em andamento</b>, em 4 colunas, da esquerda para a direita. Serve para ver onde agir primeiro. Ela é o estado de agora: não é um relatório do mês (para isso, use a aba Mês ou a aba Dashboard).</p>
        <h4>As colunas</h4>
        <ul>
          <li><b>Contato</b>: a família já falou com a gente e ainda não tem agendamento. O card sai daqui quando o agendamento é criado.</li>
          <li><b>Agendado</b>: tem agendamento e a presença ainda não foi marcada. A data futura é normal: o card só "envelhece" depois que a data passa.</li>
          <li><b>Compareceu</b>: a presença foi marcada e o fechou ainda não.</li>
          <li><b>Fechado</b>: já fechou o plano. A coluna mostra só quem fechou nos últimos 30 dias, porque o Funil só mostra quem está em andamento ou fechou há pouco.</li>
        </ul>
        <h4>O card</h4>
        <ul>
          <li>Mostra o nome do responsável, o bebê e a turma, a data e a hora, e as etiquetas <b>PE paga</b>, <b>Confirmado</b> e <b>🔒 Travado</b>. "PE paga" é etiqueta, não coluna: é o pagamento que decide, não a equipe.</li>
          <li>O <b>envelhecimento</b> diz há quanto tempo o card está parado, em cor e em texto: <b>Quente</b> (menos de 15 dias), <b>Esfriando</b> (de 15 a 90 dias) e <b>Frio</b> (mais de 90 dias). Os limites são os mesmos da aba Recuperar, e a legenda acima das colunas mostra esses dias. O texto da idade no card só aparece com o botão <b>Todos</b>: com Quente, Esfriando ou Frio ele repetiria o filtro, e só a borda colorida do card fica. Na coluna Contato conta desde o primeiro contato; em Agendado e Compareceu, desde a data do agendamento; em Fechado, desde o dia em que o Fechou foi marcado (sem esse dia, desde a data da PE) <small>(desde a versão 3.67)</small>.</li>
          <li>Os botões <b>Todos</b>, <b>Quente</b>, <b>Esfriando</b> e <b>Frio</b>, acima das colunas, mostram só os cards daquela idade <small>(desde a versão 3.52)</small>. A aba abre em <b>Quente</b>: clique em <b>Todos</b> para ver o Funil inteiro. O filtro fica até você trocar, mesmo com a atualização automática. Com um filtro ligado, a coluna Fechado mostra quem fechou naquela faixa: <b>Quente</b> fechou há menos de 15 dias e <b>Esfriando</b> de 15 a 30 dias. Com <b>Frio</b>, a coluna Fechado fica vazia, porque só mostra os últimos 30 dias.</li>
          <li>Clique no nome para abrir o detalhe da família.</li>
          <li>A coluna Contato não tem limite: se tiver muitos cards, a tela mostra os 50 primeiros e o botão <b>Mostrar todos</b>.</li>
        </ul>
        <h4>Marcar pelo Funil</h4>
        <ul>
          <li>No card de <b>Agendado</b> o botão <b>✅ Marcar presença</b> abre o mesmo diálogo da agenda (enviar a proposta padrão, editar a proposta ou só marcar). No card de <b>Compareceu</b> o botão <b>🤝 Marcar fechou</b> abre a mesma prévia editável da boas-vindas. Nada é gravado antes de você confirmar.</li>
          <li>No computador também dá para <b>arrastar</b> o card de Agendado para Compareceu, e de Compareceu para Fechado. Soltar o card abre o mesmo diálogo do botão: arrastar não grava sozinho. Soltar fora das colunas cancela. Se a gravação falhar, o card volta para a coluna de onde saiu e a tela mostra o erro.</li>
          <li><b>Não existe arrastar para trás</b> nem pular a presença. A tela recusa e explica. Para desfazer uma presença ou um fechou, use o botão ↩️ da agenda (só para quem tem permissão).</li>
          <li>No celular as colunas ficam uma embaixo da outra e <b>não se arrasta</b>: use os botões do card.</li>
          <li>Se o CRM estiver somente leitura, o Funil também fica somente leitura: sem botões e sem arrastar.</li>
        </ul>
      `,
    },
    {
      id: 'detalhe',
      titulo: 'Detalhe do lead',
      desde: '3.8',
      html: `
        <p>O botão <b>📄</b> abre um painel à direita (em tela cheia no celular) com tudo o que o CRM sabe da família. Fecha no × do canto ou clicando fora. De cima para baixo:</p>
        <div class="tabela-wrap"><table>
          <thead><tr><th>Bloco</th><th>O que mostra</th></tr></thead>
          <tbody>
            <tr><td><b>Dados do responsável</b></td><td>Responsável, telefone, e-mail, canal de entrada, como conheceu a Baby Gym e data do primeiro contato.</td></tr>
            <tr><td><b>Recuperação</b></td><td>Etiquetas "Travado" (a equipe assumiu o lead) e "Reengajável" ou "Não reengajável" (sem telefone para contato).</td></tr>
            <tr><td><b>💬 Abrir conversa</b></td><td>Abre o WhatsApp com a família.</td></tr>
            <tr><td><b>➕ Agendar</b></td><td>Marca uma Primeira Experiência para esta família, com o cadastro já preenchido (veja abaixo).</td></tr>
            <tr><td><b>Bebês</b></td><td>Um cartão por bebê: nome (👦/👧), nascimento, sexo, prematuro e alergia, quando cadastrados. Cada cartão tem o botão <b>📄 Gerar proposta</b>.</td></tr>
            <tr><td><b>Agendamentos</b></td><td>Um cartão por agendamento, do mais recente ao mais antigo: data, hora e turma no título, o bebê, selos de status, confirmação, pagamento da PE e Compareceu/Fechou, e os botões de ação com o nome escrito (veja abaixo).</td></tr>
            <tr><td><b>Anotações pós-PE</b></td><td>Três campos de texto livre por agendamento (veja abaixo).</td></tr>
            <tr><td><b>Propostas</b></td><td>As propostas já geradas para esta família (veja abaixo).</td></tr>
            <tr><td><b>Comunicações</b></td><td>As mensagens que o sistema mandou para a família, com data, tipo, quem mandou, se saiu e o texto (veja abaixo).</td></tr>
            <tr><td><b>Histórico de alterações</b></td><td>Quem mudou o quê neste lead e quando: presença, fechou, pagamento da PE, anotações, dados corrigidos, famílias unidas (veja abaixo).</td></tr>
          </tbody>
        </table></div>
        <h4>Ações nos agendamentos <small>(desde a versão 3.52)</small></h4>
        <ul>
          <li>Cada agendamento em andamento tem, no próprio cartão, os mesmos botões da agenda: marcar presença, marcar fechou, enviar proposta, marcar ou corrigir PE paga, reagendar, cancelar e desfazer.</li>
          <li>Os botões seguem as mesmas regras da agenda: o CRM com escrita ligada, a permissão de desfazer e o agendamento com identificação da linha.</li>
          <li>Só o agendamento atual de cada bebê tem botões. Linha antiga não tem.</li>
          <li>Linha marcada "reagendar" (a família faltou e vai remarcar) tem só 💰 PE paga e 📅 Reagendar.</li>
          <li><b>Editar a proposta</b> fecha o detalhe e abre a aba 📋 Propostas.</li>
          <li>O clique abre o mesmo diálogo da agenda. Nada é gravado antes de você confirmar.</li>
          <li>Agendamento reagendado ou cancelado não tem botão.</li>
          <li>Depois da ação, o detalhe se atualiza e mostra o estado novo. Erros e avisos da ação, inclusive o link do WhatsApp Web quando a Alice não manda, aparecem dentro do próprio detalhe.</li>
        </ul>
        <h4>➕ Agendar pelo detalhe <small>(desde a versão 3.53)</small></h4>
        <ul>
          <li>Use para a família que ainda não agendou, ou para agendar outro bebê dela, sem procurar a família de novo.</li>
          <li>O botão abre o mesmo diálogo do ➕ Agendar do topo, direto no formulário: telefone, responsável, e-mail, "como chegou" e o primeiro bebê já vêm preenchidos. Família com mais de um bebê: escolha o bebê no formulário.</li>
          <li>Escolha o horário e a cobrança, revise e confirme, como no capítulo "Agendar uma Primeira Experiência". Depois de criar, o detalhe mostra o agendamento novo.</li>
          <li>O botão só aparece quando o ➕ Agendar do topo aparece.</li>
        </ul>
        <h4>Família sem telefone <small>(desde a versão 3.54)</small></h4>
        <p>A família que só fala pelo Instagram ou por uma conversa sem número (só a conversa da Alice) também tem o ➕ Agendar, quando o Michel libera. A primeira informação é o <b>telefone</b>.</p>
        <ol>
          <li>Clique em ➕ Agendar no detalhe. O campo <b>Telefone</b> vem vazio e com o cursor. O resto vem do cadastro.</li>
          <li>Digite o telefone da família, escolha o horário e a cobrança, revise e confirme.</li>
          <li>O sistema passa o cadastro da família para o telefone e depois cria o agendamento. O histórico, as propostas e a conversa da Alice continuam na família. A planilha ganha o telefone em todas as linhas dela.</li>
          <li>Se o telefone já é de outra família cadastrada (também com ou sem o 9º dígito), a tela mostra o responsável e os bebês dela e pergunta se é a mesma família.
            <ul>
              <li><b>Sim</b>: o sistema une as duas famílias na do telefone e cria o agendamento nela.</li>
              <li><b>Não</b>: o formulário volta com o telefone vazio. Digite o telefone certo.</li>
            </ul>
          </li>
          <li>Se o agendamento falhar depois de o telefone ser gravado, o detalhe já mostra a família no telefone novo. Clique em "Tentar de novo".</li>
        </ol>
        <h4>Gerar proposta</h4>
        <p>Fecha o detalhe e abre o formulário da aba <b>📋 Propostas</b> do CRM, já preenchido com mãe, bebê, sexo, turma, telefone, se a PE está paga e <b>quanto a família pagou na PE</b> (campo "valor pago", que aparece com "PE foi paga" marcado; dá para corrigir antes de gerar, e vazio usa o valor padrão da PE). O abatimento no plano é esse valor, não o preço do dia. Como o botão é por bebê, a família com dois filhos em turmas diferentes recebe a proposta certa de cada um. Gere o link e envie; a proposta gerada volta a aparecer na lista Propostas do lead. Prefere outra aba do navegador? Use Ctrl+clique (⌘+clique no Mac) no botão.</p>
        <h4>Lista de Propostas <small>(desde a versão 3.12)</small></h4>
        <ul>
          <li>É onde se responde "já mandaram proposta para essa mãe?". Se houver mais de uma, vale a mais recente: a hora de geração sai junto da data.</li>
          <li>A coluna <b>Abertura</b> mostra "👀 abriu há 2 h (3×)" (quando foi a última abertura e quantas vezes a família abriu o link) ou "ainda não abriu". O botão <b>🔗 Abrir</b> não conta como abertura da família. Link aberto antes desta versão aparece como "ainda não abriu". O traço "—" quer dizer que a contagem de aberturas está desligada. O link aberto pelo CRM leva <code>?equipe=1</code> na barra de endereço: não copie esse endereço para a família, porque as aberturas dela não contariam.</li>
          <li>A coluna <b>Aceite</b> mostra o plano que a família aceitou pela página (plano, frequência, valor e quando) e a situação do pagamento: <b>💰 Pago</b> (passe o mouse para ver quando), <b>PIX aguardando</b>, <b>Chave enviada</b> (confira o comprovante antes de marcar o Fechou) ou <b>PIX cancelado</b>. O traço "—" quer dizer que a família não aceitou por ali. Com o plano pago, a família passa a ver a tela "Proposta aceita" no link; o botão <b>🔗 Abrir</b> continua mostrando a proposta original à equipe.</li>
          <li>A lista carrega depois do resto do detalhe ("Carregando…"). Se falhar, aparece a mensagem na própria seção.</li>
          <li>Só aparecem propostas ligadas ao lead. As geradas antes dessa ligação existir, ou abertas por um link sem lead, podem não aparecer. <b>Lista vazia não prova que ninguém mandou proposta</b>: confira antes de reenviar.</li>
        </ul>
        <h4>Jornada da família</h4>
        <ul>
          <li>No topo do detalhe do lead, a faixa <b>Lead → Agendou → Compareceu → Fechou</b> mostra até onde a família chegou. A etapa atual fica em destaque e as etapas que ainda não aconteceram ficam apagadas.</li>
          <li>As datas: <b>Lead</b> é a data mais antiga entre a criação do lead, o primeiro contato e a criação dos agendamentos. <b>Agendou</b> é o dia em que o agendamento foi feito (se o sistema não tiver esse dia, mostra a data da Primeira Experiência). <b>Compareceu</b> mostra a data da Primeira Experiência, porque o sistema não guarda a hora da presença. <b>Fechou</b> mostra o dia em que o Fechou foi marcado, ou a data da Primeira Experiência quando esse dia não existe. Etapa sem dado mostra "—".</li>
          <li>A faixa usa o agendamento que fechou; sem ele, o mais recente ainda em jogo; sem ele, o mais recente (cancelado ou reagendado).</li>
          <li>Se esse agendamento foi cancelado, ou o bebê já reagendou, a etapa <b>Agendou</b> ganha essa marca. A faixa só mostra o que já está no detalhe: ela não muda nada.</li>
        </ul>

        <h4>Comunicações <small>(desde a versão 3.17)</small></h4>
        <ul>
          <li>É onde se responde "o que a mãe recebeu?" sem abrir o WhatsApp. A lista mostra a mais nova primeiro: data e hora, tipo (Boas-vindas, Proposta…), quem mandou (o e-mail de quem clicou), se <b>Enviada</b> ou <b>Não saiu</b> (com o motivo) e o texto, que abre em <b>Ver texto</b>.</li>
          <li>Texto que a equipe mudou na janela de revisão aparece com a etiqueta <b>Editada</b>, e o texto original fica ao lado.</li>
          <li>Registra também as tentativas que <b>falharam</b>, para você saber que a família não recebeu. Embaixo do motivo aparece o <b>detalhe do erro</b>, por exemplo o código HTTP do GPT Maker (401 token, 404 canal, 429 limite, 5xx falha passageira). Nas mensagens de erro conhecidas do GPT Maker, o sistema tira o destino da mensagem.</li>
          <li>Só aparecem as mensagens enviadas pelo sistema: Boas-vindas do Fechou, propostas pela Alice, PIX da Primeira Experiência e, desde que a rotina automática saiu do Make, a confirmação do dia anterior e a pesquisa de satisfação. <b>O que foi digitado à mão no WhatsApp não aparece.</b></li>
        </ul>
        <h4>Histórico de alterações <small>(desde a versão 3.44)</small></h4>
        <ul>
          <li>É onde se responde "quem mexeu nisso?". A lista mostra a mais nova primeiro: data e hora, o que mudou (com <b>de → para</b> quando há), quem fez e o agendamento.</li>
          <li><b>Quem</b> é o e-mail de quem clicou no CRM. Para o resto aparece a origem: Planilha, Make (Alice), Make (automático), Sistema (automático), Pagamento online (PIX do plano), Carga de dados ou "Origem não identificada". Quando a origem informa um nome de cenário ou script, ele aparece entre parênteses.</li>
          <li><b>"Planilha" é a porta por onde a mudança chegou, não quem digitou.</b> Uma edição feita à mão na planilha só aparece depois da próxima sincronização, em até cerca de 30 minutos. O que o Make escreve direto na planilha também aparece como "Planilha".</li>
          <li>Nas anotações pós-PE e nos dados corrigidos, o histórico diz <b>qual campo</b> mudou ("Alterou a anotação pós-PE Análise"), nunca o texto novo.</li>
          <li><b>Lista vazia não quer dizer que ninguém mexeu.</b> O histórico só começa quando o registro entrou no ar: o que mudou antes disso não aparece.</li>
          <li>Como as outras listas, carrega depois do resto do detalhe. Se falhar, aparece a mensagem na própria seção.</li>
        </ul>
        <h4>Anotações pós-PE <small>(desde a versão 3.12)</small></h4>
        <ul>
          <li>Registram o que aconteceu depois da Primeira Experiência: Análise, 1º contato e 2º contato pós-PE.</li>
          <li>Há um cartão por agendamento, com data, hora e bebê. Agendamentos reagendados ou cancelados só aparecem se já têm anotação.</li>
          <li>Clique em <b>✏️ Editar</b> no campo, escreva e clique <b>Salvar</b> (ou <b>Cancelar</b>). Salva também na planilha (colunas Y, Z e AA).</li>
          <li>Se o salvamento falhar, o editor volta com o seu texto: nada se perde. Tente de novo.</li>
          <li>Agendamento antigo, sem identificação da linha, mostra a nota "edite estas anotações direto na planilha".</li>
        </ul>
      `,
    },
    {
      id: 'frios',
      titulo: 'Recuperar: leads frios',
      desde: '3.8',
      html: `
        <p>A lista "Leads a recuperar (N)" tem nome, motivo, data, situação e botões.</p>
        <div class="tabela-wrap"><table>
          <thead><tr><th>Motivo</th><th>Significa</th></tr></thead>
          <tbody>
            <tr><td>Nunca agendou</td><td>Conversou, mas não marcou a Primeira Experiência.</td></tr>
            <tr><td>Faltou na PE</td><td>Marcou e não compareceu.</td></tr>
            <tr><td>Não fechou</td><td>Compareceu e não fechou.</td></tr>
          </tbody>
        </table></div>
        <p>Etiquetas: <b>Travado</b> (a equipe assumiu o lead) e <b>Sem telefone</b> (não dá para reengajar). A lista é de <b>linha fina, como a do Mês</b> (a linha inteira acende e o cabeçalho fica fixo ao descer, em telas a partir de 760px). Em telas a partir de 1024px cada ação mostra o símbolo e um nome curto (abaixo disso, só o símbolo, com o nome ao passar o mouse): <b>🔍 Detalhe</b>, <b>🔒 Travar recuperação</b> (vira <b>🔓 Destravar recuperação</b> quando já está travado) e <b>💬 Conversa</b>. No celular (até 600px) cada lead vira um <b>cartão</b>, com as ações escritas embaixo.</p>
        <div class="aviso aviso-info"><b>Travar vale dinheiro:</b> travar significa que você assumiu o lead. Se ele fechar um dia, <b>sem prazo</b>, a comissão de quem travou dobra. Só trave um lead que você está de fato trabalhando. O lead que fecha sai da aba Recuperar.</div>
      `,
    },
    {
      id: 'buscar',
      titulo: 'Buscar',
      desde: '3.11',
      html: `
        <ul>
          <li>Um campo só: nome do bebê, nome do responsável ou telefone. Mínimo de 2 caracteres. Clique em <b>Buscar</b> (ou Enter).</li>
          <li>Aceita erro de digitação e nome com som parecido.</li>
          <li>O resultado é <b>sempre uma lista</b>, nunca abre direto. Cada item mostra o bebê que casou, a turma e o telefone, para você conferir antes de abrir. Clique no item para abrir o detalhe do lead.</li>
          <li>Se o telefone completo não existir, a tela avisa "Nenhum lead com esse telefone. Confira o número, ou ele ainda não existe no CRM."</li>
        </ul>
      `,
    },
    {
      id: 'atualizacao',
      titulo: 'Quando a tela atualiza',
      desde: '3.8',
      html: `
        <ul>
          <li>Ao abrir;</li>
          <li>ao voltar para a aba do navegador;</li>
          <li>sozinha, a cada 5 minutos, enquanto a aba estiver à vista;</li>
          <li>ao clicar em <b>↻ Atualizar</b>.</li>
        </ul>
        <p>Aba escondida atrás de outra não busca nada, de propósito. Se ficou muito tempo em outra aba, volte para ela ou clique em Atualizar. A Ajuda não faz nenhuma busca.</p>
      `,
    },
    {
      id: 'colunas',
      titulo: 'Mapa: colunas da planilha no CRM',
      desde: '3.14',
      html: `
        <p>Aba <b>DadosAgendamento</b> da planilha "Dados de atendimento IA". <b>Aparece</b>: o dado é mostrado na tela. <b>Escreve</b>: um botão do CRM grava nessa coluna. <b>Guardado</b>: o CRM guarda, mas nenhuma tela mostra. <b>Não lido</b>: o CRM não recebe a coluna.</p>
        <div class="tabela-wrap"><table>
          <thead><tr><th>Col</th><th>Campo</th><th>Situação</th><th>Onde aparece ou para que serve</th></tr></thead>
          <tbody>
            <tr><td>A</td><td>Timestamp</td><td>Guardado</td><td>Data de criação da linha; identidade de linha antiga sem UUID.</td></tr>
            <tr><td>B</td><td>chatID (GPT Maker)</td><td>Guardado</td><td>Identifica o lead quando não há telefone válido (só se acha pela Buscar).</td></tr>
            <tr><td>C</td><td>numeroResponsavel</td><td>Aparece</td><td>Coluna Telefone das tabelas, campo Telefone do detalhe, botão 💬 Conversa, Buscar e link da proposta. Sem telefone somem Detalhe, Conversa e Proposta da linha.</td></tr>
            <tr><td>D</td><td>nomeWhatsApp</td><td>Não lido</td><td>É um rótulo montado pela Alice. O nome do WhatsApp usado como reserva vem da aba DadosPrimeiroAtendimento.</td></tr>
            <tr><td>E</td><td>turma</td><td>Aparece</td><td>Cabeçalho de cada horário na aba Hoje, coluna Turma, detalhe e Buscar. Decide a frase da mensagem de Fechou e a turma da proposta.</td></tr>
            <tr><td>F</td><td>nomeResponsavel</td><td>Aparece</td><td>Nome da mãe na aba Hoje, coluna Mãe, campo Responsável do detalhe, Buscar, Recuperar e saudação da mensagem de Fechou.</td></tr>
            <tr><td>G</td><td>nomeBebe</td><td>Aparece</td><td>Nome do bebê na aba Hoje, coluna Bebê, cartão do detalhe, Buscar e mensagem de Fechou. Também identifica qual agendamento cada botão altera.</td></tr>
            <tr><td>H</td><td>nascimentoBebe</td><td>Aparece</td><td>Cartão do bebê no detalhe.</td></tr>
            <tr><td>I</td><td>sexoBebe</td><td>Aparece</td><td>👦/👧 na aba Hoje e no detalhe, sexo da proposta e o "o/a" da mensagem de Fechou.</td></tr>
            <tr><td>J</td><td>emailResponsavel</td><td>Aparece</td><td>Campo E-mail do detalhe.</td></tr>
            <tr><td>K</td><td>agendamentoData</td><td>Aparece</td><td>Define o dia: Semana, coluna Data do Mês, aba Hoje, detalhe e os selos "hoje" e "já passou".</td></tr>
            <tr><td>L</td><td>agendamentoHora</td><td>Aparece</td><td>Define o bloco de horário e a faixa da aba Hoje. Sem hora, o agendamento não entra em faixa.</td></tr>
            <tr><td>M</td><td>agendamentoDia</td><td>Não lido</td><td>O CRM não usa.</td></tr>
            <tr><td>N</td><td>alergia</td><td>Aparece</td><td>Cartão do bebê no detalhe.</td></tr>
            <tr><td>O</td><td>prematuro</td><td>Aparece</td><td>Cartão do bebê no detalhe.</td></tr>
            <tr><td>P</td><td>comoConheceu</td><td>Aparece</td><td>Campo Como conheceu do detalhe.</td></tr>
            <tr><td>Q</td><td>resumo (da IA)</td><td>Guardado</td><td>Nenhuma tela mostra; para ler o resumo da conversa, só na planilha.</td></tr>
            <tr><td>R</td><td>humorDoCliente</td><td>Guardado</td><td>Nenhuma tela mostra.</td></tr>
            <tr><td>S</td><td>confirmacaoEnviada</td><td>Guardado</td><td>Não aparece; a tela mostra o resultado da confirmação (coluna T), não quando foi enviada.</td></tr>
            <tr><td>T</td><td>statusConfirmacao</td><td>Aparece e escreve</td><td>Etiqueta de confirmação (aba Hoje, tabelas, detalhe) e coluna Status do detalhe. "cancelado" e "reagendado" tiram o agendamento das listas do dia. O botão Cancelar grava aqui, e o 💰 Marcar PE paga troca "aguardando_pagamento" por "a confirmar".</td></tr>
            <tr><td>U</td><td>agendadoPor</td><td>Escreve</td><td>Só nas linhas criadas pelo botão ➕ Agendar: o e-mail de quem criou. Nas demais, o CRM não a usa.</td></tr>
            <tr><td>V</td><td>Compareceu</td><td>Aparece e escreve</td><td>"✓ Presença", chip Compareceu do Mês e etiqueta no detalhe. Marcar presença grava aqui.</td></tr>
            <tr><td>W</td><td>PesquisaEnviada</td><td>Aparece</td><td>Chip Pesquisa enviada do Mês (só o envio, não a resposta).</td></tr>
            <tr><td>X</td><td>Fechou</td><td>Aparece e escreve</td><td>"✓ Fechou", chip Fechou do Mês e etiqueta no detalhe. Marcar fechou grava aqui e dispara a mensagem de boas-vindas.</td></tr>
            <tr><td>Y</td><td>Analise Pós Aula</td><td>Aparece e escreve</td><td>Anotações pós-PE (Análise), editável no detalhe.</td></tr>
            <tr><td>Z</td><td>Contato Pós Aula 1</td><td>Aparece e escreve</td><td>Anotações pós-PE (1º contato), editável.</td></tr>
            <tr><td>AA</td><td>Contato Pós Aula 2</td><td>Aparece e escreve</td><td>Anotações pós-PE (2º contato), editável.</td></tr>
            <tr><td>AB</td><td>statusPagamento</td><td>Aparece e escreve</td><td>Etiqueta PE (paga, PIX gerado, não paga), chip PE paga do Mês e o "PE paga" da proposta. O botão 💰 Marcar PE paga grava "pago" aqui.</td></tr>
            <tr><td>AC a AF</td><td>payment_id, external_reference, pix_emv, ticket_url</td><td>Guardado</td><td>Dados do PIX no Mercado Pago. Nenhuma tela mostra.</td></tr>
            <tr><td>AG a AI</td><td>data_hora_geracao, expiracao e pagamento</td><td>Guardado</td><td>Nenhuma tela mostra; a tela mostra só o status (AB).</td></tr>
            <tr><td>AJ, AK</td><td>(controle do sync)</td><td>Interno</td><td>Sincronização planilha para CRM. Não mexer.</td></tr>
            <tr><td>AL</td><td>agendamentoId (UUID)</td><td>Interno</td><td>Não aparece, mas é a identidade do agendamento: é como cada botão acha a linha certa da planilha. Sem ela, as anotações pós-PE ficam só para leitura. Nunca copiar linha (o UUID vai junto). No botão ➕ Agendar, o identificador nasce no sistema e vai junto com a linha.</td></tr>
            <tr><td>AM</td><td>(sem uso)</td><td>Não lido</td><td>Coluna antiga, vazia. Não preencher.</td></tr>
            <tr><td>AN</td><td>valorPE</td><td>Escreve</td><td>Quanto a família pagou na Primeira Experiência, em reais (ex.: 47 ou 23,50). O Make preenche no PIX do Mercado Pago; <b>na PE paga por PIX direto, use o botão 💰 Marcar PE paga, que grava o valor recebido aqui</b>. É o número que a proposta abate do plano. Sem valor, ou com valor acima de R$200 (provável erro de digitação), a proposta usa o valor padrão da PE.</td></tr>
            <tr><td>AO</td><td>comprovanteConferidoPor</td><td>Escreve</td><td>Só no PIX direto: quem conferiu o pagamento. O botão 💰 Marcar PE paga grava aqui o e-mail de quem clicou. Preenchida significa conferido. No Mercado Pago fica vazia.</td></tr>
            <tr><td>AP</td><td>observacaoPE</td><td>Escreve</td><td>O motivo de a PE ter sido marcada à mão, escrito por quem clicou em 💰 Marcar PE paga. Obrigatório nesse botão. No botão ➕ Agendar, quando a cobrança é "Não vai pagar a PE", é a justificativa. Fica só nesta coluna e no CRM: nenhuma tela a mostra ainda.</td></tr>
          </tbody>
        </table></div>
        <p>Outras abas: <b>DadosPrimeiroAtendimento</b> alimenta Primeiro contato (A), nome de reserva (D), telefone (E), Canal (F) e chatID (G). <b>LeadsFrios</b> coluna A (Travar) alimenta a etiqueta Travado e o botão Travar/Destravar. O campo "Reengajável" do detalhe é calculado (lead com telefone válido), não vem de coluna.</p>
        <p>Ainda exige abrir a planilha: ler o resumo da IA e o humor do cliente (Q, R), ver quando a confirmação foi enviada (S), consultar dados do PIX e a data do pagamento (AC a AI) e ver quem agendou (U).</p>
      `,
    },
    {
      id: 'fora',
      titulo: 'O que o CRM ainda não faz',
      desde: '3.8',
      html: `
        <ul>
          <li><b>Agendar uma Primeira Experiência nova:</b> é o botão ➕ Agendar (veja "Agendar uma Primeira Experiência"), quando liberado. <b>Reagendar</b> ainda é na planilha. <b>Ao reagendar, crie uma linha nova. Não copie a linha existente.</b> A cópia leva o identificador do agendamento, o sistema acha que são o mesmo e o agendamento antigo some do CRM. Se já copiou, apague o conteúdo da coluna do identificador (código parecido com 8f25a6aa-7901-…) na linha nova.</li>
          <li><b>Desmarcar presença ou fechou:</b> existe (↩️ Desfazer), mas só para quem o Michel autorizou. Se o botão não aparece para você, peça a ele.</li>
          <li><b>Corrigir data, hora, turma e telefone:</b> data, hora e turma só por 📅 Reagendar; o telefone ainda é na planilha.</li>
          <li><b>Dispensar a PE (a família não vai pagar) e ler o motivo gravado na AP:</b> ainda não existe na tela.</li>
          <li>Os PIX da PE e as confirmações automáticas continuam sendo gerados pelos fluxos que já existiam (Make e Alice).</li>
        </ul>
      `,
    },
    {
      id: 'erros',
      titulo: 'Quando alguma coisa dá errado',
      desde: '3.8',
      html: `
        <div class="tabela-wrap"><table>
          <thead><tr><th>Mensagem</th><th>O que fazer</th></tr></thead>
          <tbody>
            <tr><td>"Sua sessão expirou"</td><td>Entrar de novo com o Google.</td></tr>
            <tr><td>"Este e-mail não tem permissão de acesso"</td><td>Conferir se entrou com o e-mail do convite. Se o convite venceu (7 dias) ou não existe, falar com o Michel.</td></tr>
            <tr><td>"Sem conexão com a API do CRM"</td><td>Conferir a internet e clicar em ↻ Atualizar.</td></tr>
            <tr><td>"A API do CRM está fora do ar"</td><td>Esperar alguns minutos. Se insistir, avisar o Michel.</td></tr>
            <tr><td>"A URL da API do CRM não está configurada"</td><td>Avisar o Michel. É configuração.</td></tr>
            <tr><td>"Isso foi salvo no CRM, mas não atualizou a planilha automaticamente"</td><td>Conferir a linha na planilha e atualizar a célula à mão.</td></tr>
            <tr><td>"A mensagem automática no WhatsApp não saiu"</td><td>A ação foi salva. Falar com a família pela 💬 Conversa. Se vier junto o aviso da planilha, os dois valem.</td></tr>
            <tr><td>Botão que a tela desfez, com aviso em vermelho</td><td>Não foi salvo. Clicar de novo.</td></tr>
          </tbody>
        </table></div>
      `,
    },
    {
      id: 'regras',
      titulo: 'Regras de ouro',
      desde: '3.9',
      html: `
        <ol>
          <li>Opere pelo CRM. Clicou no CRM, não edita a célula; editou a célula, não clica no CRM.</li>
          <li>Ao reagendar uma PE, crie uma linha nova na planilha. Nunca copie a linha.</li>
          <li>Clique em Marcar fechou só com a matrícula fechada e o e-mail do cadastro do app já coletado: a mensagem sai quando você confirma na janela de revisão e não volta.</li>
          <li>Só trave recuperação do lead que você está trabalhando: trava = comissão dobrada se ele fechar.</li>
          <li>Lista de Propostas vazia não prova que não foi enviada proposta.</li>
          <li>Sempre diga <b>Primeira Experiência Baby Gym</b>. Nunca "aula experimental" nem "primeira aula".</li>
        </ol>
      `,
    },
    {
      id: 'rotina',
      titulo: 'Rotina sugerida do dia',
      desde: '3.13',
      html: `
        <ol>
          <li>De manhã, abra a aba Hoje e confira na lista completa a confirmação e o pagamento da PE de cada agendamento. Quem não confirmou ou não pagou, chame pela 💬 Conversa.</li>
          <li>Quando a família chega, clique em Marcar presença e escolha no diálogo: proposta padrão, editar ou só marcar.</li>
          <li>Depois da PE, na faixa "Já passou", use 📄 Proposta ou 💬 Conversa para fechar. Registre o combinado nas Anotações pós-PE.</li>
          <li>Quando a família fecha, clique em Marcar fechou.</li>
          <li>Nos intervalos, passe pela Semana (contato de quem já fez a PE) e pela aba Recuperar (leads frios).</li>
          <li>Precisa de uma família específica? Use Buscar.</li>
        </ol>
      `,
    },
  ],

  // Keep a Changelog. Mais nova primeiro. As versões 3.8 a 3.13 foram
  // reconstruídas do histórico do git (o que entrou entre um bump de
  // `APP_VERSION` e o seguinte).
  novidades: [
    {
      versao: '3.117',
      data: '2026-12-30',
      mudancas: {
        adicionado: [
          'Aba 📣 Marketing, subaba 📸 Fila de posts: o bloco 🧪 Ensaio da publicação compara o que o CRM publicaria com o que o Make publicou no Instagram. O CRM ainda não publica nada (#551).',
        ],
        alterado: [
          'Marcar fechou: depois de escolher o plano, a janela mostra o valor total do contrato, já preenchido com o valor da proposta, e pede para confirmar o plano e o valor. Sem a confirmação, nada é marcado. O valor não é enviado para a família (#921).',
        ],
      },
    },
    {
      versao: '3.116',
      data: '2026-12-28',
      mudancas: {
        adicionado: [
          'Aba 👥 Usuários: convidar pessoas, escolher os perfis de cada uma, bloquear, reativar e encerrar as sessões. Só aparece para o perfil Dono (#834).',
          'Subaba 🔑 Perfis: criar, editar, duplicar e apagar perfis, marcando o que cada um pode fazer (#834).',
          'Subaba 🕓 Histórico: quem mudou o quê nos usuários e perfis (#834).',
        ],
      },
    },
    {
      versao: '3.115',
      data: '2026-12-28',
      mudancas: {
        alterado: [
          'Página dos planos: os textos pequenos (valor por aula, benefícios, aviso de desconto e preço no PIX) ficaram mais escuros e fáceis de ler (#652).',
          'Página dos planos: no celular, a dica de escolher a frequência acompanha a base da tela até a família escolher, e o toque nela leva aos planos (#654).',
        ],
        corrigido: [
          'Página dos planos: no celular, o preço com desconto não quebra mais no meio, e o ícone fica junto do valor (#653).',
          'Ao unir duas famílias, as conversas antigas que uma delas já tinha absorvido continuam ligadas ao cadastro que fica. Antes, a Alice podia criar a família de novo (#682).',
          'Cancelar um agendamento com PIX em aberto agora também encerra a cobrança no CRM. O detalhe da família mostra "Cobrança cancelada" em vez de "PIX gerado" (#781).',
          'Turma com a lista de frequências vazia volta a mostrar todas as frequências na página dos planos (#806).',
          'Rotina automática: sem agendamento, a lista de amanhã e o resumo de status não são enviados à equipe e deixam de aparecer como falha (#892).',
        ],
      },
    },
    {
      versao: '3.114',
      data: '2026-12-28',
      mudancas: {
        adicionado: [
          'Em produção, 🏷️ De outra família no agendamento e 👪 Mover para outra família no bebê, para quem o perfil de acesso autoriza (#881).',
        ],
        alterado: [
          'A planilha deixa de ser atualizada: tudo (PE paga, anotações, Travar, cancelar e reagendar) se faz só pelo CRM (#720).',
          'Marcar a presença ou o Fechou passa a conversa da família para atendimento humano no GPT Maker: a Alice para de responder, e desfazer a presença a devolve (#853).',
        ],
      },
    },
    {
      versao: '3.113',
      data: '2026-12-25',
      mudancas: {
        adicionado: [
          'Aba ⚙️ Configuração, Dashboard e metas: mínimo do "pouco volume" por indicador na tendência do mês. Campo vazio usa o mínimo geral (#829).',
          'Bloco 📣 Marketing do mês: a tendência usa o mínimo de leads, de agendadas e de planos fechados (#829).',
          'Aba 📋 Propostas: quem pode ver as propostas de toda a equipe escolhe entre **As minhas** e **De toda a equipe**, e vê quem gerou cada uma. Vale para o Dono e o Gestor quando os perfis de acesso forem ligados (#876).',
        ],
      },
    },
    {
      versao: '3.112',
      data: '2026-12-25',
      mudancas: {
        adicionado: [
          'Dados da unidade: link do mapa e os textos do botão do WhatsApp do site e do anúncio (#797).',
          'Marcar presença (ou o Fechou) passa a conversa da família no WhatsApp para atendimento humano: a Alice para de responder e a equipe segue. Desfazer a presença devolve a conversa à Alice. Vale quando o Michel liga a função (#850).',
          'Aba 📊 Dashboard, 📋 Dados: os indicadores de marketing ganharam média de 6 meses, meta, tendência e minigráfico, como os do funil. Em custo, a meta é um teto e a queda é boa (#856).',
          'Aba 📊 Dashboard, 📈 Gráfico: cartão 📣 Marketing mês a mês, um indicador por vez, com a meta e a tabela (#856).',
          'Aba ⚙️ Configuração, Dashboard e metas: metas dos indicadores de marketing, todas opcionais (#856).',
          'Aba 📣 Marketing, 💰 Custos: média dos 6 meses em cada cartão e gráfico de barras das campanhas do mês, com a tabela embaixo (#856).',
        ],
        alterado: [
          'O site, a página do anúncio e a política de privacidade mostram os Dados da unidade da aba ⚙️ Configuração: nome, endereço, WhatsApp, Instagram, CNPJ, recebedor e e-mail (#797).',
          'Dados da unidade: cidade, CNPJ e e-mail agora são obrigatórios (#797).',
          'A pesquisa enviada depois da Primeira Experiência não devolve mais a conversa à Alice (#850).',
        ],
        corrigido: [
          'Aba ⚙️ Configuração: a data que não existe no calendário (ex.: 30/02) é recusada nas ofertas da PE, nas campanhas e no início da taxa da PE (#741).',
          '➕ Agendar e 📅 Reagendar: o tamanho máximo do motivo da PE dispensada segue as regras do CRM da ⚙️ Configuração (#740).',
        ],
      },
    },
    {
      versao: '3.111',
      data: '2026-12-24',
      mudancas: {
        alterado: [
          'Cinco abas mudaram de nome, sem mudar o que fazem: Painel do Dia agora é 📌 Hoje, Resumo é 📊 Dashboard, Quadro é 🗂️ Funil, Frios é ❄️ Recuperar e Minhas propostas é 📋 Propostas (#858).',
          'Aba ⚙️ Configuração: a seção Resumo e metas agora se chama Dashboard e metas (#858).',
        ],
      },
    },
    {
      versao: '3.110',
      data: '2026-12-24',
      mudancas: {
        adicionado: [
          'Aba ⚙️ Configuração: seção Campanhas de desconto, com %, modo, planos, início e fim. Cada campanha em vigor aparece como atalho no Desconto especial do formulário da proposta. A campanha não mora mais no código (#565).',
        ],
      },
    },
    {
      versao: '3.109',
      data: '2026-12-24',
      mudancas: {
        alterado: [
          'A subaba 💰 Custos da aba 📣 Marketing e os custos do bloco 📣 Marketing do Resumo passam a mostrar o gasto da Meta em produção, com o histórico de 2026 (#820).',
        ],
      },
    },
    {
      versao: '3.108',
      data: '2026-12-24',
      mudancas: {
        adicionado: [
          'Aba 📊 Resumo, 📋 Dados: cada cartão ganha um minigráfico de linha com os 8 meses até o mês escolhido, com a meta tracejada nas conversões que têm meta. Clicar nele abre o gráfico daquele indicador (#731).',
          'Aba ⚙️ Configuração, CRM → Mensagens à equipe: o formato do resumo de status e da lista de amanhã, e o texto de cada aviso que a equipe recebe (atendimento humano, aceite, plano pago e falhas) (#796).',
          'Aba 📊 Resumo, subaba 📋 Dados: bloco 📣 Marketing do mês com CTR, conversa → lead, CPC, CPM, CPL, custo por PE e CAC, e a origem das PEs agendadas. Os valores em reais só aparecem para quem tem a permissão de marketing (#818).',
          'Resumo › 📋 Dados: receita das matrículas, ticket médio e ROAS, com o plano escolhido no Fechou. Só com a permissão de marketing (#818).',
          'A receita dos meses passados vem dos contratos novos do Tecnofit, importados uma vez (#818).',
          'Marcar fechou: a janela pede o plano fechado (plano da tabela, outro valor ou cortesia). O Fechou do pagamento online usa o plano do aceite (#818).',
          'Um (i) em cada indicador do Resumo e da aba 📣 Marketing, com o que o número é e como ler (#818).',
        ],
        alterado: [
          'A planilha "Dados de atendimento IA" deixa de receber dados depois do corte da #274. O CRM é a única fonte: nada mais é copiado para a planilha, e nada que se edite nela chega ao CRM. Faça Travar, PE paga, anotações, cancelar e reagendar só pelo CRM (#274).',
          'Turmas: a lista e a faixa de idade de cada turma agora vêm só da aba ⚙️ Configuração, seção Turmas (antes havia cópias no código). Turma nova ou faixa nova vale sem subir versão (#564).',
          'Aba ⚙️ Configuração: cada turma ganhou a faixa de idade em meses, e o código da turma fica travado depois de salvo (#564).',
          'Nos avisos à equipe, um dado que falta aparece como um travessão (—) (#796).',
          'Aba 📣 Marketing: os cartões de custo por lead e por matrícula ganharam as siglas CPL e CAC (#818).',
        ],
      },
    },
    {
      versao: '3.107',
      data: '2026-12-23',
      mudancas: {
        adicionado: [
          'Aba ⚙️ Configuração: seção Regras do CRM, com a janela dos leads frios, o valor máximo da PE, a data em que a PE passou a ser cobrada, o tamanho do motivo da PE paga à mão e o link da pesquisa de satisfação. Mudar a janela dos frios mostra um aviso sobre a comissão de lead travado (#566).',
        ],
        alterado: [
          'Essas regras saíram do código: sem a seção preenchida, a aba Frios, a agenda e a PE paga à mão mostram erro em vez de usar um valor fixo (#566).',
        ],
      },
    },
    {
      versao: '3.106',
      data: '2026-12-23',
      mudancas: {
        adicionado: [
          'Aba ⚙️ Configuração, CRM → Mensagens às famílias: os textos da boas-vindas do Fechou (e a frase de cada turma), do PIX da Primeira Experiência, do pagamento confirmado e do imprevisto (#795).',
        ],
        alterado: [
          'Na boas-vindas do Fechou, a frase da turma vem numa linha própria. Linha com um dado que falta (nome da mãe, turma, hora) sai inteira (#795).',
          'Aba ⚙️ Configuração com um padrão só: todo grupo é um cartão com título e (i), Horários e Itens adicionais mostram o nome do item (não o código), Dados da unidade, Termos e a margem do "perto" do Resumo ficam em cartões, os rótulos ficaram curtos (a regra está no (i)) e os textos das Mensagens programadas ganharam os botões "Inserir:" das variáveis (#824).',
        ],
        corrigido: [
          'CRM: aba aberta pela primeira vez começa no topo, e a aba já visitada volta à rolagem em que estava. Seção da ⚙️ Configuração escolhida no menu também começa no topo (#823).',
        ],
      },
    },
    {
      versao: '3.105',
      data: '2026-12-23',
      mudancas: {
        alterado: [
          'Aba 📊 Resumo: Agendamentos → Comparecimento conta só a Primeira Experiência com compromisso (paga, dispensada ou confirmada). Quem agenda e some antes de pagar ou confirmar já aparece em Agendamento → PE paga (#813).',
          'Aba 📊 Resumo: Leads → Agendamentos e Lead → Fechamento dividem pelos leads novos do mês, como a planilha do funil. A conversão pode passar de 100% num mês com muito agendamento de lead antigo. Reveja as metas dessas duas conversões na aba ⚙️ (#814).',
        ],
      },
    },
    {
      versao: '3.104',
      data: '2026-12-23',
      mudancas: {
        alterado: [
          'A subaba 📸 Fila de posts da aba 📣 Marketing passa a aparecer em produção para quem tem a permissão. Aprovar um post grava a planilha da fila, e o Make o publica no Instagram (#748).',
        ],
      },
    },
    {
      versao: '3.103',
      data: '2026-12-23',
      mudancas: {
        adicionado: [
          'Aba ⚙️ Configuração, Planos e preços: campo Desconto do PIX. O % do PIX (inteiro de 5 a 99) sai do código e vale, nos links gerados depois da mudança, para o botão PIX, as notas e a mensagem do WhatsApp da página dos planos, para a regra do desconto especial e para a conferência do Total no PIX (#650).',
        ],
        alterado: [
          'Mensagens pixNote, pagPixComOff e pagNote: escreva [pct] no lugar do número. Texto com o número escrito é recusado no Salvar (#650).',
        ],
      },
    },
    {
      versao: '3.102',
      data: '2026-12-22',
      mudancas: {
        adicionado: [
          'Aba 📣 Marketing: o gasto dos anúncios da Meta no mês, o custo por conversa, por lead, por PE agendada, por PE paga e por matrícula, com o mês anterior ao lado, e a tabela das campanhas do mês (#746).',
        ],
        alterado: [
          'Aba 📣 Marketing: a fila de posts do Instagram virou a subaba 📸 Fila de posts, ao lado da nova 💰 Custos. A aba toda continua só para quem tem a permissão de marketing (#746).',
        ],
      },
    },
    {
      versao: '3.101',
      data: '2026-12-22',
      mudancas: {
        adicionado: [
          'Detalhe do lead: selo 🏷️ De outra família no agendamento, para o Fechou de uma criança que não é da mãe não contar na comissão de lead travado. Por enquanto só em homologação (#491).',
          'Detalhe do lead: botão 👪 Mover para outra família, que leva o bebê e todos os agendamentos dele para a ficha da outra família, com a planilha, as mensagens e as propostas. Por enquanto só em homologação (#491).',
          'Histórico de alterações: quatro eventos novos, Marcado como bebê de outra família, Selo de outra família retirado, Bebê movido para outra família e Bebê recebido de outra família (#491).',
          'Aba ⚙️ Configuração: ícone (i) ao lado de cada campo. Passe o mouse, ou toque no celular, para ver para que serve o campo e onde ele aparece (#805).',
        ],
        alterado: [
          'Aba ⚙️ Configuração, Dados da unidade: o recebedor do PIX passa a ser também a razão social do aceite online. O campo Razão social saiu, porque repetia o mesmo nome (#805).',
          'Aba ⚙️ Configuração, Dados da unidade: os títulos do recebedor, da chave PIX e do CNPJ dizem onde cada um aparece (#805).',
        ],
      },
    },
    {
      versao: '3.100',
      data: '2026-12-21',
      mudancas: {
        adicionado: [
          'Aba 📣 Marketing: a fila de posts do Instagram dentro do CRM. Aprove, peça ajuste, descarte ou republique cada post, e veja as mídias e a legenda. O Make segue publicando a partir da planilha, e a aprovação grava a planilha também. Só para quem tem a permissão (#550).',
          'No topo do detalhe do lead, uma faixa mostra a jornada da família: Lead, Agendou, Compareceu e Fechou, cada etapa com a sua data (Lead = a mais antiga entre criação, primeiro contato e agendamentos; Agendou = o dia em que se agendou). A etapa atual fica em destaque, as futuras ficam apagadas, e cancelado ou reagendado aparece como marca na etapa Agendou (#730).',
        ],
        alterado: [
          'Na seção Comunicações, o envio que não saiu mostra também o detalhe do erro (por exemplo, o código HTTP do GPT Maker). O sistema tira o destino das mensagens de erro conhecidas do GPT Maker (#635).',
        ],
      },
    },
    {
      versao: '3.99',
      data: '2026-12-21',
      mudancas: {
        adicionado: [
          'Detalhe do lead: a lista Propostas ganha a coluna Aceite, com o plano que a família aceitou pela página e a situação do pagamento (💰 Pago, PIX aguardando, Chave enviada ou PIX cancelado) (#595).',
          'Aba ⚙️ Configuração, Dados da unidade: razão social e CNPJ do recebedor do PIX do plano. A família vê os dois junto do PIX (#667).',
          'Proposta: o resumo A família vai ver mostra os valores de cada plano, por frequência, com o preço cheio riscado e o valor com desconto, no cartão e no PIX. A aula avulsa aparece quando marcada (#751).',
        ],
        alterado: [
          'Página dos planos: depois do pagamento do plano, a proposta encerra. A família vê a tela "Proposta aceita" com o botão do WhatsApp, e não consegue escolher outro plano. O 🔗 Abrir do CRM continua mostrando a proposta original (#668).',
          'Página dos planos: o título do aceite muda enquanto o PIX espera e depois do pagamento. No modo chave PIX, fica um botão de copiar só (o do código) e a validade aparece uma vez (#667).',
          'Aba 📊 Resumo, 📈 Gráfico: o período se escolhe em 6 meses, 12 meses ou No ano (de janeiro até o mês), no lugar do − e +. O período termina no mês escolhido no ◀ Mês ▶, então voltar um mês desloca o gráfico inteiro (#800).',
        ],
      },
    },
    {
      versao: '3.98',
      data: '2026-12-21',
      mudancas: {
        corrigido: [
          'Os emojis do texto pronto não quebram mais ao abrir o WhatsApp Web, no CRM e no botão de fechar da proposta. No computador o link abre direto o WhatsApp Web (#753).',
        ],
      },
    },
    {
      versao: '3.97',
      data: '2026-12-21',
      mudancas: {
        alterado: [
          'Aba ⚙️ Configuração: os grupos de cada seção abrem fechados, só com o título. Em Horários, cada turma é um grupo; em Perguntas frequentes e Turmas, cada item. Um clique no título abre o grupo. O grupo com erro do Salvar ou com alteração do Restaurar abre sozinho (#791).',
        ],
      },
    },
    {
      versao: '3.96',
      data: '2026-12-21',
      mudancas: {
        alterado: [
          'A confirmação do dia anterior, a pesquisa de satisfação, o resumo de status e a lista de amanhã saem pelo CRM, não mais pelo Make (#707).',
          'A confirmação do dia anterior e a pesquisa enviadas pela rotina aparecem no histórico de Comunicações da família (#707).',
        ],
      },
    },
    {
      versao: '3.95',
      data: '2026-12-21',
      mudancas: {
        adicionado: [
          'Aba ⚙️ Configuração, CRM → Mensagens programadas: os textos da confirmação D-1 e da pesquisa pós-PE e os horários de cada mensagem da rotina automática. Hoje valem em HML; em produção, depois da troca do Make (#707).',
        ],
      },
    },
    {
      versao: '3.94',
      data: '2026-12-21',
      mudancas: {
        corrigido: [
          'Nas abas Semana e Mês, o nome da ação do botão apagado aparece escuro e legível ao passar o mouse (#787).',
        ],
      },
    },
    {
      versao: '3.93',
      data: '2026-12-21',
      mudancas: {
        corrigido: [
          'Nas abas Semana e Mês, o nome da ação volta a aparecer ao passar o mouse sobre o botão (#784).',
        ],
      },
    },
    {
      versao: '3.92',
      data: '2026-12-20',
      mudancas: {
        alterado: [
          'Os botões de ação de cada linha ficam numa grade de três por três (Painel, Semana, Mês e detalhe do lead): ✅ Presença, 📤 Proposta e 🤝 Fechou em cima; 🚫 Cancelar, 📅 Reagendar e 💰 PE paga no meio; 💬 Conversa, 🔍 Detalhe e ↩️ Desfazer embaixo. Todo botão tem ícone (#754).',
          'Os botões da grade mostram o nome curto (✅ Presença, 📤 Proposta, 🤝 Fechou), sem cortar o texto. O nome completo aparece ao passar o mouse (#754).',
          'O 🤝 Marcar fechou marca a presença junto, também quando o plano é pago online. Quem fechou compareceu (#754).',
        ],
        corrigido: [
          'O agendamento criado pela tela (➕ Agendar e 📅 Reagendar) entra na confirmação da véspera. Antes a coluna T ficava vazia e a família não recebia a mensagem do D-1 (#755).',
          'As listas de aviso da rotina horária (resumo da agenda e falha da confirmação) usam o campo de telefone com país, DDD e número na ⚙️ Configuração (#756).',
          'Os cards das faixas "Agora" e "Ainda vem" do Painel do Dia ganharam o 🔍 Detalhe. Antes o detalhe só abria pela faixa de conferência ou pela tabela do rodapé (#754).',
        ],
      },
    },
    {
      versao: '3.91',
      data: '2026-12-20',
      mudancas: {
        adicionado: [
          'Feriados e recesso: nova seção na aba ⚙️ Configuração, com os feriados nacionais já preenchidos. Feriado pode repetir todo ano, seguir a Páscoa ou valer uma vez só; o recesso tem início e fim. O ➕ Agendar, o 📅 Reagendar e a Alice não marcam Primeira Experiência nesses dias (#750).',
          'Aviso ao entrar no CRM e etiqueta Dia fechado na agenda para a PE já marcada num dia em que a unidade fecha (#750).',
        ],
        alterado: [
          'O CRM ganhou a cara da antiga página da proposta: logo da Baby Gym Londrina no login e no topo, carinhas e formas da marca no login e uma carinha no canto da tela (#729).',
        ],
      },
    },
    {
      versao: '3.90',
      data: '2026-12-20',
      mudancas: {
        adicionado: [
          '➕ Agendar mais rápido: o fim do e-mail num toque (@gmail.com, @hotmail.com…) e "Você quis dizer…?" quando o fim vem digitado errado; "como chegou até nós" em botões, com a opção padrão já marcada; sexo, alergia (Não tem / Não sei) e prematuro (Não / Sim / Não sei) em botões; nomes com maiúscula automática (#725).',
          'Aba ⚙️ Configuração: seção Cadastro no Agendar, com as opções de "como chegou até nós", a opção que já vem marcada e os fins de e-mail sugeridos (#725).',
        ],
        corrigido: [
          'Detalhe do lead: o bebê aparecia como "prematuro" mesmo com a resposta Não. Agora não aparece com Não, e aparece "prematuro: não sei" quando a família não soube (#725).',
        ],
      },
    },
    {
      versao: '3.89',
      data: '2026-12-20',
      mudancas: {
        alterado: [
          'Aba 📊 Resumo, 📈 Gráfico: 9 meses com o mês escolhido no meio, com − e + para ver de 5 a 13 meses. Os dois gráficos ficam um embaixo do outro, e os números do mês aparecem acima do gráfico, sem cobrir as linhas. Cada gráfico tem a sua tabela, e a tabela e o gráfico se destacam juntos. ⤢ Expandir abre o gráfico na tela toda, em paisagem no celular (#723).',
          'Aba 📊 Resumo: Confirmados D-1 conta no mês em que a família confirmou. O sistema guarda a data da confirmação a partir desta versão (#722).',
        ],
        corrigido: [
          'Cancelar um agendamento com o PIX da Primeira Experiência ainda pendente cancela o PIX. PIX já pago nunca é cancelado, e a tela avisa quando o PIX não pôde ser cancelado (#726).',
          'Aba ⚙️ Configuração: o número do telefone ganha a máscara 0000-0000 ou 00000-0000, e número com menos de 8 dígitos é recusado (#721).',
        ],
      },
    },
    {
      versao: '3.87',
      data: '2026-12-20',
      mudancas: {
        alterado: [
          'Quadro do dia: as conversões aparecem em forma de funil, na ordem do atendimento, com Lead → Fechamento embaixo como resultado do funil (#734).',
        ],
      },
    },
    {
      versao: '3.86',
      data: '2026-12-20',
      mudancas: {
        corrigido: [
          'Na página da proposta, o botão de aceite online só aparece com PIX escolhido na forma de pagamento. Com Cartão a família não vê mais o termo nem o valor do PIX (#752).',
        ],
      },
    },
    {
      versao: '3.71',
      data: '2026-12-14',
      mudancas: {
        alterado: [
          'Os botões de ação de cada linha ficam sempre no mesmo lugar (Painel, Semana, Mês e detalhe do lead). O botão que não vale para aquela linha fica apagado, e o motivo aparece ao passar o mouse. O ↩️ Desfazer sem permissão também fica apagado, em vez de sumir (#669).',
        ],
      },
    },
    {
      versao: '3.70',
      data: '2026-12-14',
      mudancas: {
        alterado: [
          'Pagamento da Primeira Experiência: o sistema se prepara para guardar o pagamento no próprio CRM, com a planilha como cópia. Nada muda na tela enquanto a chave BGL_PE_FIRESTORE estiver desligada (#530).',
        ],
      },
    },
    {
      versao: '3.69',
      data: '2026-12-14',
      mudancas: {
        adicionado: [
          'Aba 📊 Resumo: subabas 📋 Dados e 📈 Gráfico. O gráfico mostra os 8 meses até o mês escolhido: as conversões em linhas, com a meta tracejada quando só uma está ligada, e um volume por vez em colunas. Passe o mouse ou use Tab nos meses para ver os números (#699).',
          'Aba 📊 Resumo e quadro do dia: tendência do mês em andamento. A comparação é com o mês anterior e com o mesmo mês do ano passado, até o mesmo dia, porque o funil muda com a época do ano. Cada conversão mostra quantos o funil espera pela etapa anterior e o número real. Os volumes mostram o número até hoje e a previsão do mês. ▲ verde está acima e ▼ vermelha precisa de atenção (#703).',
          'Aba ⚙️ Configuração: grupo Tendência do mês na seção Resumo e metas, com o mínimo do "pouco volume" e o dia em que a previsão do mês começa. Sem eles, a tendência não aparece (#703).',
        ],
      },
    },
    {
      versao: '3.68',
      data: '2026-12-14',
      mudancas: {
        adicionado: [
          'Aba ⚙️ Configuração, Avisos à equipe: as listas Resumo da agenda e lista de amanhã, e Confirmação D-1 ou pesquisa que não saiu. Elas recebem as mensagens da rotina automática que vai substituir o cenário do Make (#422).',
        ],
      },
    },
    {
      versao: '3.67',
      data: '2026-12-13',
      mudancas: {
        corrigido: [
          'Aba 🗂️ Quadro: com o filtro Quente ou Esfriando ligado, a coluna Fechado mostra quem fechou naquela faixa, contando do dia do Fechou. Antes ela ficava sempre vazia (#701).',
        ],
      },
    },
    {
      versao: '3.66',
      data: '2026-12-13',
      mudancas: {
        alterado: [
          'Aba ⚙️ Configuração: o WhatsApp da unidade e os números dos avisos têm o país fixo (Brasil, +55), uma caixa para o DDD e outra para o número (#694).',
        ],
        corrigido: [
          'Aba ⚙️ Configuração: o número dos avisos digitado sem o 55 é gravado com o 55, e a tela mostra o número gravado logo depois do Salvar (#694).',
        ],
      },
    },
    {
      versao: '3.65',
      data: '2026-12-13',
      mudancas: {
        adicionado: [
          'A Alice pode registrar o primeiro contato de uma família e a confirmação do agendamento direto no CRM, sem o add-on da planilha. A família aparece na lista e o agendamento muda para confirmado do mesmo jeito. Por enquanto só em homologação (#531).',
        ],
      },
    },
    {
      versao: '3.64',
      data: '2026-12-13',
      mudancas: {
        adicionado: [
          'Aba 📊 Resumo: o cabeçalho ◀ Mês ▶, igual ao da aba 📅 Mês, escolhe o mês dos cartões. O mês anterior e a média de 6 meses acompanham o mês escolhido (#692).',
        ],
        corrigido: [
          'Aba 📊 Resumo: Planos fechados conta no mês em que o plano fechou, e não no mês da Primeira Experiência. Agendamentos confirmados (D-1) conta no mês da véspera da PE, o dia da confirmação (#679).',
        ],
      },
    },
    {
      versao: '3.63',
      data: '2026-12-13',
      mudancas: {
        corrigido: [
          'Segurança: a página da proposta mostra como texto o que vem no link, e a API não devolve mais detalhes internos num erro inesperado (#689, #691).',
        ],
      },
    },
    {
      versao: '3.62',
      data: '2026-12-13',
      mudancas: {
        alterado: [
          'Detalhe do lead: o 📞 Corrigir telefone passa a valer em produção, depois do teste em homologação (#685). Toda a equipe pode corrigir. Se o número já é de outra família, confira com cuidado antes de responder que é a mesma: as fichas se unem.',
        ],
      },
    },
    {
      versao: '3.61',
      data: '2026-12-13',
      mudancas: {
        adicionado: [
          'Detalhe do lead: botão 📞 Corrigir telefone, para o telefone digitado errado. Se o número já é de outra família, a tela pergunta se é a mesma e une as fichas. Por enquanto só em homologação (#663).',
          'Aba ⚙️ Configuração: seção Avisos à equipe, com a lista de números de cada aviso (falha do PIX, atendimento humano, aceite online e pagamento do plano) (#666).',
          'Unir famílias: o Histórico de alterações diz de qual ficha a família veio, e o que veio dela ganha a etiqueta Migrado no Histórico, nas Comunicações e nas Propostas (#662).',
        ],
        alterado: [
          'Unir famílias: a ficha que desaparece pode ter conversa do WhatsApp própria. A ficha que fica recebe a conversa ou a guarda como anterior, e a Alice continua achando a família (#665).',
          'Unir famílias em homologação: vale para qualquer família, não só as de teste (#664).',
        ],
        corrigido: [
          'Detalhe do lead: o ➕ Agendar abre direto no formulário, sem mostrar a busca antes (#661).',
        ],
        removido: [],
      },
    },
    {
      versao: '3.59',
      data: '2026-12-13',
      mudancas: {
        adicionado: [
          'Aba 📊 Resumo e quadro do dia: conversão Agendamento → PE paga, com meta na aba ⚙️ Configuração (#675).',
          'Aba 📊 Resumo: Leads → Agendamentos e Lead → Fechamento mostram quantos agendamentos e fechamentos do mês vêm de meses anteriores (#674).',
          'Quadro do dia: no primeiro login do dia, o CRM mostra as conversões do mês atual, a média, a meta e uma mensagem de incentivo (#671).',
          'Aba ⚙️ Configuração: seção Resumo e metas, com as metas das conversões, a margem do "quase lá" e os textos do quadro do dia (#671).',
        ],
        alterado: [
          'Aba 📊 Resumo: as metas saem da aba ⚙️ Configuração, seção Resumo e metas. Sem a seção preenchida, a meta não aparece (#671).',
          'Aba 📊 Resumo: Leads → Agendamentos e Lead → Fechamento passam a contar o lead de um mês anterior no mês em que ele agenda ou fecha. A base são os leads em aberto no mês: os captados no mês e os dos últimos 90 dias ainda sem agendamento ou fechamento (#670).',
          'Detalhe do lead: o ➕ Agendar da família sem telefone (#634) e o 🔗 Unir a outra família (#512) passam a valer em produção, depois do teste em homologação (#659). O 🔗 Unir continua só para quem a configuração autoriza.',
          'Aceite online da proposta (#541 e #542): a família pode escolher o plano e pagar pelo PIX na própria página. Quando o pagamento é confirmado, o sistema marca o Fechou sozinho e manda a boas-vindas padrão, sem prévia. Um lead pode aparecer fechado sem ninguém ter clicado: é o pagamento online, e o Histórico de alterações mostra a origem "pagamento online".',
          'Aba 📋 Minhas propostas: a coluna Abertura passa a mostrar quando a família abriu o link (👀 abriu há…). O botão 🔗 Abrir da equipe não conta (#538).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.58',
      data: '2026-12-08',
      mudancas: {
        adicionado: [
          'Aba 📋 Minhas propostas: abrir a proposta de um número que não tem cadastro mostra o aviso para cadastrar a família em ➕ Agendar, e o botão Gerar fica desligado (#537).',
        ],
        alterado: [
          'O link antigo do proposta.html (o da planilha e os já enviados) continua abrindo a proposta no CRM. A página agora só faz esse redirecionamento (#537).',
        ],
        corrigido: [],
        removido: [
          'O atalho Baby Friday 2026 saiu da proposta, porque a campanha acabou em 01/12/2026. Para dar desconto só na 1ª parcela, escolha o modo 1ª parcela no formulário (#537).',
        ],
      },
    },
    {
      versao: '3.57',
      data: '2026-12-08',
      mudancas: {
        adicionado: [
          'Aba 📊 Resumo: o número do mês atual aparece grande, e as conversões com meta ganham uma barra de 0% a 100% com um risco na meta (#644).',
          'Aba 📖 Ajuda: o índice fica fixo ao lado do manual em telas largas, e o campo Buscar no manual esconde as seções que não têm o que você digitou (#645).',
          'Aba 🗂️ Quadro: a legenda de Quente, Esfriando e Frio aparece em selos coloridos (#645).',
        ],
        alterado: [
          'Visual do CRM: títulos das seções na fonte da marca, telefone formatado, nome da turma e datas no formato brasileiro. As abas largas usam a mesma largura (#640).',
          'Abas 🗓️ Semana, 📅 Mês e ❄️ Frios: em telas a partir de 1024px cada ação mostra o símbolo e um nome curto. Os botões quebram linha sem deixar buracos (#641).',
          'Abas 🗓️ Semana, 📅 Mês e ❄️ Frios: no celular cada agendamento vira um cartão, com as ações embaixo e o nome escrito. As abas ficam mais compactas, e a aba aberta rola para a vista (#642).',
          'Detalhe do lead: abre num painel à direita (tela cheia no celular), e cada agendamento é um cartão com os botões de ação com o nome escrito (#643).',
          'Aba 🗂️ Quadro: o selo de idade do card só aparece com o filtro Todos (#645).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.56',
      data: '2026-12-07',
      mudancas: {
        adicionado: [
          'Aba ⚙️ Configuração, Planos e preços: cada frequência mostra se o Total no PIX bate com parcelas × parcela − 5%, ou o valor esperado. É só aviso (#638).',
          'Aba ⚙️ Configuração, Mensagens: textos em grupos por assunto, busca por nome ou conteúdo, botões para inserir a variável no cursor e a prévia do texto com o exemplo Ana e Pedro (#638).',
          'Aba ⚙️ Configuração: a barra do rodapé conta as alterações não salvas, o campo alterado mostra o valor de antes, e o Descartar volta ao que está gravado (#638).',
          'Aba 📋 Minhas propostas: períodos Todas, Hoje, 7 dias, 30 dias ou escolhido, busca por nome da mãe ou do bebê e o botão Copiar link (#638).',
          'Formulário da proposta: o resumo A família vai ver, ao lado do botão Gerar link (#638).',
        ],
        alterado: [
          'Aba ⚙️ Configuração: visual novo, com menu em dois grupos (Página dos planos e Unidade), cartões e as frequências dos planos em tabela (#638).',
          'Formulário da proposta: visual novo em cartões. Tipo, sexo, plano em destaque e validade viraram botões, e os itens extras viraram pílulas (#638).',
          'Aba 📋 Minhas propostas: a lista mostra quando foi criada (Hoje, Ontem ou a data), a família, quantas vezes o link foi aberto e se o link venceu (#638).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.55',
      data: '2026-12-07',
      mudancas: {
        adicionado: [
          'Aba 📋 Minhas propostas: o botão ↩️ Voltar à proposta em edição traz de volta o formulário que você deixou ao trocar de aba, com o que foi digitado (#536).',
          'A aba 📝 Proposta agora se chama 📋 Minhas propostas e abre direto na lista das suas propostas. O formulário só abre a partir de um lead (📄 Gerar proposta ou Editar a proposta), como painel da aba. A busca de lead é só a da aba 🔎 Buscar (#536).',
          'Aba 📋 Minhas propostas: o formulário agora é do próprio CRM, sem a tela antiga embutida. A proposta é gravada pelo servidor, que confere os campos: o erro aparece debaixo do campo e nada é gravado (#535, #536).',
          'Depois de gerar o link, a janela de revisão do texto abre e o 📤 Enviar pela Alice só manda quando você confirma. O 📲 Abrir no WhatsApp Web fica como alternativa (#536).',
          'O 📋 Minhas propostas é uma lista do CRM com as propostas que você gerou, com data, responsável e link (#535, #536).',
          'Aba ⚙️ Configuração: cada seção é um formulário com campos, sem código. O servidor confere os valores e mostra o erro debaixo do campo. Itens que a tela não conhece são mantidos ao salvar (#568).',
        ],
        alterado: [
          'Aba ⚙️ Configuração: o histórico guarda a versão de antes de cada Salvar. O ↩️ Restaurar só carrega a versão no formulário, e só o Salvar grava. O selo PROD ou HML mostra o ambiente (#568).',
          'Aba ⚙️ Configuração, Horários: o 🗑 Remover tira uma turma da grade, e a turma deixa de receber agendamento (#568).',
        ],
        corrigido: [],
        removido: [
          'O formulário antigo do proposta.html deixou de abrir pelo CRM, e o Config Editor saiu dele. O link de proposta da planilha e os links antigos continuam abrindo a aba 📋 Minhas propostas (#536, #568).',
        ],
      },
    },
    {
      versao: '3.54',
      data: '2026-12-07',
      mudancas: {
        adicionado: [
          'Detalhe do lead: a família sem telefone (só Instagram ou conversa da Alice) também tem o ➕ Agendar. O formulário pede o telefone primeiro, e o sistema passa o cadastro para ele. Se o telefone já é de outra família, a tela pergunta se é a mesma e une as duas (#634).',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.53',
      data: '2026-12-07',
      mudancas: {
        adicionado: [
          'Detalhe do lead: botão ➕ Agendar, que abre o formulário de agendamento com os dados da família já preenchidos (#629).',
        ],
        alterado: [],
        corrigido: [
          'Detalhe do lead: os botões dos agendamentos passam para a primeira coluna da tabela e aparecem sem rolar a tela para o lado (#628).',
        ],
        removido: [],
      },
    },
    {
      versao: '3.52',
      data: '2026-12-03',
      mudancas: {
        adicionado: [
          'Detalhe do lead: a tabela Agendamentos tem os mesmos botões da agenda (presença, fechou, proposta, PE paga, reagendar, cancelar e desfazer). O detalhe se atualiza depois da ação (#612).',
          'Quadro: botões Todos, Quente, Esfriando e Frio filtram os cards pela idade. A aba abre em Quente (#613).',
          'Semana e Mês: a família que faltou e vai remarcar (marcada "reagendar") aparece com o selo A remarcar e os botões 💰 PE paga e 📅 Reagendar. O detalhe do lead tem os mesmos dois botões (#616).',
        ],
        alterado: [
          'Quadro: os rótulos de idade passam de Fresco/Envelhecido/Vencido para Quente/Esfriando/Frio (#613).',
          'Resumo: as conversões são por coorte, e Confirmações → Comparecimento virou Agendamentos → Comparecimento (#614).',
        ],
        corrigido: [
          'Resumo: acabaram os percentuais acima de 100%. O mês em andamento aparece como parcial, sem seta nem cor de variação (#614).',
        ],
        removido: [],
      },
    },
    {
      versao: '3.51',
      data: '2026-12-02',
      mudancas: {
        adicionado: [
          'No ➕ Agendar e no 📅 Reagendar há uma cobrança nova da PE: "Chave PIX enviada pelo sistema". O sistema manda à mãe a chave PIX da unidade, o valor e o copia-e-cola, sem taxa de provedor. Ele não confere o pagamento: você confere o comprovante e marca 💰 PE paga (#593).',
          'O histórico de comunicações do lead mostra a mensagem "Chave PIX" (#593).',
        ],
        alterado: [
          'A cobrança "Pedir para gerar o PIX" agora se chama "PIX pelo provedor (Mercado Pago)". As opções de cobrança só aparecem quando o servidor consegue fazê-las (#593).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.50',
      data: '2026-12-01',
      mudancas: {
        adicionado: [
          'A aba ⚙️ Configuração tem um doc novo, Termos (texto e versão do aceite online). Sem ele, o botão de aceite não aparece na página da família (#541).',
          'No Histórico de alterações do lead, a origem "Pagamento online (PIX do plano)" mostra o Fechou marcado pelo pagamento do plano (#542).',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.49',
      data: '2026-12-01',
      mudancas: {
        adicionado: [
          'Na lista Propostas do detalhe do lead, a coluna Abertura mostra se a família abriu o link ("👀 abriu há 2 h (3×)") ou "ainda não abriu". A abertura pelo botão Abrir da equipe não conta (#538).',
        ],
        alterado: [
          'A página de planos da família carrega a proposta pela API do sistema, não mais direto do banco de dados (#534).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.48',
      data: '2026-11-30',
      mudancas: {
        adicionado: [
          'Se a configuração estiver incompleta, a aba 📝 Proposta mostra um aviso dizendo o que falta e não gera link. Antes, ela gerava com valores guardados no sistema, que podiam estar velhos (#563).',
        ],
        alterado: [
          'Preços, textos e dados da unidade vêm só da aba ⚙️ Configuração. Se faltar algum item, a página de planos da família mostra uma mensagem de erro em vez de um valor velho, e o PIX da Primeira Experiência não é gerado (#563).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.47',
      data: '2026-11-29',
      mudancas: {
        adicionado: [
          'Nova aba 📝 Proposta: o proposta.html dentro do CRM, com o formulário e o histórico de propostas. O que você digitou continua lá ao passar por outra aba (#532).',
          'Na aba 📝 Proposta você escolhe a família pela busca (nome ou telefone) e o bebê, e o formulário abre preenchido e ligado ao lead, sem digitar de novo. A aba não abre formulário em branco (#545).',
          'A proposta agora fica só dentro do CRM: o link de proposta da planilha e os links antigos do proposta.html abrem a aba 📝 Proposta, já preenchida. O botão 📋 Minhas propostas da aba mostra as propostas geradas (#546).',
          'Nova aba ⚙️ Configuração com o Config Editor (preços, textos, horários). Só aparece, e só grava, para quem tem a permissão; o botão ⚙️ Config saiu da aba 📝 Proposta (#547).',
        ],
        alterado: [
          'O 📄 Gerar proposta do detalhe do lead e o Editar a proposta do Marcar presença abrem na aba 📝 Proposta, não mais em outra aba do navegador. Ctrl+clique (⌘+clique no Mac) ainda abre em outra aba (#532).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.46',
      data: '2026-11-28',
      mudancas: {
        adicionado: [
          'Nova aba 🗂️ Quadro: os leads em andamento em 4 colunas (Contato, Agendado, Compareceu e Fechado), com PE paga, confirmado, travado e o envelhecimento de cada card. Dá para marcar a presença e o fechou pelo botão do card ou, no computador, arrastando o card para a coluna seguinte: o mesmo diálogo da agenda abre antes de gravar. No celular as colunas ficam empilhadas e sem arrastar (#255).',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.45',
      data: '2026-11-28',
      mudancas: {
        adicionado: [
          'Nova aba 📊 Resumo: os 9 indicadores do funil (leads captados, Primeiras Experiências agendadas, confirmados, comparecimentos, planos fechados e as 4 conversões) com o mês atual, o mês anterior, a média dos 6 meses fechados e a meta nas 3 conversões que têm meta (#253).',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.44',
      data: '2026-11-28',
      mudancas: {
        adicionado: [
          'Nova seção Histórico de alterações no detalhe do lead: mostra quem mudou o quê e quando (presença, fechou, pagamento da PE, anotações, dados corrigidos, famílias unidas), do mais novo para o mais antigo. A origem "Planilha" é a porta por onde a mudança chegou, não quem digitou, e o histórico só começa quando o registro entrou no ar (#392).',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.43',
      data: '2026-11-17',
      mudancas: {
        adicionado: [
          'No detalhe do lead, o botão 🔗 Unir a outra família junta duas fichas da mesma mãe (por exemplo, o mesmo número com e sem o 9º dígito). Os agendamentos, bebês, mensagens e propostas vão para a ficha que fica, e a planilha acompanha. Só aparece para quem a configuração autoriza.',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.42',
      data: '2026-11-17',
      mudancas: {
        adicionado: [
          'No ➕ Agendar, a busca por telefone acha a família mesmo quando o número está com ou sem o 9º dígito, e avisa que é o mesmo número. Criar uma família nova num número que já existe em outro formato é recusado, com a família que já existe (#510).',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.41',
      data: '2026-11-02',
      mudancas: {
        adicionado: [
          'No ✏️ Corrigir dados agora dá para corrigir o nome do bebê (por exemplo, completar "Ana" para "Ana Clara Marinho"). O nome novo vale para todos os agendamentos dele, na planilha também; se já existe outro bebê com esse nome na família, o sistema recusa (#489).',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.40',
      data: '2026-10-31',
      mudancas: {
        adicionado: [
          'Proposta: o desconto especial agora pode valer só na 1ª parcela (campo "Aplicar o % em"). Com ele, a família vê "1ª de R$X + 5x de R$Y" e o PIX à vista soma as parcelas, sem os 5% do PIX (#496).',
          'Proposta: checkbox "Baby Friday 2026" que preenche o desconto de 50% na 1ª parcela do Semestral. Ele aparece até 30/11/2026 e some em 01/12/2026 (#496).',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.39',
      data: '2026-10-24',
      mudancas: {
        adicionado: [
          'Botão ✏️ Corrigir dados no detalhe do lead: corrige nome e e-mail da mãe, como chegou, e nascimento, sexo, alergia e prematuro do bebê, sem abrir a planilha, com uma tela de conferência (antes → depois) antes de gravar. A correção vale para todos os agendamentos da família na planilha, para não voltar ao erro (#488).',
          'Botão ✏️ Corrigir PE paga: ajusta o valor e o motivo de uma PE marcada paga à mão (#488).',
        ],
        alterado: [
          'Os botões ↩️ Desfazer das listas de linha fina ganharam coluna própria e não ficam mais fora do lugar (#488).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.38',
      data: '2026-10-23',
      mudancas: {
        adicionado: [],
        alterado: [
          'Os botões ↩️ Desfazer presença e ↩️ Desfazer fechou também aparecem para a conta babygymlondrina@gmail.com, além do Michel (#398).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.37',
      data: '2026-10-22',
      mudancas: {
        adicionado: [
          'Botões ↩️ Desfazer presença e ↩️ Desfazer fechou, para corrigir um clique errado. Só aparecem para quem o Michel autorizou e só em agendamento com identificação; a confirmação diz o que não volta (mensagem e proposta já enviadas) e fica registrado quem desfez (#398).',
          'Ao marcar o Fechou de novo depois de desfazer, a janela da mensagem avisa quando a boas-vindas já foi enviada para a família e abre com "Só marcar" em foco (#398).',
        ],
        alterado: [
          'Presença e fechou já marcados deixam de ser definitivos pela tela: o "avise o Michel" do manual vale agora só para quem não tem a permissão de desfazer (#398).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.36',
      data: '2026-10-22',
      mudancas: {
        adicionado: [],
        alterado: [
          'As colunas das listas de linha fina (Semana, Mês e Frios) agora ficam no mesmo lugar de um dia para o outro: hora, bebê, mãe, turma, telefone, confirmação, PE e os ícones alinham de cima a baixo, e a coluna dos botões ganhou o título "Ações" (também no Painel do Dia). Rótulos compridos, como "PE paga (passou para o novo horário)", são cortados com reticências e aparecem inteiros ao passar o mouse. Em telas abaixo de 1200px a lista rola para o lado em vez de apertar os nomes (#481).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.35',
      data: '2026-10-22',
      mudancas: {
        adicionado: [
          'O botão 📅 Reagendar chega à equipe no sistema de verdade: cada agendamento da agenda que ainda não aconteceu pode ter o horário trocado pela tela. Ele cria a linha nova, encerra a antiga e cuida do PIX da PE sozinho, sem passar pela planilha (#473).',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.34',
      data: '2026-10-22',
      mudancas: {
        adicionado: [],
        alterado: [],
        corrigido: [
          'Depois de sair e entrar de novo (ou de a sessão expirar), cada clique da tela passava a valer em dobro: o ▶ da aba Mês pulava dois meses e os chips de filtro ligavam e desligavam no mesmo clique, parecendo não funcionar. Recarregar a página resolvia. Agora a tela liga os cliques uma vez só (#471).',
        ],
        removido: [],
      },
    },
    {
      versao: '3.33',
      data: '2026-10-22',
      mudancas: {
        adicionado: [],
        alterado: [
          'As abas Semana e Frios ficam no mesmo modelo do Mês: linha fina como a planilha, ações só em símbolo com o nome ao passar o mouse, linha inteira acesa e cabeçalho da tabela fixo ao descer (#469).',
          'Em Frios, Travar recuperação vira 🔒 e, quando o lead já está travado, Destravar recuperação vira 🔓.',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.32',
      data: '2026-10-20',
      mudancas: {
        adicionado: [
          'Na aba Mês, a linha inteira acende ao passar o mouse, em qualquer célula (#467).',
          'Na aba Mês, o cabeçalho da tabela fica fixo logo abaixo das abas ao descer a lista, em telas a partir de 1160px (#467).',
        ],
        alterado: [
          'Na aba Mês, presença e fechou ainda não marcados aparecem em cinza e ganham cor ao passar o mouse; depois de marcados ficam coloridos, com fundo e borda verdes mais fortes (#467).',
          'O botão Cancelar some de quem já teve a presença marcada ou já fechou, no Painel do Dia, na Semana e no Mês: quem já veio não se cancela (#467).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.31',
      data: '2026-10-20',
      mudancas: {
        adicionado: [],
        alterado: [
          'Aba Mês em linha fina, como a planilha: as ações viram só o símbolo (🔍 ✅ 🤝 📤 💰 📅 🚫 💬), com o nome no tooltip ao passar o mouse, cada uma sempre na mesma coluna. Painel do Dia e Semana não mudam (#465).',
        ],
        corrigido: [
          'Na aba Mês, os botões não estouram mais a largura da tabela nem quebram em várias linhas.',
        ],
        removido: [],
      },
    },
    {
      versao: '3.30',
      data: '2026-10-20',
      mudancas: {
        adicionado: [],
        alterado: [
          'O sexo do bebê e a turma passam a ser obrigatórios no agendamento, pela tela e pela Alice (#463), somando-se aos outros 7 dados (#454): agora são 9. A tela mostra "sexo do bebê" no que falta antes de liberar o Revisar; a Alice recebe a lista do que faltou e pede à mãe.',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.29',
      data: '2026-10-18',
      mudancas: {
        adicionado: [],
        alterado: [
          'Os 7 dados do agendamento passam a ser obrigatórios, pela tela e pela Alice (#454): nome do responsável, e-mail, nome completo do bebê, data de nascimento, se possui alguma alergia, se é prematuro(a) e como chegou até nós. A tela mostra o que falta antes de liberar o Revisar; a Alice recebe a lista do que faltou e pede à mãe. O nome do WhatsApp não substitui mais o nome do responsável, e o e-mail padrão do sistema não substitui o da mãe. O reagendar pela tela não pergunta nada disso (usa o cadastro da família).',
        ],
        corrigido: [
          'No ➕ Agendar, o primeiro clique no horário se perdia quando você acabava de digitar em outro campo (como alergia ou "como chegou até nós"): era preciso clicar duas vezes (#454).',
        ],
        removido: [],
      },
    },
    {
      versao: '3.28',
      data: '2026-10-18',
      mudancas: {
        adicionado: [],
        alterado: [
          'Ao marcar a PE como paga à mão, o botão passa a mostrar "Gravando na planilha…" até o servidor responder (#455).',
        ],
        corrigido: [
          'Marcar a PE como paga à mão agora tira a família de "aguardando pagamento": a confirmação passa para "a confirmar", na planilha e no CRM. Antes ela continuava "aguardando pagamento" e a mãe recebia, na véspera, o aviso para pagar uma PE que já tinha pago (#455). Linhas já marcadas antes da correção precisam ser ajustadas à mão na planilha.',
        ],
        removido: [],
      },
    },
    {
      versao: '3.27',
      data: '2026-10-16',
      mudancas: {
        adicionado: [
          'Botão 📅 Reagendar em cada agendamento da agenda (#451): escolhe o novo horário na grade da turma, cria a linha nova, encerra a antiga e cuida do PIX da PE com a mesma regra da Alice (PIX antigo cancelado, PE já paga acompanha o novo horário e nada é cobrado de novo). Em teste: por enquanto só aparece na versão de homologação (/hml/), que usa a mesma planilha da produção — use só telefone de teste.',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.26',
      data: '2026-10-15',
      mudancas: {
        adicionado: [
          'O botão ➕ Agendar está liberado no sistema de verdade (#449): a equipe marca a Primeira Experiência de uma família e a linha nasce sozinha na planilha. Atenção: a linha criada é real e, na opção "Pedir para gerar o PIX", o PIX e as mensagens à mãe saem de verdade. Para treinar, use a versão de homologação (endereço com /hml/) só com telefone de teste: a homologação usa a MESMA planilha da produção, então a linha criada lá também é real. Peça ao Michel para apagá-la depois.',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.25',
      data: '2026-10-15',
      mudancas: {
        adicionado: [
          'Quando a família reagenda uma Primeira Experiência que já estava paga, o pagamento acompanha o novo horário: a linha nova fica como paga e a antiga mostra "PE paga (passou para o novo horário)" (#439). Assim existe um só pagamento por PE paga, na linha que vale.',
          'No histórico de alterações do lead, a origem "Make (Alice)" mostra o que a Alice mudou ao agendar ou reagendar (#417, #438).',
        ],
        alterado: [
          'Agendamentos feitos pela Alice já nascem com a confirmação preenchida: "aguardando pagamento" quando o PIX ainda não foi pago e "a confirmar" quando a PE já está paga ou dispensada. Antes a coluna ficava vazia e a família não entrava no lembrete do dia anterior (#438).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.24',
      data: '2026-10-09',
      mudancas: {
        adicionado: [
          'No ➕ Agendar, "Pedir para gerar o PIX" agora gera o PIX de verdade no Mercado Pago e manda as mensagens à mãe (link do PIX e dados do pagamento) (#414, #419). Vale para qualquer família, inclusive a cadastrada à mão pela tela, sem conversa anterior com a gente (#416); precisa do e-mail do responsável. Se algo falhar, o resultado avisa o que aconteceu e "Tentar de novo" repete sem duplicar e sem cobrar duas vezes. Se as mensagens não saírem, a tela mostra o link do PIX para você mandar.',
          'No ➕ Agendar, "Pedir para gerar o PIX" ganha o campo "Valor da PE" (#427): a lista traz os valores cadastrados com início e fim que estão valendo hoje, o mais recente já marcado. O PIX sai com o valor escolhido, e o "Tentar de novo" mantém o mesmo valor mesmo que a oferta acabe nesse meio-tempo. Quem cadastra os valores é o Michel (Config → Planos).',
        ],
        alterado: [],
        corrigido: [
          'No ➕ Agendar, o campo E-mail agora só aceita e-mail no formato nome@exemplo.com (sem espaços, acentos ou pontos duplos). Antes passava qualquer coisa e o Mercado Pago recusava o PIX depois (#433). A tela avisa debaixo do campo e não deixa Revisar até corrigir.',
          'O texto anterior prometia que essa opção gerava o PIX, mas ela só gravava o status e nenhum PIX saía. Agora a promessa vale (depois de o Michel ligar a opção).',
        ],
        removido: [],
      },
    },
    {
      versao: '3.23',
      data: '2026-10-08',
      mudancas: {
        adicionado: [],
        alterado: [
          'No ➕ Agendar, data e hora deixam de ser digitadas: você escolhe um dos horários da turma e depois uma das próximas datas daquele dia da semana. A Primeira Experiência só pode ser marcada dentro dos horários cadastrados (#413). A turma passou a ser obrigatória.',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.22',
      data: '2026-10-08',
      mudancas: {
        adicionado: [
          'Botão ➕ Agendar: marca a Primeira Experiência de uma família e cria a linha na planilha, sem colar nada (#271). Em teste: por enquanto só aparece na versão de homologação (/hml/); no sistema de verdade aparece quando o Michel liberar, depois de validar a criação da linha.',
          'O formulário procura a família por telefone ou nome antes de cadastrar uma nova, sugere a turma pela idade do bebê e traz a porta do JSON do ChatGPT, com o prompt para copiar.',
          'Três cobranças da PE ao agendar, sem nenhuma pré-marcada: pedir para gerar o PIX, PIX já enviado ou não vai pagar a PE (com justificativa).',
          'Novos rótulos da PE na agenda: "Aguardando PIX", "PIX enviado (manual)" e "PE dispensada".',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.21',
      data: '2026-10-08',
      mudancas: {
        adicionado: [],
        alterado: [
          'No diálogo Marcar PE paga, o aviso de "já existe um PIX gerado" só aparece enquanto o PIX ainda não venceu. PIX vencido não pode mais ser pago, então deixa de avisar (#405).',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.20',
      data: '2026-10-07',
      mudancas: {
        adicionado: [
          'Botão 💰 Marcar PE paga na agenda: registra à mão que a Primeira Experiência foi paga (PIX direto, por exemplo), sem abrir a planilha. Pede o valor recebido e um motivo obrigatório (mínimo de 10 caracteres), e grava seu e-mail como quem conferiu (#397).',
          'Aviso no diálogo quando já existe um PIX do sistema pendente para a PE: se a família ainda puder pagá-lo, o dinheiro entra duas vezes.',
          'Coluna AP (observacaoPE) na planilha, com o motivo escrito ao marcar a PE como paga.',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.19',
      data: '2026-10-05',
      mudancas: {
        adicionado: [
          'As mensagens automáticas do Make (confirmação D-1, pesquisa de satisfação e PIX) passam a poder aparecer na seção Comunicações do detalhe do lead, com "make" em Quem, à medida que os cenários forem ajustados para registrá-las (#336).',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.18',
      data: '2026-10-05',
      mudancas: {
        adicionado: [
          'Botão 📤 Enviar proposta nos agendamentos com presença marcada (até o Fechou): reabre as opções de proposta, para enviar a padrão depois de ter escolhido "Editar a proposta" ou "Só marcar" (#381).',
          'Aviso na revisão da proposta padrão quando outra proposta (a editada, por exemplo) já foi enviada para o mesmo agendamento: a família receberia duas (#381).',
        ],
        alterado: [],
        corrigido: [
          'Depois de "Editar a proposta" no Marcar presença, não havia mais como enviar a proposta padrão pelo CRM (#381).',
        ],
        removido: [],
      },
    },
    {
      versao: '3.17',
      data: '2026-10-05',
      mudancas: {
        adicionado: [
          'Seção Comunicações no detalhe do lead: o histórico do que o sistema mandou à família (boas-vindas e propostas), com quem mandou, se saiu, o motivo da falha e o texto (#335).',
          'Quando a equipe edita o texto antes de enviar, o histórico guarda a etiqueta Editada e o texto original.',
        ],
        alterado: [],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.16',
      data: '2026-10-05',
      mudancas: {
        adicionado: [
          'Marcar fechou abre a mensagem de boas-vindas numa caixa editável, com "Marcar e enviar", "Só marcar, sem mensagem" e Cancelar (#338).',
          'A proposta padrão do Marcar presença e o botão Enviar pela Alice do proposta.html mostram o texto numa caixa editável antes de enviar (#337).',
        ],
        alterado: [
          'A proposta padrão gera e grava a proposta, mas só é enviada depois que a equipe confirma o texto.',
          'Quando a mensagem do Fechou ou da proposta não sai, o link Enviar pelo WhatsApp leva o texto que a equipe revisou.',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.15',
      data: '2026-10-04',
      mudancas: {
        adicionado: [
          'A proposta abate o valor que a família PAGOU na Primeira Experiência (coluna AN da planilha), e não o preço do dia: promoção de PE não muda o abatimento de quem já pagou (#354, #358).',
          'Campo "valor pago" no formulário da proposta, preenchido pelo CRM e pela planilha, editável antes de gerar o link.',
          'Colunas novas na DadosAgendamento: AN (valor da PE) e AO (quem conferiu o comprovante do PIX direto) (#355).',
          'O link da proposta vindo da planilha passa a levar o id do agendamento (#321).',
        ],
        alterado: [
          'Na PE paga por PIX direto, a equipe passa a digitar na AN o valor recebido, junto do "pago" na AB.',
        ],
        corrigido: [],
        removido: [],
      },
    },
    {
      versao: '3.14',
      data: '2026-10-02',
      mudancas: {
        adicionado: [
          'Aba 📖 Ajuda: manual do CRM com índice e histórico de novidades por versão (issue #348).',
          'Mapa de quais colunas da planilha DadosAgendamento aparecem no CRM.',
        ],
        alterado: [
          'A mensagem de boas-vindas do Marcar fechou agora traz o app Tecnofit, a foto no perfil e a turma do bebê (#328).',
        ],
        corrigido: [
          'A Semana não esconde mais quem já fechou nos dias passados (#344).',
          'A proposta enviada a partir do CRM leva só o primeiro nome da mãe e do bebê (#343).',
        ],
      },
    },
    {
      versao: '3.13',
      data: '2026-09-29',
      mudancas: {
        adicionado: [
          'Marcar presença abre a pergunta "Marcar presença e…": enviar a proposta padrão pela Alice, editar a proposta antes de enviar, ou só marcar (#329).',
          'Botão 🤖 Enviar pela Alice no proposta.html.',
        ],
      },
    },
    {
      versao: '3.12',
      data: '2026-09-24',
      mudancas: {
        adicionado: [
          'Anotações pós-PE no detalhe do lead, editáveis e sincronizadas com a planilha (#308).',
          'Lista de Propostas já geradas no detalhe do lead (#296).',
          'Botões Marcar presença, Marcar fechou e Cancelar também na Semana e no Mês (#244).',
          'Coluna Data no Mês e selos "hoje" e "já passou" na Semana.',
          'Aviso na tela quando a mensagem automática do WhatsApp não sai (#269).',
        ],
        alterado: ['A Semana abre ancorada em hoje.'],
      },
    },
    {
      versao: '3.11',
      data: '2026-09-18',
      mudancas: {
        adicionado: [
          'Aba 📅 Mês, com navegação por mês e filtros combináveis.',
          'Aba 🔎 Buscar: nome do bebê, do responsável ou telefone, com tolerância a erro de digitação.',
        ],
        alterado: [
          'A Semana passou a mostrar 7 dias antes e 7 depois de hoje (#244).',
          'O topo da tela (abas) fica fixo ao rolar.',
        ],
      },
    },
    {
      versao: '3.10',
      data: '2026-09-16',
      mudancas: {
        alterado: ['Os botões de ação (presença, fechou, cancelar, travar) passam a vir ligados.'],
      },
    },
    {
      versao: '3.9',
      data: '2026-09-16',
      mudancas: {
        adicionado: [
          'Botões Marcar presença, Marcar fechou, Cancelar e Travar/Destravar recuperação, sincronizados com a planilha.',
          '👦/👧 ao lado do nome do bebê no Painel do Dia.',
        ],
      },
    },
    {
      versao: '3.8',
      data: '2026-08-25',
      mudancas: {
        adicionado: [
          'Primeira versão da tela da equipe (somente leitura): Painel do Dia, Semana, Frios, detalhe do lead e Gerar proposta.',
        ],
      },
    },
  ],
};
