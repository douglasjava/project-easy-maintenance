# TASK-457 — Desativar o template de código de opt-in do morador (`chamado_morador_confirmacao_codigo_v1`)

## Status
⏸️ **Standby** (decisão do Douglas, 17/11/2026) — registrada; não executar por ora.

## Tipo
INFRA / CONFIG (+ limpeza de backend)

## Categoria
WhatsApp / Chamados do morador

## Prioridade
🔵 Baixo

## Épico
—

## QA obrigatório
Sim (regressão do formulário do morador).

---

## Contexto
Desde o opt-in direto pelo check do formulário (api#239, 12/11/2026, substitui a [TASK-371](TASK-371.md)), o código de confirmação não é mais enviado. O template `chamado_morador_confirmacao_codigo_v1` (Authentication, [TASK-372](TASK-372.md)) ficou sem uso e também não cita o condomínio.

## Escopo
- Confirmar em produção que não há envios do template desde o deploy do api#240.
- Remover o código morto (`requestCode`/`sendOptInCode`/endpoints de confirmar e reenviar código) e a propriedade `notification.whatsapp.resident-ticket-optin-code-template-name`, se nenhum consumidor restar.
- Douglas exclui o template no WhatsApp Manager.

## Critérios de Aceite
- [ ] Nenhuma referência ao template no código
- [ ] Formulário do morador com e sem o check funcionando (QA-MAN-031 C)

## Dependências
—

## Riscos
- Chamados antigos em `PENDENTE_CONFIRMACAO` deixam de ter como confirmar por código — avaliar se migram para `CONFIRMADO` ou ficam como estão.
