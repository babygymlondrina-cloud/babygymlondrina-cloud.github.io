# Operação — Baby Gym Londrina Planos App

Este documento é para a **equipe da Baby Gym Londrina**: como usar a tela do CRM, como gerar links de fechamento, o que o cliente vê, planos disponíveis e regras de negócio.

---

## As duas telas

| Tela | Quem usa | Onde |
|---|---|---|
| **CRM** | Equipe Baby Gym | `crm.html` (URL não divulgada): a agenda do dia, os leads, as propostas e a configuração |
| **Página dos planos** | Pai/mãe | `planos.html`: abre pelo link da proposta |

O CRM pede **login com a conta Google autorizada**, e a sessão vale 24 horas.

> O antigo `proposta.html` só redireciona para o CRM. A proposta agora se faz na aba **📋 Minhas propostas**.

> O passo a passo completo e sempre atualizado está na aba **📖 Ajuda** do CRM. Este documento traz o resumo.

---

## O CRM (crm.html) — a tela do dia a dia

Substitui abrir a planilha "Dados de atendimento IA" para ver quem chega hoje **e para trabalhar o lead do agendamento ao fechamento**.

### Painel do Dia — a tela que abre primeiro

O Painel acompanha o relógio. Ele se divide em três faixas, e elas mudam sozinhas
conforme a hora passa — **sem precisar recarregar a página**:

| Faixa | O que é |
|---|---|
| **Agora** | O bloco do horário corrente, em destaque forte: quem deve chegar agora |
| **Já passou** | Os horários anteriores, esmaecidos — é a sua lista de conferência do dia |
| **Ainda vem** | Os horários seguintes de hoje, visíveis e discretos |

A **turma** aparece uma vez só, ao lado do horário no topo do bloco — cada horário
tem uma turma só, então repetir na frente de cada bebê era ruído. Dentro do
bloco, cada linha traz o **nome do bebê** em destaque (com 👦 ou 👧 na frente,
quando o sexo está cadastrado) e o **nome da mãe** logo abaixo, mais discreto —
o bebê é quem você confere primeiro, a mãe é o contexto.

Às 13:59 o bloco das 14h ainda está em "ainda vem"; às 14:00 ele vira "agora"; às
15:00 desce para "já passou". A tela faz isso pelo relógio do computador, sozinha.

Embaixo das faixas vem **a lista completa do dia**, com o estado de **confirmação**
e de **pagamento da PE** de cada agendamento — os dois itens que você confere de
manhã.

**Agendamento sem horário na planilha** não consegue entrar em faixa nenhuma (não
dá para saber onde colocar). Ele aparece num aviso laranja e na lista completa —
se isso acontecer com frequência, é sinal de que a coluna de horário está ficando
vazia na planilha.

### O que cada linha traz

Cada botão fica sempre no mesmo lugar. O que não vale para aquela linha fica
**apagado**: passe o mouse sobre ele para ver o motivo.

Em **todas as três faixas**, cada linha tem:

- **Marcar presença** — o mesmo que marcar o checkbox `Compareceu` (coluna V) na
  planilha. Depois de um clique, vira "✓ Presença". Se marcou errado, quem tem a permissão (o Michel define) usa o
  **↩️ Desfazer presença**; quem não tem, avisa o Michel (issue #398). Fica nas três faixas de propósito: a presença é marcada quando
  a mãe **chega** — ou seja, dentro do horário corrente, não só depois que ele
  passa —, e você precisa enxergar como está cada agendamento antes mesmo de a
  hora chegar.
- **Marcar fechou** — o mesmo que marcar o checkbox `Fechou` (coluna X). Mesma
  regra do "Marcar presença": se marcou errado,
  quem tem a permissão usa o **↩️ Desfazer fechou**. O clique abre a mensagem de boas-vindas
  para você revisar: mensagem enviada à família não tem como desfazer.
- **Cancelar** — o mesmo que escrever `cancelado` na coluna de status
  (`statusConfirmacao`, coluna T) da planilha. **Pede confirmação** antes de
  agir, porque é a ação mais difícil de desfazer: o agendamento sai
  da agenda de hoje e da Semana assim que você confirma.
- **💰 Marcar PE paga** (issue #397) — registra à mão que a Primeira Experiência foi paga
  (PIX direto, por exemplo) em vez de digitar `pago` na planilha. Pede o **valor recebido** e o
  **motivo de estar marcando à mão** (obrigatório) e grava o seu e-mail
  como quem conferiu. Só marque **depois de receber**. Se já existe um PIX do sistema pendente, o
  diálogo avisa: se a família ainda puder pagá-lo, o dinheiro entra duas vezes. Quando a PE
  já consta como paga, o mesmo lugar mostra o **✏️ Corrigir**; não dá para marcar uma PE que o Mercado Pago já confirmou. Agendamento
  antigo, sem identificação da linha, fica com o botão apagado: avise o Michel. O pagamento vale pelo que está no
  CRM, e a planilha é só uma cópia. Se aparecer o aviso "não atualizou a planilha", digite `pago`, o
  valor, seu e-mail e o motivo na linha, para a cópia ficar igual.
- **📅 Reagendar** — muda a data, o horário e a turma da Primeira Experiência. A PE já paga não é
  cobrada de novo.
- **💬 Conversa** — abre a conversa no WhatsApp com aquele telefone.

Só na faixa **"já passou"** aparece também:

- **📄 Proposta** — abre o detalhe do lead, de onde sai o link de proposta pronto.
  Fica só ali porque proposta é conversa de depois da Primeira Experiência.

No topo da tela, ao lado de ↻ Atualizar, fica o **➕ Agendar**. Ele procura a
família por telefone ou nome e, só se ela não existir, cadastra. Sugere a turma pela
idade do bebê, pede a cobrança da PE e cria a linha na planilha sozinho.

Cada clique aparece na tela **na hora** — antes mesmo de a planilha confirmar.
Se a API recusar a ação (sem internet, sessão expirada, etc.), a tela desfaz
sozinha o que mostrou e avisa em vermelho o que houve; tente de novo.

### O aviso "não atualizou a planilha"

De vez em quando um clique salva certinho no CRM mas não consegue atualizar a
célula correspondente na planilha (a planilha caiu, a linha já não existe mais
lá, etc.). Nesse caso aparece um aviso laranja discreto — **"Isso foi salvo no
CRM, mas não atualizou a planilha automaticamente"**. O clique não se perdeu:
**confira a linha correspondente na planilha "Dados de atendimento IA" e
atualize à mão** (o mesmo checkbox/coluna que a ação mexeria). Se isso
acontecer com frequência, avise o Michel — pode ser sinal de que a permissão
de escrita na planilha caiu.

### Travar recuperação (aba ❄️ Frios)

Na lista de leads a recuperar, cada linha tem um botão que alterna entre
**Travar recuperação** e **Destravar recuperação**, conforme o estado atual —
o mesmo que marcar/desmarcar o checkbox `Travar` da aba `LeadsFrios` na
planilha. **Travar um lead assume a recuperação dele: se ele fechar um dia —
sem prazo — a comissão de quem travou dobra.** Só trave um lead que você está
de fato trabalhando.

### As outras abas

| Aba | O que mostra |
|---|---|
| **🗓️ Semana** | Os agendamentos de hoje até daqui a 5 dias, dia a dia, com telefone e link de conversa — o que você mandava na mensagem das 18h |
| **❄️ Frios** | Os leads a recuperar (mesma regra da aba `LeadsFrios` da planilha), com o botão de travar/destravar |
| **🔎 Buscar** | Busca a família pelo telefone ou pelo nome |
| **📋 Minhas propostas** | As propostas que você gerou e o formulário da proposta |

O menu tem outras abas (Mês, Resumo, Quadro, Marketing e Configuração), explicadas na 📖 Ajuda. Algumas só aparecem para quem tem a permissão.

### Detalhe do lead

A busca (e o botão 📄 de qualquer lista) abre uma janela com tudo o
que o CRM sabe daquele responsável: contato, bebês, agendamentos e histórico de
confirmação e pagamento.

Cada bebê tem seu próprio botão **📄 Gerar proposta**, que abre o formulário da proposta
já preenchido com mãe, bebê, sexo, turma, telefone e se a PE está paga. É o que
substitui a coluna de link que existia na planilha — e, diferente dela, acerta
quando a família tem dois filhos com turmas diferentes.

### Quando a tela atualiza

A tela busca dados novos:

- ao abrir;
- ao você voltar para a aba do navegador;
- sozinha, a cada 5 minutos, **enquanto a aba estiver à vista**;
- quando você clica em **↻ Atualizar**.

**Aba escondida atrás de outra não busca nada** — é de propósito: a tela fica aberta
o dia inteiro e cada busca custa. Se ficou muito tempo em outra aba, volte para ela
ou clique em ↻ Atualizar.

### Quando alguma coisa dá errado

A tela nunca fica em branco: ela diz o que houve, em cima da lista.

| Mensagem | O que fazer |
|---|---|
| "Sua sessão expirou" | Entrar de novo com o Google |
| "Seu e-mail não tem acesso à API do CRM" | Falar com o Michel — o e-mail precisa ser liberado no servidor, não só no login |
| "Sem conexão com a API do CRM" | Conferir a internet e clicar em ↻ Atualizar |
| "A API do CRM está fora do ar" | Esperar alguns minutos e tentar de novo; se insistir, avisar o Michel |
| "A URL da API do CRM não está configurada" | Avisar o Michel — falta um passo de configuração, não é problema seu |

---

## Como gerar uma proposta

1. Ache a família na aba **🔎 Buscar** e clique em **📄 Gerar proposta** no detalhe do lead. Na agenda, use **Editar a proposta** ao marcar a presença.
2. Confira os cartões **Família**, **O link**, **Desconto especial** e **Itens extras**. O formulário já abre preenchido com os dados do lead.
3. Confira o resumo **A família vai ver**, com os valores de cada plano.
4. Clique em **✨ Gerar link**. Se um campo estiver errado, o erro aparece debaixo dele e nada é gravado.
5. Revise o texto da mensagem e clique em **📤 Enviar pela Alice**. Se a Alice não mandar, use **📲 Abrir no WhatsApp Web**.

As propostas que você gerou ficam em **📋 Minhas propostas**, com busca por nome e filtro por período.

> **Importante:** família sem cadastro não gera proposta. Cadastre-a primeiro em ➕ Agendar.

---

## O que o cliente vê (planos.html)

1. Abre o link recebido no WhatsApp
2. A página exibe:
   - Saudação personalizada com nome da mãe e da criança
   - Carinha ilustrativa (links antigos com foto ainda a exibem até expirar)
   - Banner de desconto (se ativo)
   - Cards dos planos Anual, Semestral, Trimestral (e Avulsa, se habilitada)
   - Abas de **Horários** (se turma definida) e **FAQ**

   > A lista de benefícios de cada card mostra só o que o plano **inclui** (Avental, Trancamento, Cancela no 1º mês, Valor fixo). Descontos não entram nessa lista — aparecem no banner do topo, na nota laranja abaixo das frequências do plano que tem o desconto, e no botão de PIX. Assim o cliente não vê o mesmo benefício presente num card e ausente noutro.
3. O cliente escolhe plano, frequência e forma de pagamento (cartão ou PIX)
4. Clica em **Fechar no WhatsApp** → escolhe horários (se turma definida) → abre conversa com mensagem pré-preenchida

---

## Planos e preços

Os preços e o desconto do PIX valem pelo que está na aba **⚙️ Configuração → Planos e preços** do CRM. Para alterar, veja [INFRA.md](INFRA.md#como-alterar-preços).

Para conferir o que uma família vai ver, use o resumo **A família vai ver** no formulário da proposta.

---

## Regras de negócio

- Nunca chamar a visita inicial de "aula experimental" ou "primeira aula" — é sempre **Primeira Experiência Baby Gym**
- **isHoje (5%):** aplica automaticamente em links de Primeira Experiência criados há menos de 24h, apenas nos planos Anual e Semestral. Nunca ativa em links de Renovação
- **Desconto especial:** aplica apenas nos planos configurados no campo "Planos com desconto"; tem validade própria (nunca maior que a validade do link)
- **Prioridade de desconto:** especial > isHoje > nenhum
- **PIX:** desconto no total à vista, com o % da aba ⚙️ Configuração — não cumulativo com o desconto no cartão; o cliente escolhe o mais vantajoso
- Links sem campo `tipo` são tratados como Primeira Experiência (retrocompatibilidade com links antigos)
- Ao fechar com turma definida, o cliente escolhe N horários (N = 1, 2 ou 3 conforme a frequência); não é permitido dois horários no mesmo dia; para avulsa ou links sem turma, o WhatsApp abre diretamente

---

## Planilha "Dados de atendimento IA" — ao reagendar, não copie a linha

Para remarcar uma Primeira Experiência, use o **📅 Reagendar** do CRM. Ele encerra o
agendamento antigo, cancela o PIX pendente e cria a linha nova sozinho.

Se um dia precisar criar a linha à mão, **comece uma linha vazia** — não duplique a
que existe.

Cada linha tem um identificador próprio, numa das últimas colunas. Copiando a
linha, o identificador vem junto, e aí **duas linhas dizem ser a mesma**. O
sistema acredita, entende que foi só a data que mudou, e as duas viram um
agendamento só — o antigo some do CRM.

Se já copiou, o conserto é simples: **apague o conteúdo da coluna do
identificador** na linha nova (a última preenchida, com um código tipo
`8f25a6aa-7901-...`). Na passada seguinte ela ganha um identificador próprio e
as duas passam a existir separadas.

O sistema também percebe sozinho e corrige, mas pode levar até meia hora — e
nesse meio tempo a agenda fica errada.

---

## Planilha "Dados de atendimento IA" — não apague linhas

Quando uma Primeira Experiência cai, é reagendada ou entrou errado, **marque o
status na coluna T (`statusConfirmacao`) em vez de apagar a linha.** O valor é
`cancelado`.

Isso não é preferência de organização — apagar quebra coisas de verdade:

- **A linha some, o registro no sistema não.** O agendamento continua lá,
  agora sem nenhuma linha correspondente. Ele só é removido quando alguém roda
  o backfill à mão, e até lá ele aparece em relatório como divergência.
- **Some também da planilha.** Você perde o registro de que aquela PE existiu e
  por que caiu — que é justamente o que os funis contam.
- **Apagar e cadastrar de novo cria duplicata.** Cada linha tem um
  identificador próprio; a linha nova ganha um identificador novo, e a antiga
  fica no sistema como um agendamento fantasma.

`cancelado` faz o certo sozinho: o agendamento é encerrado, para de contar como
ativo, e o histórico fica.

**Se realmente precisar apagar** — linha de teste, cadastro duplicado do bot —
avise o Michel, porque precisa rodar o backfill depois. E tem uma janela pior:
**nos primeiros 30 minutos** depois que a linha entra, ela ainda não foi
sincronizada, e apagar nesse intervalo deixa um registro órfão que nem o
relatório consegue associar a nada. É exatamente quando a gente mais percebe
que uma linha entrou errada — então, nessa meia hora, `cancelado` em vez de
apagar.

---

## Como editar textos e mensagens

Use a aba **⚙️ Configuração** do CRM. Ela só aparece para quem tem a permissão; para liberar outra pessoa, fale com o Michel. A mudança vale sem deploy.

> **PROD × HML:** o topo da aba mostra um selo **PROD** ou **HML** conforme o ambiente em que você está. Cada seção tem um registro independente por ambiente: editar em HML nunca afeta o que as famílias veem, e serve para testar uma mudança antes de aplicá-la em produção.

As seções são:

| Grupo | Seções |
|---|---|
| **Página dos planos** | Planos e preços, Mensagens, Perguntas frequentes, Termos do aceite |
| **Unidade** | Dados da unidade, Turmas, Horários, Feriados e recesso |
| **CRM** | Resumo e metas, Avisos à equipe, Regras do CRM, Cadastro no Agendar, Mensagens programadas, Mensagens às famílias, Mensagens à equipe |

O ícone **(i)** ao lado de cada campo diz para que ele serve e onde aparece.

Na seção **Mensagens**, os botões **Inserir** mostram as variáveis de cada texto. As mais comuns:

| Parâmetro | Valor |
|---|---|
| `[mae]` | Nome da mãe/responsável |
| `[filho]` | Nome da criança |
| `[artigo]` | `o` (menino) ou `a` (menina) |
| `[pct]` | Percentual do desconto (ex: `10`) |
| `[motivo]` | Motivo do desconto especial |
| `[plano]` | Nome do plano (ex: `Anual`) |
| `[freq]` | Label de frequência (ex: `2× por semana`) |
| `[pag]` | Forma de pagamento (ex: `PIX à vista`) |
| `[valor]` | Valor formatado (ex: `R$4.183,80`) |
| `[planos]` | Lista de planos com desconto (ex: `Anual e Semestral`) |
| `[data]` | Data de validade formatada (ex: `31/12/2026`) |
| `[url]` | Link da proposta |
| `[apelido]` | Apelido da turma no gênero correto (ex: `pitoca`, `explorador`) |
| `[turma]` | Label da turma (ex: `Pitocos`) |

### Histórico de edições

Cada **Salvar** grava no histórico o conteúdo que estava salvo **até aquele momento** (com e-mail e horário de quem fez a alteração seguinte) — ou seja, cada entrada é um ponto de rollback real para a versão que acabou de ser substituída. Para restaurar uma versão anterior, clique nela — o conteúdo carrega no formulário — e salve novamente (isso cria mais uma entrada de histórico com o estado anterior a essa restauração). Nenhuma versão é apagada.

---

## Como editar turmas

As turmas são configuradas na seção **Turmas** da aba ⚙️ Configuração. Cada turma tem código, nome, idade, faixa de idade em meses, apelido no masculino e no feminino e, se precisar, as frequências permitidas. O **código não muda** depois de salvo.

Quando uma turma está definida no link, o hero exibe _"Foi uma alegria receber [artigo] [apelido] [filho] hoje!"_ e a mensagem WhatsApp inclui a linha `🎒 Turma: [label]`.

**Turma é campo obrigatório** no formulário. Links gerados sem turma (legados) continuam funcionando, mas a aba Horários fica oculta.

Os horários de cada turma são editados na seção **Horários** da mesma aba.
