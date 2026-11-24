# TASK-465 — Bot do morador: pedir documentos do condomínio

## Status
🚀 Em produção (api#250 / web#182, 24/11/2026; staging: )

## Tipo
BACKEND

## Categoria
Documentos do condomínio

## Prioridade
🟠 Alto

## Épico
[EPIC-045](../epics/EPIC-045.md)

## QA obrigatório
Sim.

## Depende de
TASK-462, TASK-464

---

## Contexto
O morador recebe o documento **pedindo ao bot** (janela de 24h aberta, sem template). `ASSISTANT_PERSONAS_ENABLED` está ligada em produção.
Spec aprovada: [Documentos do condomínio](../../docs/superpowers/specs/2026-11-24-documentos-do-condominio-design.md).

## Escopo
- Quem pede: morador aprovado e ativo; conselheiro vê o mesmo que o morador. Zelador e fornecedor não.
- Gatilhos: "documentos", "regulamento", "convenção", "ata" (e plurais), reconhecidos **antes da IA** e só quando são a mensagem inteira (sem acento, sem diferença de maiúscula); e a entrada "Documentos do condomínio" no menu do morador.
- Morador em mais de um condomínio: pergunta de qual (padrão atual).
- Só documentos visíveis para moradores e não excluídos:
  - nenhum → "O síndico ainda não disponibilizou documentos por aqui";
  - um só, ou palavra de tipo com um vigente → envia direto;
  - vários → lista (até 10): regulamento, convenção e depois atas mais recentes.
- Limite: 5 documentos por telefone por dia; acima: "Você já recebeu documentos hoje. Eles estão nesta conversa, mais acima."

## Critérios de Aceite
- [ ] "regulamento" devolve o PDF vigente na hora
- [ ] "documentos" com vários disponíveis mostra a lista e envia o escolhido
- [ ] Documento não visível nunca é enviado nem listado
- [ ] "ata" no meio de uma frase não dispara o fluxo
- [ ] Sexto pedido no dia recebe a mensagem de limite
- [ ] Morador de dois condomínios escolhe o condomínio
- [ ] Testes unitários dos casos acima

## Entrega (24/11/2026)
- **api#248:** `AssistantCondoDocumentService`: palavras antes da IA (mensagem inteira), botão no menu do morador e linha no do conselheiro (`PEDIR_DOCUMENTOS`), lista até 10, limite diário por telefone (V163 `condo_document_deliveries`, `assistant.documents.daily-limit`).
- Suíte da API verde (2198 testes) / lint e tsc limpos no web.
