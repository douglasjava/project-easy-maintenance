# Patrimônio: bens da empresa com etiqueta QR e conferência

> **Status:** ✅ APROVADA por Douglas em 24/11/2026. Épico: [EPIC-046](../../../roadmap/epics/EPIC-046.md), tasks TASK-468 a TASK-473.
> **Data:** 24/11/2026
> **Protótipo navegável:** https://claude.ai/artifact/WZFeeh3ET2v7j6RCBLxjkp (v2, com o seletor de locais)
> **Origem:** concorrência (Easy Alert anuncia "patrimônio, ferramentas e material sob controle"). Douglas quer o patrimônio no produto: saber o que a empresa tem e de quem é a guarda.

## 1. Problema

O síndico (ou o gestor de qualquer empresa) não sabe com segurança o que a empresa possui, onde cada coisa está e em que estado está. Isso pesa sobretudo na troca de síndico e na prestação de contas: a lista de bens passa de um síndico para o outro, e hoje ela vive em planilha, papel ou na cabeça do zelador.

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- Cadastrar os bens da empresa (móveis, eletrodomésticos, equipamentos, eletrônicos, **ferramentas**) de forma rápida: só **nome** e **local** são obrigatórios.
- Etiquetar cada bem com **QR Code** e imprimir as etiquetas.
- Fazer a **conferência física** lendo o QR com o celular e sair com um relatório de divergências.
- Registrar o ciclo de vida do bem: transferência de local ou responsável, mudança de estado e **baixa** com motivo.
- Aproveitar o que já existe: os itens de manutenção, o chamado e o fornecedor.
- Servir para **todos os segmentos** (condomínio, escola, hospital, indústria, escritório), não só condomínio.

**Não-objetivos (agora)**
- **Estoque de material** (lâmpadas, produtos de limpeza): é outro módulo, com estrutura própria, numa spec futura (§8).
- Controle de **empréstimo** de ferramentas (quem retirou e quando devolveu): ferramenta é só um bem.
- Depreciação contábil.
- Conferência por quem não tem login (zelador pelo WhatsApp).
- Tela para gerenciar locais (renomear, juntar duplicados).
- Vínculo estruturado entre chamado e bem: a referência ao bem vai no texto do chamado.

**Anti-objetivos (seria fracasso mesmo funcionando)**
- **Mexer na estrutura de itens e manutenção.** O patrimônio é um módulo novo. O vínculo fica todo do lado dele e a conformidade e os vencimentos não mudam.
- **Burocratizar.** Se cadastrar um bem exigir dez campos, ninguém cadastra. Um patrimônio vazio é o que faz o síndico desistir.
- **Expor dado do bem para quem não deve.** Valor, nota fiscal, responsável e foto nunca aparecem para quem não está logado.
- **Bagunçar os locais.** "salão", "Salao de Festas" e "salão de festas " não podem virar três locais diferentes.

## 3. O que já existe (ponto de partida)

| Peça | Estado | Uso nesta spec |
|---|---|---|
| Itens de manutenção (`assets`) | Local como texto livre (`location_label`, até 80); `DELETE /items/{id}` existente | Lidos para "Trazer da manutenção" e sugestões de local; a baixa do bem pode chamar a exclusão do item (§4.5). **A estrutura não muda.** |
| `Organization.companyType` | CONDOMINIUM, HOSPITAL, SCHOOL, INDUSTRY, OFFICE, OTHER | Sugestões de locais e categorias por segmento |
| Fornecedores (EPIC-028) | `Supplier` + vínculo com a organização | Campo opcional "fornecedor" do bem |
| Chamado público | `/chamados/{código}` e `POST /public/resident-tickets`, com identidade, aprovação, protocolo e prazo | Destino do "Avisar um problema" do QR (§4.6) |
| QR e PDF do chamado | `ResidentTicketQrCode`, `ResidentTicketQrPdfDocument` (web) | Base para gerar as etiquetas (§4.4) |
| Anexos no S3 | URL pré-assinada → confirmação (financeiro, documentos do condomínio) | Nota fiscal e foto do bem |
| Páginas públicas | `TenantFilter` e `SecurityConfig` liberam rotas `/public/...`; `@RateLimit` por IP | Página pública mínima do bem (§4.6) |

## 4. Proposta

### 4.1 O bem

Módulo novo **`fixed_assets`** (o pacote `assets` já é dos itens de manutenção e não pode ser confundido), com tabelas próprias (`fixed_assets`, `fixed_asset_locations`, `fixed_asset_movements`, `fixed_asset_inventory_checks`, `fixed_asset_inventory_check_entries`). Campos do bem:

| Campo | Obrigatório | Observação |
|---|---|---|
| Número | automático | Sequencial **por empresa**, exibido como `PAT-0042`. Não muda e não é reaproveitado. |
| Token do QR | automático | Código aleatório (não sequencial) usado na URL do QR. Não muda. |
| Nome | **sim** | Até 120 caracteres |
| Local | **sim** | Da lista de locais da empresa (§4.2) |
| Categoria | não | Lista fixa: Móveis, Eletrodomésticos, Equipamentos, Ferramentas, Eletrônicos, Outros |
| Estado | não (padrão Bom) | Novo, Bom, Regular, Ruim |
| Responsável | não | Texto livre (ex.: "Zelador João"). *Decisão do Claude:* não depende do papel ZELADOR, que só existe em condomínio |
| Data de compra, valor | não | Valor em centavos |
| Fornecedor | não | Do cadastro de fornecedores |
| Nota fiscal | não | PDF ou imagem, um arquivo, no S3 |
| Foto | não | Imagem, uma, no S3 |
| Garantia até | não | Data |
| Item de manutenção vinculado | não | Referência opcional a um item. Um item tem no máximo um bem vinculado. |
| Situação | automático | ATIVO ou BAIXADO (com motivo, data e observação) |

**Histórico:** toda mudança relevante vira uma linha de movimentação, com data, quem fez e descrição: cadastro, transferência de local, troca de responsável, mudança de estado, edição de dados de compra, encontrado na conferência e baixa.

### 4.2 Locais

- **Lista por empresa**, compartilhada por todos os usuários daquela empresa. Não é global entre empresas.
- **Escolher ou criar na hora:** nos três lugares onde se informa local (novo bem, transferência, conferência no celular), o campo mostra os locais da lista enquanto se digita. Se nenhum corresponder, oferece **"+ Criar local 'X'"**.
- **Padronização ao criar** (no servidor):
  - remove os espaços extras;
  - primeira letra maiúscula;
  - limite de 60 caracteres;
  - remove caracteres de controle.
- **Sem duplicar:** a comparação é sem acento, sem diferença de maiúscula e com espaços normalizados. Se já existir, usa o existente ("salao de festas" vira "Salão de festas"). Uma chave única no banco garante isso.
- **Lista inicial** da empresa: os `location_label` distintos dos itens de manutenção dela, mais as sugestões do segmento:
  - condomínio: Salão de festas, Academia, Piscina, Portaria, Depósito, Casa de máquinas;
  - escola: Sala de aula, Laboratório, Secretaria, Biblioteca, Quadra;
  - hospital: Recepção, Consultório, Enfermaria, Almoxarifado;
  - indústria: Produção, Almoxarifado, Manutenção, Escritório;
  - escritório e outros: Recepção, Sala de reunião, Copa, Depósito.
  - *Decisão do Claude:* sugestão do segmento só entra na lista quando o primeiro bem é cadastrado.
- Os itens de manutenção continuam com o seu texto livre. Unificar os locais da manutenção é trabalho futuro.

### 4.3 Telas (web)

Seguem o protótipo. Menu lateral: **Patrimônio**.

**Nomes de rotas** (D15): rotas internas em inglês e com nome que diga o que são. Nada de rota de uma letra.

| Tela | Rota web | API |
|---|---|---|
| Lista | `/fixed-assets` | `GET /fixed-assets` |
| Novo | `/fixed-assets/new` | `POST /fixed-assets` |
| Ficha | `/fixed-assets/{id}` | `GET/PUT /fixed-assets/{id}` |
| Etiquetas | `/fixed-assets/labels` | `GET /fixed-assets/labels.pdf` |
| Conferências | `/fixed-assets/inventory-checks` e `/fixed-assets/inventory-checks/{id}` | `/fixed-assets/inventory-checks...` |
| Locais (só a API do seletor) | — | `GET/POST /fixed-asset-locations` |
| Página do QR (pública ou logada) | `/asset-tags/{token}` | `GET /public/asset-tags/{token}` |

O construtor decide o resto das sub-rotas da API (baixa, transferência, anexos, importar da manutenção) seguindo esse padrão.

- **Lista:**
  - contadores: bens ativos, valor de compra somado, na garantia e baixados;
  - busca por nome ou número; filtros por local e situação (ativos, baixados, todos);
  - colunas: número, nome, categoria, local, estado, valor e um selo de garantia; o vínculo com a manutenção aparece com 🔧;
  - ações: Novo bem, Trazer da manutenção, Imprimir etiquetas, Iniciar ou continuar conferência.
- **Ficha do bem:**
  - dados, QR com o número e "Imprimir etiqueta", histórico;
  - aviso "Na garantia até dd/mm/aaaa. Antes de chamar um técnico, acione o fornecedor" quando a garantia está vigente;
  - para bem vinculado, mostra a última e a próxima manutenção e a situação do item, lidas pela API existente;
  - ações: Editar, Transferir (local e responsável) e Dar baixa.
- **Novo e editar:** nome e local obrigatórios; o resto em seções opcionais (Compra, Manutenção).
- **Trazer da manutenção:** lista os itens de manutenção da empresa que ainda não têm bem vinculado. Os marcados viram bens com nome, local, categoria "Equipamentos" e estado "Bom", já vinculados. Valor e nota fiscal ficam para completar.
- **Dar baixa:** motivo (Descarte, Venda, Doação, Furto, Perda), data e observação. O bem baixado sai da lista de ativos e mantém a ficha e o histórico.
  - **Bem vinculado** (D12): aparece o checkbox **"Excluir também o item de manutenção X"**, marcado por padrão.
  - **A baixa do bem sempre acontece.** A exclusão do item é tentativa e usa a regra existente (`MaintenanceItemService.remove`, `DELETE /items/{id}`), sem mudar o módulo de itens.
  - Se o item tem manutenções registradas, o sistema recusa a exclusão (409, regra da TASK-214). Nesse caso a baixa é concluída e o sistema avisa: *"O item Gerador tem manutenções registradas e foi mantido. Ele continua gerando vencimentos. Para parar, ajuste-o na tela de manutenção."*
  - O vínculo do bem baixado continua guardado, para o histórico.
- **Na tela do item de manutenção:** *decisão do Claude*, um bloco pequeno de leitura, "Patrimônio: PAT-0042 · na garantia até…". Consulta o módulo novo por `itemId`; o código do item não muda.

**Permissões:** só ADMIN e SÍNDICO (login) veem e usam o patrimônio, como nos documentos do condomínio (EPIC-045). O READER não vê (D11), porque o valor dos bens é informação de gestão.

**Plano** (D13): disponível em **todos os planos**, sem limite de quantidade de bens. A foto e a nota fiscal **contam na cota mensal de upload** (`maxMonthlyUploadsMb`) e respeitam o tamanho máximo de arquivo do plano (`maxFileSizeMb`), como os outros anexos.

### 4.4 Etiquetas

- O QR leva a `https://{web}/asset-tags/{token}`, que qualquer câmera de celular lê.
- **PDF de etiquetas** em A4, para folhas de etiquetas adesivas comuns. Cada etiqueta tem o QR, o número, o nome (cortado se for longo) e o nome da empresa.
- **Escolha do que imprimir:** todos os ativos, só os ainda não impressos (guardar a data da última impressão) ou por local. Também dá para imprimir uma etiqueta só, a partir da ficha.
- *Decisão do Claude:* o formato da folha é configurável no código, começando com uma grade de 3 × 8 etiquetas de cerca de 63,5 × 33,9 mm, um formato comum de etiqueta A4. O construtor confirma as medidas com uma folha real.

### 4.5 Conferência

- **Só ADMIN e SÍNDICO logados.**
- **Iniciar:** cria uma conferência aberta para a empresa (no máximo uma aberta por vez), com a "foto" dos bens ativos naquele momento.
- **Durante:** ao ler o QR logado (§4.6), a ficha mostra a conferência em andamento. A pessoa confirma ou corrige **onde o bem está** (seletor de locais, §4.2) e o **estado**, e toca em **"Encontrado aqui"**. Na web, a tela de Conferência mostra o progresso (x de y) e o que falta por local.
- **Encerrar:** gera o relatório:
  - **não encontrados**, com o atalho "Dar baixa";
  - **encontrados em outro local**: o local do bem é atualizado ao marcar, com movimentação no histórico;
  - **estado atualizado**;
  - quem conferiu e quando.
  - O relatório fica salvo e pode ser baixado em PDF.
- Bem cadastrado durante a conferência aberta entra na conferência.

### 4.6 Ler o QR

`/asset-tags/{token}` é uma rota do web:

- **Logado com acesso a mais de uma empresa** e a empresa ativa não é a do bem, mas ele tem ADMIN ou SÍNDICO na empresa do bem: o sistema troca para a empresa do bem e abre a ficha (D11).
- **ADMIN ou SÍNDICO logado na empresa do bem:** abre a ficha. Com conferência aberta, mostra o bloco "Encontrado aqui" com o local e o estado (versão compacta, para o celular).
- **Qualquer outra pessoa** (sem login ou sem acesso): **página pública mínima**, só de leitura, com o nome da empresa, o número, o nome e o local do bem.
  - Não mostra valor, nota fiscal, garantia, responsável, estado nem foto.
  - Botão **"Avisar um problema com este item"**, **só quando a empresa é condomínio** (`companyType = CONDOMINIUM`, D14). Nos outros segmentos a página mostra só a identificação do bem, porque o chamado público foi feito para morador (CPF, apartamento, aprovação do síndico). O botão abre o formulário de chamado que já existe (`/chamados/{código da empresa}`) com a descrição preenchida: `Problema no bem PAT-0042 – Cadeira do salão (Salão de festas): `. O resto é o fluxo de chamado de hoje. **A estrutura do chamado não muda.**
  - Bem baixado mostra "Este item não está mais em uso", sem o botão.
  - Token inexistente mostra uma página "Etiqueta não encontrada".
- **API pública:** `GET /public/asset-tags/{token}` devolve só os campos públicos e é liberada no `TenantFilter` e no `SecurityConfig`, com `@RateLimit` por IP, como as outras públicas.

### 4.7 Fora da tela, para depois

- Bot (WhatsApp) para o síndico consultar ou dar baixa.
- Gestão de locais (renomear, juntar).
- Empréstimo de ferramentas.
- Estoque (§8).

### 4.8 "Avisar um problema" dentro do fluxo de chamado que já existe

**Como o chamado público funciona hoje:**
1. `/chamados/{código}` pede o **CPF** e guarda no `sessionStorage` (`resident-ticket-cpf:{código}`).
2. Vai para `/chamados/{código}/meus-chamados`. Essa tela exige o CPF da sessão (sem ele, volta ao passo 1), lista os chamados da pessoa e só mostra o formulário depois do botão **"Abrir novo chamado"**. É ali que fica a descrição.

**Como o bem entra nesse fluxo** (D16): sem mudar a API do chamado e sem pular a identificação.
- O botão da página do bem leva para `/chamados/{código}?asset={token}`.
- **Passo do CPF:** se não há CPF na sessão, pede normalmente e, ao seguir, **leva o `?asset=` junto** para `meus-chamados`. Se já há CPF na sessão, vai direto para `meus-chamados?asset={token}`.
- **`meus-chamados?asset={token}`:** busca o bem em `GET /public/asset-tags/{token}`, **abre o formulário já aberto** (sem precisar tocar em "Abrir novo chamado") e preenche a descrição com `Problema no bem PAT-0042 – Cadeira do salão (Salão de festas): `. O restante (nome, celular, apto, categoria, check do WhatsApp) é o de hoje. A categoria sugerida é **Manutenção**.
- O texto **não vem pela URL**: a URL leva só o token, e o texto é montado com os campos públicos que o servidor devolve. Isso evita alguém mandar um link com texto inventado.
- Token inválido, de bem baixado ou de outra empresa: o formulário segue normal, sem preencher, e o `?asset=` é ignorado.
- **O que muda no código existente:** só as duas páginas do chamado (repassar o parâmetro e abrir o formulário preenchido). API, identidade, aprovação e protocolo continuam iguais.

## 5. Decisões

| # | Decisão | De quem |
|---|---|---|
| D1 | Foco em patrimônio (saber o que tem e de quem é a guarda); estoque fora | Douglas |
| D2 | Ferramenta é bem do patrimônio, sem controle de empréstimo | Douglas |
| D3 | Módulo novo com estrutura própria; vínculo opcional só do lado do patrimônio; itens e manutenção não mudam | Douglas |
| D4 | QR Code desde a primeira versão (praticidade e valor de produto) | Douglas |
| D5 | Conferência só com login de ADMIN e SÍNDICO | Douglas |
| D6 | QR de quem não está logado: página pública mínima com "Avisar um problema" que reaproveita o chamado | Douglas |
| D7 | Obrigatórios: nome e local; resto opcional | Douglas |
| D8 | Locais: lista por empresa, escolher ou criar na hora, padronizado e sem duplicar | Douglas |
| D9 | Serve para todos os segmentos; o segmento só muda as sugestões | Douglas |
| D10 | Estoque e patrimônio em estruturas diferentes, conversando por local e fornecedor | Douglas |
| D11 | Responsável em texto livre; READER não vê; sugestões do segmento entram no primeiro cadastro; bloco de leitura na tela do item; formato da etiqueta; QR de outra empresa do usuário troca a empresa ativa | Claude (aceito pelo Douglas) |
| D12 | Baixa sempre conclui; o item vinculado só é excluído se não tiver histórico, senão avisa e mantém | Douglas (opção a) |
| D13 | Todos os planos, sem limite de bens; foto e nota fiscal contam na cota de upload | Douglas |
| D14 | "Avisar um problema" na página pública só para condomínio | Douglas |
| D15 | Rotas internas em inglês e com nome claro: `/fixed-assets...`; página do QR em `/asset-tags/{token}` | Douglas |
| D16 | O bem entra no chamado de hoje por `?asset={token}`, passando pelo CPF e abrindo o formulário já preenchido | Douglas (pediu o detalhamento) / Claude (desenho) |

## 6. Quebra sugerida em tasks

1. **API, modelo:** bem, locais (com padronização e chave única), movimentações, CRUD, baixa (com exclusão opcional do item), "Trazer da manutenção", consulta por `itemId`, anexos (nota fiscal e foto), migrations.
2. **Web, lista, ficha e formulários:** lista, ficha, novo e editar, transferir, baixa, trazer da manutenção, seletor de locais, bloco no item de manutenção.
3. **Etiquetas:** PDF de etiquetas (todas, não impressas, por local, uma).
4. **QR e página pública:** rota `/asset-tags/{token}`, API pública com limite, página mínima e o encaixe no fluxo do chamado (§4.8).
5. **Conferência:** API (abrir, marcar, encerrar, relatório) e telas web e celular, com o relatório em PDF.
6. **QA manual do épico.**

A 1 vem primeiro. A 2, a 3 e a 4 dependem só dela. A 5 depende da 1 e da 4.

## 7. Riscos

- **Etiqueta errada no papel:** medidas da folha diferentes da impressa. Testar com uma folha real antes de liberar.
- **QR na parede é público:** qualquer um com a foto da etiqueta abre a página pública. Por isso ela mostra o mínimo, e o token é aleatório (não dá para descobrir os outros bens trocando o número).
- **Chamados de brincadeira pelo QR:** seguem a mesma esteira de identidade e aprovação do chamado de hoje.
- **Excluir o item de manutenção na baixa:** é irreversível pelo usuário. Fica atrás de checkbox e confirmação explícitas, e só acontece com item sem histórico (D12).
- **Item com histórico segue gerando vencimento depois da baixa do bem:** o aviso orienta o ajuste manual. Se os pilotos pedirem, uma task separada pode criar "desativar item" no módulo de itens.
- **Locais duplicados já existentes** nos itens de manutenção ("Salao" e "Salão"): a lista inicial de locais deduplica pela mesma comparação.

## 8. Estoque (registro para a spec futura)

Estrutura própria, controlada por **quantidade** de um material (entrada, saída, saldo, mínimo e aviso de reposição). Conversa com o patrimônio pelo **local** (depósito ou almoxarifado) e pelo **fornecedor**. No futuro, a manutenção registrada pode baixar material ("usei 2 lâmpadas").
