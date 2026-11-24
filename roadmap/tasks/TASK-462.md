# TASK-462 — Documentos do condomínio: modelo, armazenamento e API

## Status
🚀 Em produção (api#250 / web#182, 24/11/2026; staging: )

## Tipo
BACKEND

## Categoria
Documentos do condomínio

## Prioridade
🟠 Alto

## Épico
[EPIC-045](../epics/EPIC-045.md)

## QA obrigatório
Sim.

## Depende de
—

---

## Contexto
Base do EPIC-045: guardar regulamento, convenção, atas e outros documentos de governança, **separados** dos documentos da manutenção.
Spec aprovada: [Documentos do condomínio](../../docs/superpowers/specs/2026-11-24-documentos-do-condominio-design.md).

## Escopo
- Migration da tabela própria (ex.: `condo_documents`): organização, tipo (`REGULAMENTO`, `CONVENCAO`, `ATA`, `OUTRO`), título (obrigatório em `OUTRO`, até 80), data da assembleia (obrigatória em `ATA`), chave S3, nome do arquivo, tamanho, `visible_to_residents`, vigente/substituído, exclusão lógica, quem enviou e quando. Sem chave para item, manutenção ou financeiro.
- Pasta própria no S3 (ex.: `condo-documents/{organizationId}/...`), reutilizando o `S3FileStorageService`.
- Só PDF, até 15 MB (validar tipo e tamanho no servidor).
- Regulamento e convenção: um vigente por tipo; **substituir** guarda o anterior como histórico (sem aparecer) e o novo **herda** a visibilidade do anterior. Padrão no primeiro envio: ligado para regulamento/convenção, desligado para ata/outro.
- Endpoints autenticados com `X-Org-Id`, só ADMIN e SÍNDICO: listar, enviar, substituir, mudar visibilidade, baixar (URL assinada curta) e excluir.
- Serviço de domínio reutilizável pelo bot (sem depender de `TenantContext`), como o `ResidentIdentityApprovalService`: listar visíveis para moradores, gravar documento vindo do bot e gerar URL assinada curta.
- Auditoria (envio, substituição, exclusão, visibilidade) no log existente, com o canal (tela/bot) no `diff_json`.

## Critérios de Aceite
- [ ] CRUD completo pela API com as regras de tipo, campo extra e vigente
- [ ] Substituição guarda o anterior e herda a visibilidade
- [ ] PDF acima de 15 MB ou não-PDF é recusado com ProblemDetail
- [ ] Outro papel (zelador, leitor) recebe 403; outra organização recebe 404
- [ ] Documento não aparece em conformidade, dossiê, relatórios nem anexos de item/manutenção
- [ ] Auditoria registrada com o canal
- [ ] Testes unitários e suíte verde

## Entrega (24/11/2026)
- **api#246:** V162 `condo_documents`, módulo `condo_documents`, API `/condo-documents`, `storeFromBot`/`listVisibleToResidents`, URL assinada de leitura no S3. `CondoDocumentServiceTest` (15).
- Suíte da API verde (2198 testes) / lint e tsc limpos no web.
