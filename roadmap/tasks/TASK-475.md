# TASK-475 — Patrimônio: leitura da etiqueta reconhece o gestor logado + leitor de QR dentro da Conferência

## Status
📋 Backlog (aberta em 25/11/2026)

## Tipo
BUGFIX + melhoria — FRONTEND (sem mudança de API prevista)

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
- [ ] ADMIN/SÍNDICO logado sem "Lembrar de mim" lê a etiqueta pela câmera do celular (aba nova) e vê a visão de
      gestão com "Encontrado aqui"
- [ ] Visitante (sem sessão) continua vendo a identificação e "Avisar um problema", sem ser mandado para o login
- [ ] Visitante vê "Entrar para conferir"; após o login, volta para a mesma etiqueta na visão de gestão
- [ ] Usuário logado de outra organização vê a visão de visitante, sem erro e sem redirecionamento
- [ ] "Ler etiqueta" na Conferência lê etiquetas em sequência e marca "Encontrado aqui" sem sair da tela
- [ ] Etiqueta de outro condomínio, inexistente, já conferida ou de bem baixado mostra aviso e a conferência segue
- [ ] Câmera negada mostra orientação e a busca pelo número do bem funciona
- [ ] Textos "logado" removidos
- [ ] Regressão e2e (página da etiqueta: gestor em aba nova, visitante, outra organização, "Entrar para conferir";
      leitor da Conferência com leitura simulada)
- [ ] Testado na staging em iPhone e Android reais
