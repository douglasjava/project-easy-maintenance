# TASK-458 — Cadastro do morador por link (`/moradores/{código}`), sem abrir chamado

## Status
🔵 Em `staging` (api#243, web#176, 18/11/2026) — promoção junto com api#242 e web#175, aguardando validação do Douglas

## Tipo
FULL_STACK

## Categoria
Moradores / Pessoas

## Prioridade
🟠 Alto (piloto)

## Épico
[EPIC-040](../epics/EPIC-040.md)

## QA obrigatório
Sim.

---

## Contexto
Hoje o morador só entra no sistema pelo formulário de chamado (QR Code). No piloto, há moradores que não têm chamado para abrir mas querem receber os avisos e falar com o assistente — e o síndico não deve ter que cadastrar todos à mão. Com um link só de cadastro, o próprio morador informa e consente com os dados (melhor para a LGPD) e o síndico só aprova.

## Escopo
**API**
- Pendência de identidade ganha tipo: `CHAMADO` (padrão, inclui as antigas) ou `CADASTRO` — migration V161.
- `POST /public/resident-registrations` (público, mesmo rate limit e validações do chamado: CPF, celular, apto/bloco até 40 caracteres, check de WhatsApp).
- Celular já cadastrado como morador ativo no condomínio → responde "já cadastrado", sem pendência.
- Aprovação de pendência `CADASTRO`: cria a pessoa (unidade + opt-in do check) e **não** abre chamado; reprovação igual à de hoje.
- Resumo no WhatsApp do síndico (template `aprovacao_identidade_morador_v1`, `{{5}}`): "Cadastro de morador (sem chamado)".

**Web**
- Página pública `/moradores/{código}` com os campos do formulário do chamado, sem a descrição do problema.
- Aba Pendentes mostra o tipo (Cadastro / Chamado).
- Card do QR Code na tela da empresa: links de **cadastro de morador** e **abrir chamado**, cada um com "Copiar" e "Abrir no WhatsApp" (`wa.me`, número digitado pelo síndico, sem template).

## Critérios de Aceite
- [ ] Morador novo se cadastra pelo link e aparece em Pendentes como "Cadastro"
- [ ] Aprovar cria a pessoa com unidade e opt-in, sem chamado; reprovar descarta
- [ ] Aprovar/Reprovar pelo WhatsApp funciona para o tipo Cadastro
- [ ] Celular já cadastrado recebe "já cadastrado"
- [ ] Fluxo de chamado (reconhecido e com pendência) sem regressão
- [ ] Síndico envia os dois links pelo `wa.me` a partir do card do QR Code

## Fora do escopo
- Avisar o morador da aprovação pelo WhatsApp (exigiria template novo — ver TASK-455/456).
- Cadastro de morador pelo bot.

## Riscos
- Pendência única por telefone: cadastro pendente segura também um chamado do mesmo número até a aprovação (comportamento atual mantido).

## Entrega (18/11/2026)
- **API (api#243):** V161 (`kind`), `POST /public/resident-registrations`, aprovação sem chamado para `CADASTRO`, resumo do WhatsApp do síndico. Suíte com 2154 testes e 0 falhas.
- **Web (web#176):** página `/moradores/{código}`, bloco "Enviar link para um morador" no card do QR Code e etiqueta em Pendentes.
- **Validação local (MySQL):** cadastro → Pendentes → aprovar cria MORADOR com opt-in e 0 chamados; "já cadastrado"; 422/404/429; cadastro→chamado e chamado→cadastro; tela no navegador e links `wa.me` conferidos.
- **QA manual:** [TASK-QA-MAN-031](../QA/tasks/TASK-QA-MAN-031.md) C6–C10.
