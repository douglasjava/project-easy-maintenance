# TASK-468 — Patrimônio: modelo, locais, movimentações e API

## Status
🧪 Em staging (api#251, 24/11/2026)

## Tipo
BACKEND

## Categoria
Patrimônio

## Prioridade
🟠 Alto

## Épico
[EPIC-046](../epics/EPIC-046.md)

## QA obrigatório
Sim.

## Depende de
—

---

## Contexto
Base do EPIC-046: módulo novo `fixed_assets`, separado dos itens de manutenção (o pacote `assets` não muda).
Spec aprovada: [Patrimônio](../../docs/superpowers/specs/2026-11-24-patrimonio-design.md). Protótipo: https://claude.ai/artifact/WZFeeh3ET2v7j6RCBLxjkp

## Escopo
- Migrations: `fixed_assets`, `fixed_asset_locations`, `fixed_asset_movements` (e as tabelas da conferência podem vir na TASK-472).
- **Bem** (spec §4.1): nome e local obrigatórios; categoria, estado (padrão Bom), responsável (texto), data e valor (centavos), fornecedor, garantia, item vinculado (opcional, um bem por item); número sequencial por empresa (`PAT-0042`, não reaproveitado); token aleatório do QR; situação ATIVO/BAIXADO.
- **Locais** (§4.2): lista por empresa; escolher ou criar; padronização no servidor (espaços, maiúscula inicial, 60 caracteres, sem controle); sem duplicar (chave única sem acento e sem maiúscula); lista inicial com os `location_label` dos itens e as sugestões do `companyType` no primeiro cadastro.
- **Movimentações:** cadastro, transferência (local/responsável), estado, edição de compra, baixa.
- **Baixa** (D12): motivo, data, observação; se pedido, tenta excluir o item vinculado com a regra existente; item com histórico (409) é mantido e a resposta diz isso; a baixa sempre conclui.
- **Trazer da manutenção:** cria bens a partir dos itens sem bem vinculado (nome, local, Equipamentos, Bom).
- **Consulta por `itemId`** (para o bloco na tela do item).
- **Anexos:** nota fiscal (PDF/imagem) e foto (imagem), URL pré-assinada → confirmação, pasta própria no S3; contam na cota mensal e no tamanho máximo do plano.
- **API** em `/fixed-assets...` e `/fixed-asset-locations` (D15), tenant `X-Org-Id`, só ADMIN e SYNDIC (READER 403), auditoria; todos os planos, sem limite de bens (D13).

## Critérios de Aceite
- [ ] CRUD do bem com só nome e local obrigatórios
- [ ] Número `PAT-` sequencial por empresa e token aleatório
- [ ] Local "salao de festas" reaproveita "Salão de festas"; criação padronizada
- [ ] Transferência, estado e baixa geram movimentação
- [ ] Baixa com item sem histórico exclui o item; com histórico mantém e avisa
- [ ] Trazer da manutenção cria bens vinculados sem duplicar
- [ ] Anexos respeitam tipo, tamanho e cota do plano
- [ ] READER 403; outra empresa 404
- [ ] Nenhuma mudança no módulo de itens; suíte verde

## Riscos
- Corrida no número sequencial: travar a organização (como o protocolo do chamado) ao gerar.

## Entrega (24/11/2026)
- **api#251:** Módulo `fixed_assets` (V164): bens, locais padronizados sem duplicar, histórico, baixa (D12), trazer da manutenção, anexos com cota do plano.
- Suíte da API verde (2224 testes); `tsc`/`eslint`/jest limpos no web.
