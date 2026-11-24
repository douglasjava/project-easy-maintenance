# TASK-460 — Template "cadastro aprovado" do morador (`cadastro_morador_aprovado_v1`) na Meta

## Status
⏳ Criado na Meta pelo Douglas (24/11/2026) — aguardando aprovação

## Tipo
INFRA / CONFIG (template WhatsApp)

## Categoria
WhatsApp / Moradores

## Prioridade
🟠 Alto (piloto)

## Épico
[EPIC-040](../epics/EPIC-040.md)

## QA obrigatório
Sim (junto com a [TASK-461](TASK-461.md)).

---

## Contexto
Quando o síndico aprova o cadastro, o morador não fica sabendo (24/11/2026):
- **sem chamado** (link `/moradores`, [TASK-458](TASK-458.md)): não recebe nada;
- **com chamado**: recebe só o protocolo do chamado (`chamado_morador_protocolo_v1`), que não fala do cadastro.

O morador ainda não falou com o nosso número, então fora da janela de 24h só dá para mandar template aprovado. O aviso também é o lugar para entregar o link de **abrir chamado** do condomínio, que é o que o morador tem disponível.

## Estrutura para montar na Meta

| Campo | Valor |
|---|---|
| Nome | `cadastro_morador_aprovado_v1` |
| Categoria | **Utility** |
| Idioma | Português (BR) — `pt_BR` |
| Cabeçalho | Texto, sem variável: `Cadastro aprovado ✅` |
| Rodapé | `Easy Maintenance` |
| Botão | **Acessar site** (Visit website) → URL **dinâmica** |

**Corpo:**
```
Olá, {{1}}! O síndico aprovou seu cadastro no *{{2}}*.

A partir de agora você recebe por aqui os avisos do condomínio e as atualizações dos seus chamados.

Precisa de algo no prédio? Abra um chamado pelo botão abaixo.
```

**Botão:**
- Texto do botão: `Abrir um chamado`
- Tipo de URL: Dinâmica
- URL: `https://www.easymaintenance.com.br/chamados/{{1}}`

**Exemplos pedidos pela Meta:**
- Corpo `{{1}}` = `Maria Souza`
- Corpo `{{2}}` = `Residencial Jardins`
- Botão `{{1}}` = `09432b42-4c59-4bbb-b856-ac69c7a8d42c`
  (é o código do condomínio, o mesmo do QR Code; a URL final fica `https://www.easymaintenance.com.br/chamados/09432b42-…`)

**Dicas para a aprovação:**
- Não mudar para Marketing: é aviso de uma ação que o próprio morador pediu (cadastro), então é Utility.
- A variável do botão precisa ficar no **final** da URL (já está).
- Corpo não pode começar nem terminar com variável (já atende).

## Critérios de Aceite
- [ ] Template `cadastro_morador_aprovado_v1` aprovado pela Meta, com o botão de URL dinâmica
- [ ] Nome final do template informado para configurar a [TASK-461](TASK-461.md)

## Observações
- Só é enviado para quem marcou o check do WhatsApp no formulário (consentimento).
- Reprovação continua sem aviso ao morador (fora do escopo).
- Se um dia voltarmos às [TASK-455](TASK-455.md)/[TASK-456](TASK-456.md), este template já nasce com o nome do condomínio.
