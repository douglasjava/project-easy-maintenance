# TASK-461 — Avisar o morador pelo WhatsApp quando o síndico aprovar o cadastro (com e sem chamado)

## Status
🧪 Em staging (api#244, 24/11/2026) — PR para main aberta (api#245), Douglas mergeia após a Meta aprovar o template; depois validar o envio real em PRD

## Tipo
BACKEND

## Categoria
WhatsApp / Moradores

## Prioridade
🟠 Alto (piloto)

## Épico
[EPIC-040](../epics/EPIC-040.md)

## QA obrigatório
Sim.

---

## Contexto
Hoje (`ResidentIdentityApprovalService.approve`) a aprovação cria a pessoa e, se a pendência é de chamado, abre o chamado — e o morador com o check marcado recebe só o protocolo. No cadastro pelo link `/moradores` ele não recebe nada. Ver [TASK-460](TASK-460.md).

## Escopo
1. **Envio na aprovação** (pendência `CADASTRO` e `CHAMADO`), só quando `whatsappOptInRequested` = true:
   - template `cadastro_morador_aprovado_v1`, corpo `{{1}}` = nome do morador, `{{2}}` = nome do condomínio;
   - botão de URL dinâmica = código da organização (link `/chamados/{código}`), usando o `buttonUrlParam` que o `WhatsAppClient` já suporta.
2. **Ordem no fluxo com chamado:** primeiro o aviso de cadastro aprovado, depois o protocolo do chamado (o que já existe). O morador recebe as duas mensagens.
3. **Configuração com desligamento:** `notification.whatsapp.resident-approved-template-name` (padrão `cadastro_morador_aprovado_v1`); vazio = não envia, para desligar sem deploy.
4. **Falha de envio não desfaz a aprovação:** envio best-effort com log de erro (mesmo padrão do protocolo do morador, enviado dentro do fluxo de aprovação).
5. Sem envio na reprovação e sem envio para quem não marcou o check.

## Critérios de Aceite
- [ ] Cadastro sem chamado + check → morador recebe "cadastro aprovado" com o botão "Abrir um chamado" levando ao `/chamados/{código}` certo
- [ ] Com chamado + check → recebe "cadastro aprovado" e em seguida o protocolo
- [ ] Sem check → nenhuma mensagem (nos dois tipos)
- [ ] Reprovar → nenhuma mensagem
- [ ] Propriedade vazia → nada é enviado e a aprovação segue normal
- [ ] Erro da Meta no envio → aprovação mantida, erro logado
- [ ] Aprovar pela tela e pelo botão do WhatsApp do síndico tem o mesmo resultado
- [ ] Testes unitários dos casos acima; suíte da API verde

## Dependências
- [TASK-460](TASK-460.md) — template aprovado pela Meta.

## Riscos
- No fluxo com chamado são duas mensagens seguidas; aceitável no piloto. Se incomodar, avaliar juntar (exigiria mexer no protocolo — [TASK-455](TASK-455.md)).
- Telefone do morador em formato inválido para E.164: tratar igual ao envio do protocolo (log e segue).

## Entrega (24/11/2026)
- **API (api#244):** `ResidentTicketWhatsAppNotificationService.notifyRegistrationApproved` (nome + condomínio, botão = código do condomínio) chamado em `ResidentIdentityApprovalService.approve` para quem marcou o check, antes de abrir o chamado retido. Propriedade `notification.whatsapp.resident-approved-template-name` (env `WHATSAPP_RESIDENT_APPROVED_TEMPLATE`, padrão `cadastro_morador_aprovado_v1`; vazio desliga).
- **Testes:** 6 novos no serviço de notificação + aprovação com/sem chamado, sem check e reprovação; suíte com 2160 testes e 0 falhas.
- **Falta:** validar o envio real em PRD (cadastro sem chamado e com chamado, com check).
