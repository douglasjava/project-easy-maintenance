# TASK-475 — Patrimônio: leitura da etiqueta reconhece o gestor logado + leitor de QR dentro da Conferência

## Status
🟢 Em produção (25/11/2026): web#191/#192 e a correção da câmera web#193/#194. Câmera validada pelo Douglas em Android real; falta confirmar no iPhone (Safari).

## Tipo
BUGFIX + melhoria — FRONTEND (sem mudança na API)

## Categoria
Patrimônio — etiqueta QR e Conferência

## Prioridade
🟠 Alto — a Conferência não funciona como descrito na tela quando a etiqueta é lida pela câmera do celular.

## Épico
EPIC-046 (patrimônio) — complementa TASK-471 e TASK-472

## QA obrigatório
Sim, incluindo teste em celular real (iPhone e Android) na staging.

---

## Contexto
25/11/2026, produção, usuário ADMIN logado no celular: em **Patrimônio → Conferência**, o Douglas leu uma etiqueta
com a câmera do celular. Abriu só a identificação do bem (visão de visitante), sem "Encontrado aqui" nem
"Alterar local/estado". Copiando o mesmo link e colando na aba onde estava logado, a visão de gestão apareceu.

Ninguém usa a Conferência ainda, então a decisão (Douglas, 25/11) foi entregar o fluxo completo de uma vez, e não
uma correção agora e o leitor depois.

## Causa
- A página da etiqueta (`/asset-tags/{token}`) decide entre visão de gestão e de visitante pela marca de "logado" e
  pelo papel gravados no navegador. Sem "Lembrar de mim", essa marca fica guardada **por aba**.
- A câmera abre o link numa **aba nova**, sem a marca, e a tela mostra a visão de visitante mesmo com a sessão válida
  no navegador. Na mesma aba, funciona.
- Em alguns celulares, o leitor de QR abre o link no navegador interno dele ou em outro navegador. Ali a pessoa
  está de fato deslogada, e não há como "entrar" a partir da etiqueta.
- O texto da Conferência ("leia com a câmera do celular, logado") depende de o usuário saber disso.

## Escopo

### 1. Etiqueta lida pela câmera, mesmo navegador
- A página da etiqueta pergunta à API se a pessoa tem acesso de gestão ao bem, sem depender da marca da aba.
  Com acesso, mostra a visão de gestão e regrava as informações da sessão na aba.
- A consulta **não** pode disparar o redirecionamento automático para o login: visitante comum continua vendo a
  identificação do bem e "Avisar um problema".

### 2. Etiqueta lida em outro navegador ou com sessão expirada
- Na visão de visitante, link discreto: **"É síndico ou administrador? Entrar para conferir"**, que leva ao login e
  volta para a mesma etiqueta (reaproveita o `?next=` da TASK-307).
- O link não aparece para bem baixado/inativo, onde não há o que conferir.

### 3. Botão "Ler etiqueta" na Conferência
- Na conferência aberta (`/fixed-assets/inventory-checks/{id}`), o botão **"Ler etiqueta"** abre a câmera dentro do
  sistema e lê uma etiqueta atrás da outra, sem sair da tela nem da sessão.
- Cada leitura mostra o bem com **"Encontrado aqui"** e **"Alterar local/estado"**, os mesmos da página da etiqueta.
  A lista da conferência atualiza na hora.
- Avisos na própria tela, sem derrubar a conferência:
  - etiqueta de outro condomínio ("Esta etiqueta não é deste condomínio");
  - etiqueta inexistente ou QR que não é de bem;
  - bem já conferido nesta conferência;
  - bem baixado.
- Câmera negada ou indisponível: a tela explica como liberar e oferece **digitar o número do bem**.
- Biblioteca de leitura de QR consolidada, que funcione no Safari (iPhone) e no Chrome (Android), sem depender de
  recurso exclusivo de um navegador.
- Mobile first: o leitor ocupa a tela no celular. No computador, o botão pode abrir a câmera, mas o uso esperado é o
  celular.

### 4. Textos
- Sai o "leia com a câmera do celular, logado" da lista de conferências e da conferência aberta. Entra a orientação
  de usar o botão "Ler etiqueta".

## Fora do escopo
- Mudanças na API (o endpoint de bem por etiqueta já existe e respeita o papel e a organização).
- Leitura de vários QR ao mesmo tempo ou de código de barras.
- "Lembrar de mim" marcado por padrão no celular (decisão de segurança, não entra aqui).

## Riscos
- **Câmera no iPhone:** exige permissão e HTTPS, que produção e staging já têm. Testar no Safari e no navegador
  interno de apps comuns (WhatsApp).
- **Redirecionamento para o login:** respostas de "sem permissão" sem detalhe hoje mandam para o login. Na página da
  etiqueta e no leitor, essas respostas viram aviso ou visão de visitante.
- **Troca de empresa ativa:** a página da etiqueta já troca a empresa ativa quando o bem é de outra empresa do
  usuário (D11). O leitor da Conferência **não** troca: a conferência é de uma empresa só.

## Critérios de Aceite
- [x] ADMIN/SÍNDICO logado sem "Lembrar de mim" lê a etiqueta pela câmera do celular (aba nova) e vê a visão de
      gestão com "Encontrado aqui"
- [x] Visitante (sem sessão) continua vendo a identificação e "Avisar um problema", sem ser mandado para o login
- [x] Visitante vê "Entrar para conferir"; após o login, volta para a mesma etiqueta na visão de gestão
- [x] Usuário logado de outra organização vê a visão de visitante, sem erro e sem redirecionamento
- [x] "Ler etiqueta" na Conferência lê etiquetas em sequência e marca "Encontrado aqui" sem sair da tela
- [x] Etiqueta de outro condomínio, inexistente, já conferida ou de bem baixado mostra aviso e a conferência segue
- [x] Câmera negada mostra orientação e a busca pelo número do bem funciona
- [x] Textos "logado" removidos
- [x] Regressão e2e (página da etiqueta: gestor em aba nova, visitante, outra organização, "Entrar para conferir";
      leitor da Conferência com leitura simulada)
- [x] Testado em Android real (produção, 25/11/2026)
- [ ] Testado em iPhone real (Safari)

## Execução (25/11/2026)
- **Causa confirmada no código:**
  - a página decidia pela marca `isLoggedIn` da aba;
  - o cookie de sessão vale para o navegador todo (7 dias, mesmo sem "Lembrar de mim");
  - sem sessão, a API responde 403 sem detalhe, e não 401. O critério do interceptor foi reaproveitado.
- **Página da etiqueta:** consulta o acesso com o cookie, por um cliente sem redirecionamento. O visitante ganha "Entrar para conferir". Numa aba sem marcas de sessão, "Abrir ficha completa" passa pelo login.
- **Leitor:**
  - usa `qr-scanner@1.4.2`, carregado só quando o leitor abre;
  - do QR só se extrai o código da etiqueta, nunca a URL inteira;
  - quando o bem é marcado, volta a ler a próxima etiqueta;
  - aceita o número digitado (`PAT-0042`, `42`).
- **Verificações:** jest (parser do QR e do número), tsc, eslint e build passam. A leitura simulada de teste não existe no build de produção.
- **Navegador (local):**
  - visitante;
  - login pelo link volta para a etiqueta;
  - aba nova só com cookie mostra a visão de gestão e marca o bem;
  - leitor: avisos, marcação, busca pelo número e contagem atualizada (3 de 5).
- **Regressão:** `easy-maintenance-e2e/tests/frontend/asset-tag-inventory.spec.ts` passou 3/3. O usuário com acesso negado está coberto pela regra (403 com detalhe → visitante, sem o link), mas não tem teste e2e, porque o e2e não tem um usuário só leitor.

## Teste em Android real (25/11/2026) — câmera não abriu
- **Sintoma:** "Ler etiqueta" mostrou "Não foi possível abrir a câmera neste aparelho", sem pedir permissão. A busca
  pelo número funcionou. Nada nos logs, porque a falha acontece só no navegador.
- **Causa:** o site envia o cabeçalho `Permissions-Policy: camera=()` em todas as páginas (TASK-013). Ele proíbe a
  câmera até para o próprio site, e o navegador recusa sem perguntar. A biblioteca de leitura transforma a recusa em
  "câmera não encontrada", por isso a tela disse "indisponível" e não "bloqueada".
- **Correção (web#193):** `camera=(self)`, ou seja, só o próprio site usa a câmera e terceiros continuam bloqueados.
  O leitor consulta o navegador para diferenciar câmera bloqueada de indisponível.
- **Regressão:** o e2e confere `camera=(self)` no cabeçalho (roda sem a API).
- **Lição:** o e2e roda sem câmera e não pegou o problema. Recurso de hardware precisa de teste em aparelho real antes
  de dar a task como pronta.

## Como rodar a regressão
Em `easy-maintenance-e2e`, com a API e a web em modo dev:
```
npx playwright test tests/frontend/asset-tag-inventory.spec.ts --project=ui
```
O usuário ADMIN/SÍNDICO padrão é o do TENANT_A, ou o informado em `E2E_ASSET_ADMIN_EMAIL` / `E2E_ASSET_ADMIN_PASSWORD`. Se não houver conferência aberta, o teste abre uma.
