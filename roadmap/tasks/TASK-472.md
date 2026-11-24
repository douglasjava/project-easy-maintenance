# TASK-472 — Patrimônio: conferência (inventário físico) e relatório

## Status
🧪 Em staging (api#253, web#186, web#187, 24/11/2026)

## Tipo
FULL_STACK

## Categoria
Patrimônio

## Prioridade
🟠 Alto

## Épico
[EPIC-046](../epics/EPIC-046.md)

## QA obrigatório
Sim.

## Depende de
TASK-468, TASK-471

---

## Contexto
Conferir fisicamente os bens lendo o QR com o celular — uso típico na troca de síndico.
Spec aprovada: [Patrimônio](../../docs/superpowers/specs/2026-11-24-patrimonio-design.md). Protótipo: https://claude.ai/artifact/WZFeeh3ET2v7j6RCBLxjkp

## Escopo
- Tabelas da conferência; no máximo uma aberta por empresa; "foto" dos ativos ao iniciar; bem cadastrado durante entra.
- Só ADMIN e SYNDIC logados (D5).
- Na ficha aberta pelo QR (`/asset-tags/{token}`) com conferência aberta: confirma ou corrige **local** (seletor de locais) e **estado**, "Encontrado aqui"; mudança de local/estado gera movimentação.
- Web `/fixed-assets/inventory-checks` e `/{id}`: progresso (x de y), faltantes por local, encerrar.
- Relatório salvo: não encontrados (atalho Dar baixa), encontrados em outro local, estado atualizado, quem conferiu e quando; PDF.

## Critérios de Aceite
- [ ] Iniciar, marcar pelo celular e encerrar
- [ ] Relatório com as três listas e PDF
- [ ] Só uma conferência aberta por empresa
- [ ] READER/visitante não conseguem marcar

## Entrega (24/11/2026)
- **api#253, web#186, web#187:** Conferência (V165): iniciar, "Encontrado aqui" pela etiqueta, progresso, encerrar, relatório e PDF.
- Suíte da API verde (2224 testes); `tsc`/`eslint`/jest limpos no web.
