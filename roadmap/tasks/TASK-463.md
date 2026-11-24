# TASK-463 — Tela "Documentos do condomínio" (Empresa)

## Status
🚀 Em produção (api#250 / web#182, 24/11/2026; staging: )

## Tipo
FRONTEND

## Categoria
Documentos do condomínio

## Prioridade
🟠 Alto

## Épico
[EPIC-045](../epics/EPIC-045.md)

## QA obrigatório
Sim.

## Depende de
TASK-462

---

## Contexto
Tela para o síndico e o admin guardarem os documentos do condomínio.
Spec aprovada: [Documentos do condomínio](../../docs/superpowers/specs/2026-11-24-documentos-do-condominio-design.md).

## Escopo
- Em Empresa → "Documentos do condomínio", só para ADMIN e SÍNDICO.
- Seções por tipo (Regulamento interno, Convenção, Atas de assembleia, Outros) com nome, data de envio e quem enviou; atas pela data da assembleia, da mais recente para a mais antiga.
- Ações: Enviar / **Substituir** (regulamento e convenção), Baixar, Excluir (com confirmação), chave **Visível para moradores**.
- Formulário: tipo, data da assembleia (ata), título (outro), arquivo PDF até 15 MB com validação antes do envio.
- Botão **"Avisar moradores"**: abre `wa.me` sem número com texto pronto ("os documentos estão disponíveis no nosso assistente: é só escrever *documentos* para o número {número do assistente}"), sem arquivo nem link.
- Estados de carregando, erro e vazio; layout no celular.

## Critérios de Aceite
- [ ] Enviar, substituir, baixar, excluir e mudar visibilidade funcionam
- [ ] Ata exige data; Outro exige título; não-PDF e arquivo grande são barrados com mensagem clara
- [ ] Zelador/leitor não veem o menu nem acessam a rota
- [ ] "Avisar moradores" abre o WhatsApp com o texto certo
- [ ] Funciona no celular

## Entrega (24/11/2026)
- **web#181:** Bloco "Documentos do condomínio" na página da empresa (só ADMIN/SYNDIC, X-Org-Id da página), modal de envio/substituição, visibilidade, baixar, excluir com confirmação, "Avisar moradores". `condoDocuments.test.ts` (7).
- Suíte da API verde (2198 testes) / lint e tsc limpos no web.
