# EPIC-046 — Patrimônio (bens com etiqueta QR e conferência)

## Status
🟢 Em produção (api#251–255, web#183–188, 24/11/2026). QA local feita e testado pelo Douglas; etiqueta e celular validados em Android real via TASK-475 (25/11/2026). Falta validar no iPhone (Safari).

## Objetivo
A empresa sabe o que tem, onde está e em que estado: cadastro rápido de bens (incluindo ferramentas), etiqueta com QR, conferência física pelo celular e baixa com motivo. Serve para todos os segmentos.

## Descrição
Inspirado na concorrência (Easy Alert). Spec aprovada por Douglas em 24/11/2026: [Patrimônio](../../docs/superpowers/specs/2026-11-24-patrimonio-design.md). Protótipo: https://claude.ai/artifact/WZFeeh3ET2v7j6RCBLxjkp

## Tasks
| ID | Título | Tipo | Prioridade | Depende de |
|---|---|---|---|---|
| [TASK-468](../tasks/TASK-468.md) | Modelo, locais, movimentações e API | BACKEND | 🟠 | — |
| [TASK-469](../tasks/TASK-469.md) | Telas da lista, ficha, cadastro e baixa | FRONTEND | 🟠 | 468 |
| [TASK-470](../tasks/TASK-470.md) | Etiquetas com QR Code (PDF) | FULL_STACK | 🟡 | 468 |
| [TASK-471](../tasks/TASK-471.md) | Página do QR e "Avisar um problema" pelo chamado | FULL_STACK | 🟠 | 468 |
| [TASK-472](../tasks/TASK-472.md) | Conferência e relatório | FULL_STACK | 🟠 | 468, 471 |
| [TASK-473](../tasks/TASK-473.md) | QA do EPIC-046 | QA | 🟠 | todas |
| [TASK-475](../tasks/TASK-475.md) | Etiqueta reconhece o gestor logado + leitor de QR na Conferência | FRONTEND | 🟠 | 471, 472 |

## Critério de Conclusão do Épico
- Síndico cadastra, etiqueta e confere os bens pelo celular e sai com o relatório.
- Módulo de itens de manutenção, vencimentos e conformidade sem mudança.
- Página pública do QR nunca expõe valor, nota, garantia, responsável, estado ou foto.

## Fora de Escopo
- Estoque de material (spec futura), empréstimo de ferramentas, depreciação, conferência sem login, gestão de locais, vínculo estruturado chamado↔bem.

## Riscos
- Medida da etiqueta (TASK-470); item com histórico segue gerando vencimento após a baixa (aviso — D12).
