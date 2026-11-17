# TASK-455 — Nome do condomínio no template de protocolo do morador (`chamado_morador_protocolo_v2`)

## Status
⏸️ **Standby** (decisão do Douglas, 17/11/2026) — registrada para quando o tema voltar; não implementar por ora.

## Tipo
FULL_STACK (template Meta + backend)

## Categoria
WhatsApp / Chamados do morador

## Prioridade
🔵 Baixo

## Épico
—

## QA obrigatório
Sim.

---

## Contexto
Um condomínio piloto perguntou (12/11/2026) se o número do bot podia aparecer com o nome do condomínio. O nome exibido é do número (um só para todos os condomínios), então a direção escolhida foi garantir o nome do condomínio **no corpo** de toda mensagem. O número dedicado por condomínio ficou em standby (custo operacional e onboarding mais lento).

A auditoria dos templates (16/11/2026) mostrou que `chamado_morador_protocolo_v1` — a primeira mensagem que o morador recebe, na abertura e na conclusão do chamado — não cita o condomínio. A variável com o nome estava prevista e foi cortada na [TASK-372](TASK-372.md).

Texto atual (v1):
```
Olá, {{1}}! Seu chamado nº {{2}} foi {{3}}.

Você pode acompanhar pelo link que usou para abrir o chamado.
```

## Escopo
1. **Douglas submete na Meta** o template `chamado_morador_protocolo_v2` (categoria Utility, pt_BR, rodapé `Easy Maintenance`, sem botão). Sugestão de corpo:
   ```
   Olá, {{1}}! Seu chamado nº {{2}} no *{{3}}* foi {{4}}.

   Você pode acompanhar pelo link que usou para abrir o chamado.
   ```
   Exemplo: `{{1}}`=`Maria Souza`, `{{2}}`=`12`, `{{3}}`=`Residencial Jardins`, `{{4}}`=`aberto`.
2. **Backend** (`ResidentTicketWhatsAppNotificationService.notifyCreated/notifyResolved`): enviar 4 parâmetros (nome, protocolo, nome da organização, status) e trocar o default de `notification.whatsapp.resident-ticket-protocol-template-name` para `chamado_morador_protocolo_v2`.
3. Testes unitários atualizados para a nova ordem de parâmetros.

## Critérios de Aceite
- [ ] Template v2 aprovado pela Meta **antes** do deploy do código
- [ ] Morador recebe "Seu chamado nº X no *Residencial Y* foi aberto/concluído"
- [ ] Suíte da API verde

## Dependências
Aprovação do template pela Meta (Douglas).

## Riscos
- Deploy do código antes da aprovação quebra o envio (parâmetros a mais para o v1). Coordenar: aprovar → deployar → só então desativar o v1.
