# TASK-473 — QA do EPIC-046 (patrimônio)

## Status
🟡 QA local concluída em 24/11/2026. Falta: etiqueta impressa numa folha real e leitura com câmera de celular de verdade (staging/produção).

## Tipo
QA

## Categoria
Patrimônio

## Prioridade
🟠 Alto

## Épico
[EPIC-046](../epics/EPIC-046.md)

## QA obrigatório
Sim.

## Depende de
TASK-468 a 472

---

## Contexto
Validação manual ponta a ponta do EPIC-046.
Spec aprovada: [Patrimônio](../../docs/superpowers/specs/2026-11-24-patrimonio-design.md). Protótipo: https://claude.ai/artifact/WZFeeh3ET2v7j6RCBLxjkp

## Escopo
Validação **manual**:
- Cadastro mínimo e completo, locais (criar e reaproveitar), transferência, baixa (item com e sem histórico), trazer da manutenção.
- Etiquetas impressas numa folha real e lidas por câmera de celular.
- QR logado, QR de outra empresa do usuário, QR público (condomínio com chamado e outro segmento sem botão), chamado preenchido passando pelo CPF.
- Conferência completa no celular e relatório.
- Separação: itens de manutenção, vencimentos e conformidade inalterados.

## Critérios de Aceite
- [ ] Roteiro executado em staging e em produção
- [ ] Evidências (prints e foto da etiqueta)

## Resultado da QA local (24/11/2026)
Ambiente: código da `staging` (api 8909128, web f7ad5b1 + web#187), MySQL local (`easy_qa_legacy`) e S3 local (moto).

**Migrations:** V164 (`fixed_assets`, locais, movimentações, uploads) e V165 (conferências) aplicadas sem erro; base em v165.

**API (script, 37/37 OK):**
- locais sugeridos (item e segmento); cadastro só com nome e local (`PAT-0001`, local padronizado, token de 16); "SALAO DE FESTAS" reaproveita o local; sem nome → 422;
- trazer da manutenção (sem duplicar, ignora id estranho); consulta pelo item; transferir cria local novo; histórico;
- **baixa D12:** item com histórico é mantido e avisado; item sem histórico é excluído; data futura e baixa repetida → 400;
- resumo; nota fiscal no S3 e download; foto em PDF → 400; upload conta na cota;
- etiqueta pública só com identificação; bem baixado sem chamado; token inexistente → 404; ficha pela etiqueta (logado); etiquetas marcadas como impressas;
- conferência: 2ª aberta → 400; encontrado em outro local e estado pior atualiza o bem; bem cadastrado durante entra; encerrar e marcar depois → 400;
- leitor → 403; sem login bloqueado; item de manutenção intacto; auditoria.

**Tela (navegador):**
- menu e lista com contadores;
- cadastro com o seletor ("Vai usar 'Salão de festas', que já existe");
- ficha com QR, garantia e nota fiscal; modal de baixa;
- prévia de etiquetas;
- iniciar conferência;
- na página do QR logado: "+ Criar local 'Quiosque da piscina'", estado Regular e "Encontrado aqui" atualizando a ficha;
- página pública sem vazar valor, responsável, garantia ou estado;
- "Avisar um problema" → CPF → formulário já aberto com "Problema no bem PAT-0002 – Cadeira (Deposito): " e Manutenção;
- token inventado não abre nem preenche o formulário.

**Achado e corrigido:** depois de marcar com um local novo, o seletor ainda oferecia "Criar" (web#187).

**Não coberto aqui:** a etiqueta impressa numa folha real (medidas), a leitura com a câmera de um celular de verdade e o PDF baixado (gerado no navegador).
