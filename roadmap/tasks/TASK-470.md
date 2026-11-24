# TASK-470 — Patrimônio: etiquetas com QR Code (PDF)

## Status
🧪 Em staging (api#254, web#184, 24/11/2026)

## Tipo
FULL_STACK

## Categoria
Patrimônio

## Prioridade
🟡 Médio

## Épico
[EPIC-046](../epics/EPIC-046.md)

## QA obrigatório
Sim.

## Depende de
TASK-468

---

## Contexto
Etiquetas adesivas com QR para colar nos bens.
Spec aprovada: [Patrimônio](../../docs/superpowers/specs/2026-11-24-patrimonio-design.md). Protótipo: https://claude.ai/artifact/WZFeeh3ET2v7j6RCBLxjkp

## Escopo
- Tela `/fixed-assets/labels` e PDF A4 (grade inicial 3 × 8, ~63,5 × 33,9 mm, configurável no código).
- Cada etiqueta: QR para `/asset-tags/{token}`, número, nome (cortado) e nome da empresa.
- Escolha: todos os ativos, só os ainda não impressos (guarda a data da última impressão), por local; e uma etiqueta pela ficha.
- Reaproveitar a geração de QR/PDF do chamado (`ResidentTicketQrPdfDocument`).

## Critérios de Aceite
- [ ] PDF gerado com as três escolhas e a etiqueta individual
- [ ] QR lido por câmera de celular abre `/asset-tags/{token}`
- [ ] Medidas conferidas com uma folha de etiqueta real

## Riscos
- Medida da folha diferente da etiqueta comprada.

## Entrega (24/11/2026)
- **api#254, web#184:** Tela `/fixed-assets/labels` e PDF A4 3 × 8 (configurável); marca etiquetas impressas.
- Suíte da API verde (2224 testes); `tsc`/`eslint`/jest limpos no web.
