# TASK-464 — WhatsApp: envio de documento (PDF) pelo bot

## Status
🚀 Em produção (api#250 / web#182, 24/11/2026; staging: )

## Tipo
BACKEND

## Categoria
Documentos do condomínio

## Prioridade
🟡 Médio

## Épico
[EPIC-045](../epics/EPIC-045.md)

## QA obrigatório
Sim.

## Depende de
—

---

## Contexto
O `WhatsAppClient` hoje manda texto, botões, lista e template, mas não arquivo. O EPIC-045 precisa mandar PDF ao morador dentro da janela de 24h.
Spec aprovada: [Documentos do condomínio](../../docs/superpowers/specs/2026-11-24-documentos-do-condominio-design.md).

## Escopo
- Método de envio de mensagem tipo `document` (link + nome do arquivo + legenda) no `WhatsAppClient` e na porta de resposta do assistente.
- Link = URL assinada do S3 com validade curta (alguns minutos, configurável).
- Log de falha da Meta com o motivo; sem reenvio automático.

## Critérios de Aceite
- [ ] Mensagem de documento enviada com nome legível (ex.: `Regulamento - Residencial Jardins.pdf`) e legenda
- [ ] Validade da URL configurável
- [ ] Teste unitário do payload enviado à Meta

## Riscos
- A Meta baixa pela URL no momento do envio: validade curta demais pode falhar. Alternativa: subir a mídia na Meta e mandar `media_id`.

## Entrega (24/11/2026)
- **api#247:** `WhatsAppClient.sendDocument` (document por link) e `AssistantReplyPort.sendDocument` (boolean, respeita dry-run). Validade do link configurável na TASK-465 (`assistant.documents.link-ttl-minutes`).
- Suíte da API verde (2198 testes) / lint e tsc limpos no web.
