# TASK-469 — Patrimônio: telas da lista, ficha, cadastro e baixa

## Status
🧪 Em staging (web#183, 24/11/2026)

## Tipo
FRONTEND

## Categoria
Patrimônio

## Prioridade
🟠 Alto

## Épico
[EPIC-046](../epics/EPIC-046.md)

## QA obrigatório
Sim.

## Depende de
TASK-468

---

## Contexto
Telas web do patrimônio, seguindo o protótipo.
Spec aprovada: [Patrimônio](../../docs/superpowers/specs/2026-11-24-patrimonio-design.md). Protótipo: https://claude.ai/artifact/WZFeeh3ET2v7j6RCBLxjkp

## Escopo
- Menu **Patrimônio**; rotas `/fixed-assets`, `/fixed-assets/new`, `/fixed-assets/{id}` (D15).
- **Lista:** contadores (ativos, valor, na garantia, baixados), busca, filtros por local e situação, colunas e selos.
- **Ficha:** dados, QR com número, aviso de garantia vigente, situação do item vinculado (API existente), histórico; ações Editar, Transferir e Dar baixa.
- **Seletor de locais** (escolher ou "+ Criar local") reutilizável — também usado na conferência (TASK-472).
- **Novo/editar:** nome e local obrigatórios, seções opcionais (Compra, Manutenção), upload de nota fiscal e foto.
- **Trazer da manutenção** (modal) e **Dar baixa** (modal com o checkbox do item e o aviso de item mantido).
- **Bloco na tela do item de manutenção:** "Patrimônio: PAT-0042 · na garantia até…" (só leitura).
- Só ADMIN e SYNDIC; estados de carregando, erro e vazio; celular.

## Critérios de Aceite
- [ ] Fluxos do protótipo funcionando contra a API
- [ ] Seletor de locais cria e reaproveita sem duplicar
- [ ] Baixa mostra o aviso quando o item é mantido
- [ ] READER não vê o menu nem a rota
- [ ] Layout no celular

## Entrega (24/11/2026)
- **web#183:** Menu Patrimônio, lista, ficha, novo/editar, transferir, baixa, anexos, seletor de locais, bloco na tela do item.
- Suíte da API verde (2224 testes); `tsc`/`eslint`/jest limpos no web.
