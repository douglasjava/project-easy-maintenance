# TASK-471 — Patrimônio: página do QR e "Avisar um problema" pelo chamado

## Status
🧪 Em staging (api#252, web#185, 24/11/2026)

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
TASK-468

---

## Contexto
O QR abre a ficha para quem administra e uma página mínima para os demais, que leva ao chamado de hoje.
Spec aprovada: [Patrimônio](../../docs/superpowers/specs/2026-11-24-patrimonio-design.md). Protótipo: https://claude.ai/artifact/WZFeeh3ET2v7j6RCBLxjkp

## Escopo
- Rota web `/asset-tags/{token}` (D15):
  - ADMIN/SYNDIC logado na empresa do bem → ficha (com o bloco da conferência quando houver — TASK-472);
  - logado com acesso a outra empresa dele → troca a empresa ativa e abre a ficha;
  - demais → página pública mínima (empresa, número, nome, local); baixado: "Este item não está mais em uso"; token inexistente: "Etiqueta não encontrada".
- API `GET /public/asset-tags/{token}` com só os campos públicos, liberada no `TenantFilter`/`SecurityConfig`, `@RateLimit` por IP.
- Botão **"Avisar um problema com este item"** só para `companyType = CONDOMINIUM` (D14).
- **Encaixe no chamado** (spec §4.8, D16): `/chamados/{código}?asset={token}` → a tela do CPF repassa o `?asset=` (ou pula se já há CPF na sessão) → `meus-chamados?asset={token}` abre o formulário já aberto com a descrição montada pelos campos públicos e categoria Manutenção. Token inválido: formulário normal. A API do chamado não muda.

## Critérios de Aceite
- [ ] Logado vê a ficha; não logado vê só nome, número, local e empresa
- [ ] Página pública nunca mostra valor, nota, garantia, responsável, estado ou foto
- [ ] Botão de chamado só em condomínio; leva ao formulário já aberto e preenchido, passando pelo CPF
- [ ] Texto do chamado não vem da URL; token inválido não quebra o chamado
- [ ] Limite de acessos na API pública

## Riscos
- QR público: por isso a página mostra o mínimo e o token é aleatório.

## Entrega (24/11/2026)
- **api#252, web#185:** `/public/asset-tags/{token}` (rate limit) e página `/asset-tags/{token}`; chamado já preenchido via `?asset=` (§4.8).
- Suíte da API verde (2224 testes); `tsc`/`eslint`/jest limpos no web.
