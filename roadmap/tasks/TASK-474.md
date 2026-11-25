# TASK-474 — BUG: fluxo público de chamados (/chamados) — link inválido, morador cadastrado não reconhecido e CPF com pontuação

## Status
🧪 Em staging (25/11/2026): api#256 e web#189 mergeadas na staging. PRs para a main: api#257 e web#190, **API primeiro**. Falta validar em produção.

## Tipo
BUGFIX — FULL_STACK

## Categoria
Chamados de moradores (EPIC-027 / EPIC-040)

## Prioridade
🔴 Crítico — o piloto reportou que o morador que ela cadastrou não consegue usar a tela de chamados.

## Épico
EPIC-027 (chamados) · EPIC-040 (aprovação do morador)

## QA obrigatório
Sim.

---

## Contexto
25/11/2026: o Douglas abriu `/chamados/novo`, informou o CPF e recebeu `404 — Organização não encontrada` na consulta
`GET /public/resident-tickets?organizationCode=novo`. A piloto relatou que o morador cadastrado por ela também não
consegue seguir. Roteiro ponta a ponta executado no ambiente local (mesmo código da `main`): 21 de 29 verificações
passaram, e as falhas se resumem a três bugs.

## Bugs encontrados

### B1 — Link com código inválido não é identificado (UX)
- `/chamados/{código}` só usa o código depois do CPF. Com código inexistente (ex.: `novo`), a tela pede o CPF e
  depois mostra "Não foi possível carregar seus chamados agora. Tente novamente em instantes." — erro que nunca passa.
- O botão "Abrir novo chamado" continua disponível e também falharia.
- O mesmo vale para `/moradores/{código}`.
- **Correção:** endpoint público que confirma o condomínio (`GET /public/resident-tickets/organization`, só código e
  nome) consultado antes do CPF; código inexistente mostra "Link inválido" com orientação (usar o QR Code do prédio
  ou pedir o link ao síndico). A tela passa a mostrar o nome do condomínio.

### B2 — Morador cadastrado pelo síndico em Pessoas não é reconhecido
- O cadastro em **Pessoas** aceita o telefone em qualquer formato (ex.: `31977771234`); a tela de chamados envia
  `(31) 97777-1234`. O reconhecimento compara o texto exato, então o morador cadastrado cai no fluxo de "primeira vez
  por esse número": o chamado fica retido aguardando aprovação e `/moradores` cria nova pendência de cadastro.
- **Correção:** reconhecimento por telefone normalizado (com/sem máscara, com/sem +55, com/sem o 9º dígito), mesmo
  critério já usado pelo assistente do WhatsApp. Vale para morador reconhecido e para pendência já aberta.

### B3 — CPF com pontuação fica separado do CPF só com dígitos
- A API grava o CPF como recebe. Chamado enviado como `390.533.447-05` não aparece na consulta por `39053344705`
  (a tela sempre consulta só com dígitos).
- **Correção:** CPF normalizado para dígitos ao gravar e ao consultar; migration normaliza os registros existentes.

## Fora do escopo
- Aviso de hidratação do Next em modo dev visto só no navegador com extensão.

## Regressão
- Roteiro de API e de tela em `easy-maintenance-e2e` (`tests/resident-tickets/`), para rodar sempre que o fluxo
  público de chamados mudar.
- Testes unitários na API para os três casos.

## Critérios de Aceite
- [x] `/chamados/{código inválido}` mostra "Link inválido" sem pedir CPF; `/moradores/{código inválido}` idem
- [x] Código válido mostra o nome do condomínio
- [x] Morador cadastrado em Pessoas com telefone sem máscara abre chamado direto (sem pendência)
- [x] Morador já cadastrado em `/moradores` recebe "já cadastrado", sem nova pendência
- [x] Chamado com CPF pontuado aparece na consulta só com dígitos; dados antigos normalizados (V166)
- [x] Roteiro de regressão passando no ambiente local
- [x] Validado em produção (link do QR, morador da piloto)

## Execução (25/11/2026)
- Roteiro local antes da correção: 21/29. Depois: 30/30 (link, morador de Pessoas, CPF, pendência → aprovação, foto,
  validações, painel do síndico, isolamento entre condomínios, cadastro /moradores).
- API: suíte completa 2229 testes, 0 falhas. Web: tsc, eslint, build ok. As 3 falhas de `middleware.test.ts` já
  existiam e não têm relação com esta task.
- Regressão Playwright: 9/9.

## Como rodar a regressão
Em `easy-maintenance-e2e`, com API e web rodando:
```
npx playwright test tests/resident-tickets tests/frontend/resident-tickets-public.spec.ts
```
- Usuário ADMIN/SÍNDICO: padrão TENANT_A, ou `E2E_RESIDENT_ADMIN_EMAIL` / `E2E_RESIDENT_ADMIN_PASSWORD`.
- A API precisa subir com limites públicos altos (`--rate-limit.limits.resident-ticket-create.capacity=500`, idem
  `resident-registration-create` e `resident-ticket-query`), senão o roteiro recebe 429.

## Observação para o piloto
O endereço `/chamados/novo` não existe: cada condomínio tem o próprio link `/chamados/{código}`, o mesmo do QR Code
e do botão "Enviar link" na tela do condomínio. Depois desta correção, um link errado mostra "Link inválido".
