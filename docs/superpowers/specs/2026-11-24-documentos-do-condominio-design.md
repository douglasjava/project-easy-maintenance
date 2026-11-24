# Documentos do condomínio: regulamento, convenção, atas e outros

> **Status:** ✅ APROVADA por Douglas em 24/11/2026. Épico: [EPIC-045](../../../roadmap/epics/EPIC-045.md), tasks TASK-462 a TASK-467.
> **Data:** 24/11/2026
> **Origem:** pedido da Aliria, síndica piloto: ter onde guardar o regulamento para mandar aos moradores quando pedem.

## 1. Problema

Hoje o síndico não tem onde guardar o regulamento do condomínio dentro do sistema. Quando um morador pede, ele procura o arquivo no computador ou no celular e manda pelo próprio WhatsApp.

O pedido veio do regulamento, mas os outros documentos de governança têm a mesma dor: convenção, atas de assembleia e comunicados oficiais.

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- O síndico guarda os documentos do condomínio num lugar só, pela tela ou mandando o PDF ao bot.
- O morador recebe o documento **pedindo ao bot**, a qualquer hora, sem depender do síndico.
- O síndico decide, documento por documento, o que os moradores podem pedir.

**Não-objetivos (agora)**
- Versionamento visível: não há lista de versões nem comparação entre elas.
- Assinatura, aprovação ou votação de documentos.
- Envio de documento pelo síndico ao morador pelo nosso número, que exigiria template com anexo. Também não existe link público para o arquivo.
- Busca dentro do texto do PDF.

**Anti-objetivos (seria fracasso mesmo funcionando)**
- **Misturar com os documentos da manutenção.** Laudo, ART e AVCB pertencem a itens e manutenções e entram na conformidade. Documento do condomínio não pode aparecer lá, nem o contrário.
- **Expor documento sensível.** Uma ata com assunto delicado não pode chegar ao morador sem o síndico ter marcado que pode.
- **Deixar o arquivo acessível sem identificação.** Nenhum PDF pode ser aberto por quem só tem um link.

## 3. O que já existe (ponto de partida)

| Peça | Estado | Relação com esta spec |
|---|---|---|
| `MaintenanceAttachment` | Fotos, laudo e ART da manutenção | **Não reutilizar**: é o que precisa ficar separado |
| `ItemDocument` (V110) | Documentos do item (ex.: AVCB) e conformidade | **Não reutilizar** pelo mesmo motivo |
| `FinancialEntryAttachment` (V156) | Comprovantes do financeiro | Não se aplica |
| `S3FileStorageService` | Upload e URL assinada no S3 | Reutilizar, numa pasta própria |
| Bot: recebimento de mídia | O bot já recebe documento e imagem (`InboundKind.DOCUMENT`) e baixa da Meta até 16 MB | Reutilizar no envio pelo síndico |
| Bot: envio de mídia | **Não existe**: o `WhatsAppClient` manda texto, botões, lista e template | **Criar** o envio de documento |
| Bot: persona morador | O morador aprovado (MORADOR, ATIVO, telefone) é reconhecido por telefone (`AssistantResidentService`), atrás de `ASSISTANT_PERSONAS_ENABLED` | Base para o pedido do morador |
| Menu do bot | Lista do WhatsApp aceita no máximo 10 linhas; o menu do síndico já está perto disso | Ver 4.4 |

## 4. Proposta

### 4.1 Tipos e regras

| Tipo | Quantos | Campo extra | "Visível para moradores" vem |
|---|---|---|---|
| Regulamento interno | **1 vigente** | — | ligado |
| Convenção | **1 vigente** | — | ligado |
| Ata de assembleia | vários | data da assembleia (obrigatória) | desligado |
| Outro | vários | título (obrigatório, até 80 caracteres) | desligado |

- **Lista fechada.** Não existe tipo "Laudo", "ART" ou "AVCB".
- **Substituir** (regulamento e convenção): o arquivo novo vira o vigente e o anterior fica guardado como histórico, sem aparecer na tela nem no bot. Serve para auditoria, por exemplo para saber o que estava valendo em março. Não há tela de histórico nesta entrega.
- **Visibilidade na substituição:** *decisão do Claude*, o arquivo novo **herda** a marca "visível para moradores" do anterior. O padrão do tipo só vale para o primeiro envio. Assim, um documento que o síndico escondeu não volta a aparecer sem ele escolher.
- **Excluir:** exclusão lógica. O documento some da tela e do bot, mas o registro e o arquivo ficam.
- **Arquivo:** só PDF, até **15 MB**, abaixo do limite de 16 MB que o bot já baixa da Meta.
- **Planos:** disponível em **todos os planos**, por decisão do Douglas.

### 4.2 Tela: Empresa → "Documentos do condomínio"

Para ADMIN e SÍNDICO. Os demais papéis com login não veem a tela.

- Seções por tipo, com nome, data de envio e quem enviou. Ata mostra a data da assembleia, e as atas aparecem da mais recente para a mais antiga.
- Ações: **Enviar** (para regulamento e convenção, **Substituir** quando já existe), **Baixar**, **Excluir** e a chave **Visível para moradores**, que dá para mudar a qualquer momento.
- Botão **"Avisar moradores"**, opcional: abre o WhatsApp do próprio síndico (`wa.me`, sem número) com um texto pronto do tipo "Os documentos do condomínio estão disponíveis no nosso assistente: é só escrever *documentos* para o número {número do assistente}" (o número vem da configuração `ASSISTANT_BUSINESS_PHONE_E164`). Não leva arquivo nem link. Serve para mandar no grupo do prédio.
- Estados de carregando, erro e vazio ("Nenhum documento ainda"), e layout que funcione no celular.

### 4.3 Bot: morador pede

Quem pode pedir: **morador** aprovado e ativo. *Decisão do Claude:* a persona **conselheiro** vê o mesmo que o morador. Os outros papéis por telefone (zelador e fornecedor) não pedem.

1. O morador escreve "documentos", "regulamento", "convenção" ou "ata", ou escolhe **"Documentos do condomínio"** no menu dele. *Decisão do Claude:* a palavra é reconhecida **antes da IA** e só quando é a mensagem inteira (sem acento e sem diferença de maiúscula, aceitando plural como "atas"). Assim não gasta crédito de IA nem confunde "ata" dentro de outra frase. Qualquer outra forma de pedir passa pela IA normal do morador, sem intenção nova nesta entrega.
2. Se ele é morador em mais de um condomínio, o bot pergunta de qual, como já acontece hoje.
3. O bot considera só os documentos **visíveis para moradores**:
   - nenhum: "O síndico ainda não disponibilizou documentos por aqui";
   - um só, ou a palavra aponta um tipo com um único vigente ("regulamento"): o bot manda o PDF direto;
   - vários: o bot mostra uma lista com até 10 opções, com regulamento e convenção primeiro e depois as atas mais recentes. *Decisão do Claude:* quando há mais de 10, entram as 10 primeiras dessa ordem.
4. O envio é a mensagem de documento do WhatsApp. O arquivo vai para a Meta por uma **URL assinada do S3 com validade curta** (minutos), o nome do arquivo é legível (ex.: `Regulamento - Residencial Jardins.pdf`) e a legenda é curta.
5. **Limite:** *decisão do Claude*, até **5 documentos por telefone por dia**. Acima disso: "Você já recebeu documentos hoje. Eles estão nesta conversa, mais acima." O limite é por telefone (não por IP) e protege o S3 e o custo.

Como o morador escreveu primeiro, a janela de 24h está aberta e **não é preciso template**.

### 4.4 Bot: síndico e admin enviam

Uma entrada nova, **"Enviar documento"**, disponível para quem tem login de ADMIN ou SÍNDICO no condomínio escolhido.

1. O bot pede o PDF. *Decisão do Claude:* o documento só entra por aqui **depois** de o síndico escolher "Enviar documento". Um PDF mandado solto continua no fluxo de anexos da manutenção, como hoje, para não misturar os dois.
2. O síndico escolhe o tipo numa lista.
3. Se for ata, informa a data da assembleia; se for "Outro", o título.
4. O bot pergunta: "Os moradores podem pedir este documento?", com Sim e Não, e o padrão do tipo já sugerido.
5. Confirmação e gravação. Em regulamento e convenção, o bot avisa que **substitui** o vigente.

O fluxo segue o padrão das ações com rascunho do bot (`PendingActionHandler`): expira, permite cancelar e trata a troca de condomínio no meio.

**Menu:** como o limite é de 10 linhas, a entrada vai para onde couber sem tirar nada que já existe. *Decisão do Claude:* um submenu "Documentos" ou o atalho por texto ("enviar documento"). Cabe ao construtor ver o menu atual e escolher.

### 4.5 Separação da manutenção

- Tabela própria (ex.: `condo_documents`), sem chave para item, manutenção ou financeiro.
- Pasta própria no S3 (ex.: `condo-documents/{organizationId}/...`).
- Fora do índice de conformidade, dos relatórios de manutenção, do dossiê e de qualquer listagem de anexos de item ou manutenção.
- Endpoints próprios com o mesmo padrão de tenant (`X-Org-Id`) e checagem de papel.

### 4.6 Auditoria

Envio, substituição, exclusão e mudança de visibilidade ficam registrados no log de auditoria existente: quem, quando e por qual canal (tela ou bot). *Decisão do Claude:* o canal vai dentro do `diff_json`, sem coluna nova. *Decisão do Claude:* o pedido do morador pelo bot não vai para o log de auditoria, só para o log da aplicação e a contagem do limite.

## 5. Decisões

| # | Decisão | De quem |
|---|---|---|
| D1 | Um regulamento vigente, substituído sem cerimônia; o anterior fica guardado escondido | Douglas (a pedido da Aliria) + sugestão aceita |
| D2 | Morador recebe **só pedindo ao bot**; sem template, sem link público, sem envio pelo síndico ao morador | Douglas |
| D3 | Síndico envia o documento pelo bot e pela tela | Douglas |
| D4 | Já nasce para todos os tipos (regulamento, convenção, atas, outro) | Douglas |
| D5 | Marca "visível para moradores" por documento | Douglas |
| D6 | Separado dos documentos da manutenção | Douglas |
| D7 | Todos os planos | Douglas |
| D8 | PDF até 15 MB; padrão de visibilidade por tipo; substituição herda a visibilidade; limite de 5 por dia; conselheiro = morador; botão "Avisar moradores" | Claude (revisar) |
| D9 | Palavra-chave do morador reconhecida antes da IA, só como mensagem inteira; PDF solto do síndico continua indo para a manutenção; canal da auditoria no `diff_json` | Claude (revisar) |

## 6. Quebra sugerida em tasks

1. **API:** tabela, entidade, pasta no S3, CRUD com substituição e visibilidade, endpoints autenticados e auditoria.
2. **Web:** tela "Documentos do condomínio" e botão "Avisar moradores".
3. **API:** envio de documento no `WhatsAppClient`, com URL assinada.
4. **Bot, morador:** pedido de documentos, lista, envio e limite.
5. **Bot, síndico:** "Enviar documento" com rascunho e entrada no menu.
6. **QA manual:** tela, bot do morador e bot do síndico, além de conferir a separação da manutenção.

As tasks 1 e 3 são independentes. A 2 depende da 1, a 4 depende da 1 e da 3, e a 5 depende da 1.

## 7. Riscos

- **URL assinada e a Meta:** a Meta baixa o arquivo pela URL no momento do envio. Validade curta demais pode falhar se a Meta demorar. Começar com alguns minutos e logar as falhas. A alternativa é subir a mídia na Meta e mandar o `media_id`.
- **Persona do morador:** depende de `ASSISTANT_PERSONAS_ENABLED`, que está **ligada em produção** (confirmado por Douglas em 24/11/2026). Em ambiente com a flag desligada, só a parte do síndico funciona.
- **Menu cheio:** a entrada nova não pode empurrar uma existente para fora da lista.
- **Repo público:** esta spec não traz detalhe de segurança além do que já é público.
