# Interface (provisória)

Visual neutro e sem identidade própria: a identidade visual da interface é decisão em aberto.

## Telas

- **Menu principal** (`MenuScene`): "Jogar" (também liga a tela cheia e a trava horizontal) e
  "Efeitos: ligados/desligados" e "Volume" (mudo, baixo, médio, alto). Teclado: Enter ou Espaço.
- **HUD** (sempre acima do mundo): 5 corações de vida no canto superior esquerdo; FPS e
  contador de golpes do alvo de treino logo abaixo (a "info de teste" pode ser desligada);
  botão de pausa `||` e botão de tela cheia `[ ]` no canto superior direito; barra "CHEFE" e
  mensagens no topo, ao centro.
- **Pausa** (`PauseScene`, por cima do jogo pausado): Continuar, Efeitos, Volume, Info de teste e Sair
  para o menu. Abre pelo botão `||`, pela tecla ESC e **automaticamente quando o app perde o
  foco** (aba escondida ou janela sem foco). Ao voltar, os botões de toque são soltos para
  nenhum ficar "preso".
- **Conclusão** (`VictoryScene`): aparece 2,2 s depois de derrotar o chefe, com "Jogar de novo"
  (reinício limpo: dash bloqueado, checkpoints, porta e chefe como no começo) e "Menu principal".
- **Morte:** não há tela própria; é a tela preta com reinício (ver `GAMEPLAY_SYSTEMS.md`).

## Configurações

`src/core/Settings.ts`: `effects` (tremor e partículas), `debugHud` e `volume` (ver `AUDIO.md`). **Ficam só em memória:**
voltam ao padrão ao recarregar a página. Salvar é parte da persistência (Fase 7).

## Reinício da cena

A mesma instância de `GameScene` é reaproveitada ao reiniciar, então `init()` zera todo o estado.
**Todo campo novo com estado na cena precisa ser zerado em `init()`.**
