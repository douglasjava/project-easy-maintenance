# TASK-459 — Quadro de chamados funcional no tablet e no celular (mover cards pelo toque)

## Status
🚀 Em produção (web#180, 20/11/2026) — aguarda teste do Douglas em tablet/celular reais

## Tipo
FRONTEND

## Categoria
Chamados de moradores

## Prioridade
🟠 Alto (piloto: síndico usa tablet/celular)

## Épico
—

## QA obrigatório
Sim (manual em tablet e celular reais).

---

## Contexto
Douglas abriu a aplicação num tablet em 20/11/2026 e não conseguiu mover os cards do quadro `/resident-tickets`. Hoje mover o card é a **única** forma de mudar o status do chamado, então no toque a tela fica só de leitura.

Causa (`src/app/resident-tickets/page.tsx`): o quadro usa `@dnd-kit/core` só com `PointerSensor` (`distance: 5`). No toque, o navegador assume o gesto como rolagem da página (`touch-action` padrão) e cancela o arraste antes de o dnd-kit ativar. Não há `TouchSensor` nem alternativa sem arrastar.

## Escopo
1. **Arrastar pelo toque:** trocar por `MouseSensor` (desktop, como hoje) + `TouchSensor` com toque longo (`delay` ~250 ms, `tolerance` ~5 px) + `KeyboardSensor` (acessibilidade). Assim, rolar a página continua funcionando e o toque longo "pega" o card.
2. **Mudar status sem arrastar:** em cada card, ação "Mover para…" (menu ou botões com as outras duas colunas), usando o mesmo `PATCH resident-tickets/{id}/status`. É o caminho principal no celular, onde as colunas ficam empilhadas e arrastar entre elas exige rolar.
3. Feedback igual ao de hoje: card desabilitado enquanto salva, toast de erro e `refetch` ao terminar.

## Critérios de Aceite
- [ ] No tablet (retrato e paisagem), toque longo pega o card e solta em outra coluna; status muda
- [ ] Rolagem da página e das colunas com o dedo continua normal (toque curto não arrasta)
- [ ] No celular, "Mover para…" muda o status sem arrastar
- [ ] Desktop: arrastar com o mouse sem regressão
- [ ] Teclado: card focável e movível (KeyboardSensor) ou pelo "Mover para…"
- [ ] Erro da API mostra toast e o card volta para a coluna original

## Fora do escopo
- Tela de detalhe do chamado e reordenação dentro da coluna.

## Riscos
- Toque longo pode conflitar com o menu de contexto/seleção de texto do navegador: aplicar `touch-action: none` só na alça/card arrastável ou `user-select: none` no card, e testar em iOS Safari e Chrome Android.

## Entrega (20/11/2026)
- **Web (web#179):** sensores mouse + toque longo (250 ms) + teclado; "Mover para:" em cada card; sem seleção de texto no toque longo. Só `src/app/resident-tickets/page.tsx`, sem API.
- **Validação local:** "Mover para" e arraste com mouse mudam o status; toque simulado — curto não arrasta, longo move; segurar o botão não arrasta. `tsc`/`eslint` limpos.
- **Falta:** teste em iPad/Safari e Android/Chrome reais e layout no celular.
