# TASK-466 — Bot do síndico: "Enviar documento"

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
TASK-462

---

## Contexto
O síndico e o admin guardam documentos mandando o PDF ao bot.
Spec aprovada: [Documentos do condomínio](../../docs/superpowers/specs/2026-11-24-documentos-do-condominio-design.md).

## Escopo
- Entrada "Enviar documento" para ADMIN/SÍNDICO do condomínio escolhido, onde couber no menu (limite de 10 linhas): submenu "Documentos" ou atalho por texto, sem tirar entradas existentes.
- Fluxo com rascunho (`PendingActionHandler`): pede o PDF → tipo (lista) → data da assembleia (ata) ou título (outro) → "Os moradores podem pedir este documento?" (Sim/Não, com o padrão sugerido; na substituição, sugere a visibilidade atual) → confirma e grava (avisando que substitui o vigente).
- O PDF só vira documento do condomínio **depois** de escolher "Enviar documento"; PDF solto continua no fluxo de anexos da manutenção.
- Expira, permite cancelar e trata troca de condomínio no meio; recusa não-PDF e acima de 15 MB.

## Critérios de Aceite
- [ ] Síndico envia regulamento, ata e outro pelo bot e eles aparecem na tela
- [ ] Substituição pelo bot mantém a visibilidade anterior como sugestão
- [ ] PDF solto continua indo para o fluxo de manutenção
- [ ] Nenhuma entrada existente do menu some
- [ ] Testes unitários do fluxo

## Entrega (24/11/2026)
- **api#249:** `AssistantCondoDocumentUploadService` (rascunho): "enviar documento"/"atualizar o regulamento"... → PDF → tipo → data/título → visibilidade (sugere a atual na substituição) → Salvar. Capacidade `ENVIAR_DOCUMENTO`; entrada por texto (menu do síndico já tem 10 linhas).
- Suíte da API verde (2198 testes) / lint e tsc limpos no web.
