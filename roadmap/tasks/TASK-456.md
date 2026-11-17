# TASK-456 — Nome do condomínio no template de aprovação de morador (`aprovacao_identidade_morador_v2`)

## Status
⏸️ **Standby** (decisão do Douglas, 17/11/2026) — registrada para quando o tema voltar; não implementar por ora.

## Tipo
FULL_STACK (template Meta + backend)

## Categoria
WhatsApp / Aprovação de moradores

## Prioridade
🔵 Baixo

## Épico
[EPIC-040](../epics/EPIC-040.md)

## QA obrigatório
Sim.

---

## Contexto
Mesma origem da [TASK-455](TASK-455.md) (nome do condomínio no corpo das mensagens). `aprovacao_identidade_morador_v1` vai ao síndico/admin com os botões Aprovar/Reprovar, mas não diz de qual condomínio é a solicitação — quem administra vários condomínios não sabe qual está aprovando. Na [TASK-392](TASK-392.md) o nome foi retirado porque o corpo aprovado não tinha esse campo.

## Escopo
1. **Douglas submete na Meta** `aprovacao_identidade_morador_v2` (mesma categoria e os mesmos 2 botões Quick Reply "Aprovar"/"Reprovar"). Sugestão de corpo:
   ```
   Olá, {{1}}! Uma nova solicitação de acesso de morador do *{{2}}* está pendente de aprovação.

   Nome: {{3}}
   Telefone: {{4}}
   Apto/Bloco informado: {{5}}
   Resumo: {{6}}

   Toque em um dos botões abaixo para decidir.
   ```
2. **Backend** (`ResidentIdentityNotificationService.dispatchWhatsApp`): incluir o nome da organização como `{{2}}` e trocar o default de `notification.whatsapp.resident-identity-pending-template-name`.
3. Conferir que a correlação wamid → pendência (TASK-395) e o clique nos botões seguem funcionando com o template novo.

## Critérios de Aceite
- [ ] Template v2 aprovado pela Meta **antes** do deploy do código
- [ ] Síndico vê o nome do condomínio na solicitação e Aprovar/Reprovar continuam funcionando
- [ ] Suíte da API verde

## Dependências
Aprovação do template pela Meta (Douglas).

## Riscos
- Mesmo da TASK-455: o código novo só pode ir para produção depois do template aprovado.
