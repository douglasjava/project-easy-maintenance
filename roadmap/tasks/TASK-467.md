# TASK-467 — QA do EPIC-045 (documentos do condomínio)

## Status
🟡 QA local concluída em 24/11/2026 (tela, API e migrations). Falta: fluxos do bot em staging/produção com WhatsApp real.

## Tipo
QA

## Categoria
Documentos do condomínio

## Prioridade
🟠 Alto

## Épico
[EPIC-045](../epics/EPIC-045.md)

## QA obrigatório
Sim.

## Depende de
TASK-462 a 466

---

## Contexto
Validação manual ponta a ponta do EPIC-045.
Spec aprovada: [Documentos do condomínio](../../docs/superpowers/specs/2026-11-24-documentos-do-condominio-design.md).

## Escopo
Validação **manual**:
- Tela: enviar, substituir, baixar, excluir, visibilidade, "Avisar moradores", celular.
- Bot do síndico: enviar cada tipo, substituir, cancelar, PDF solto indo para manutenção.
- Bot do morador: regulamento direto, lista, documento escondido nunca aparece, limite diário, dois condomínios.
- Separação: nada aparece em conformidade, dossiê, relatórios ou anexos de item/manutenção.

## Critérios de Aceite
- [ ] Roteiro executado em staging e em produção (piloto da Aliria)
- [ ] Evidências (prints) anexadas

## Resultado da QA local (24/11/2026)
Ambiente: código da `staging` (api fff7d10, web c7c039c), MySQL local (`easy_qa_legacy`) e S3 local (moto).

**Migrations:** V162 (`condo_documents`) e V163 (`condo_document_deliveries`) aplicadas sem erro; base em v163.

**API (script, 28/28 OK):**
- regulamento visível por padrão;
- esconder e substituir: o novo herda o "escondido" e o anterior fica SUBSTITUIDO com `replaced_by_id`; só um vigente;
- ata exige data não futura e nasce escondida; outro exige título;
- não-PDF, mais de 15 MB, chave de outro condomínio, arquivo não enviado e chave repetida → 400 (ProblemDetail "Rules invalid");
- lista só vigentes, com quem enviou e o canal; download com nome legível;
- exclusão lógica: some da lista e o download dá 404;
- leitor → 403; documento de outro condomínio → 404; sem login → bloqueado;
- auditoria CREATE/UPDATE/DELETE com `channel` TELA;
- nada nos anexos de manutenção e do financeiro.

**Tela (navegador, síndico):**
- envio de convenção pelo modal (URL pré-assinada → S3 → registro);
- "Escolha o arquivo PDF" sem arquivo;
- ata com data futura barrada; ata nasce escondida;
- "Outro" sem título barrado;
- chave de visibilidade liga e desliga;
- substituir regulamento: modal sem a chave, com aviso, e o novo mantém escondido;
- excluir com "Confirmar exclusão" no próprio item;
- "Avisar moradores" com o texto pronto (sem o número local do assistente, só orienta);
- leitor não vê o bloco.

**Não coberto aqui (depende do WhatsApp real):** o morador e o conselheiro pedindo documentos (TASK-465), o síndico enviando pelo bot (TASK-466) e a entrega do PDF pela Meta (TASK-464). Fica para staging/produção, junto com o layout no celular.
