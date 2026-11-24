# EPIC-045 — Documentos do condomínio (regulamento, convenção, atas e outros)

## Status
🧪 Em staging — criado e implementado em 24/11/2026 (api#246–249, web#181); QA local feita e testado pelo Douglas; PRs para main abertas (api#250, web#182). Falta validar o bot com WhatsApp real em produção.

## Objetivo
O síndico guarda os documentos de governança do condomínio num lugar só (tela ou bot) e o morador recebe pedindo ao bot, só o que o síndico marcou como visível.

## Descrição
Pedido da Aliria (síndica piloto) em 24/11/2026. Spec aprovada por Douglas: [Documentos do condomínio](../../docs/superpowers/specs/2026-11-24-documentos-do-condominio-design.md).

## Tasks
| ID | Título | Tipo | Prioridade | Depende de |
|---|---|---|---|---|
| [TASK-462](../tasks/TASK-462.md) | Modelo, armazenamento e API | BACKEND | 🟠 | — |
| [TASK-463](../tasks/TASK-463.md) | Tela "Documentos do condomínio" | FRONTEND | 🟠 | 462 |
| [TASK-464](../tasks/TASK-464.md) | WhatsApp: envio de documento (PDF) | BACKEND | 🟡 | — |
| [TASK-465](../tasks/TASK-465.md) | Bot do morador: pedir documentos | BACKEND | 🟠 | 462, 464 |
| [TASK-466](../tasks/TASK-466.md) | Bot do síndico: "Enviar documento" | BACKEND | 🟡 | 462 |
| [TASK-467](../tasks/TASK-467.md) | QA do EPIC-045 | QA | 🟠 | todas |

## Critério de Conclusão do Épico
- Morador recebe o regulamento pelo bot sem o síndico intervir.
- Nenhum documento escondido chega ao morador.
- Nada dos documentos do condomínio aparece junto da manutenção ou da conformidade.

## Fora de Escopo
- Versionamento visível, assinatura ou votação.
- Envio do síndico ao morador pelo nosso número (template com anexo) e link público do arquivo.
- Busca no texto do PDF.

## Riscos
- URL assinada x download da Meta (TASK-464).
- Menu do síndico no limite de 10 linhas (TASK-466).
