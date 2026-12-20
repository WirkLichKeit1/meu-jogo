# Arquitetura técnica

## Stack (versões fixadas, validadas no Termux / Moto G54, Android 15, ARM64)

- Phaser 4.3.0 (Arcade Physics)
- Vite 8.4.2
- TypeScript 6.0.x via alias `@typescript/typescript6` (executável `tsc6`)
- Node 24.23.0 / npm 12.2.3 no Termux

### Por que TypeScript 6 e não 7

O TypeScript 7 é compilador nativo e não instalou binário para android-arm64 no Termux
(erro "Unable to resolve @typescript/typescript-android-arm64"). O TS 6 é JavaScript puro.
Reavaliar quando houver suporte.

## Regras

- Versões exatas (`.npmrc` com save-exact) e `package-lock.json` versionado.
- Lógica independente do Phaser em módulos puros, testada com Vitest (141 testes).
- Dados de conteúdo (inimigos, itens, habilidades) em JSON/tipos separados.
- Criar pastas de sistemas só quando a fase em curso as usar.

## Estrutura atual

```
src/core/    Config, EventBus, criação do jogo, câmeras (Camera.ts) e tela cheia (Display.ts)
src/scenes/  Boot -> Menu -> Game (+ Pause, Victory)
src/systems/ lógica de jogo sem Phaser (player/movement)
src/data/    parâmetros de conteúdo (player)
src/utils/   funções puras
src/systems/world/ leitura de mapas em texto e fusão de tiles
src/systems/progress/ habilidades desbloqueáveis
src/systems/ui/   lógica pura da interface (corações)
src/ui/           componentes de menu (botão provisório)
src/audio/        sons sintetizados (Web Audio) e volume
src/core/Settings.ts preferências do jogador (em memória)
src/effects/      pausa no acerto, tremor e partículas (Phaser)
src/entities/     objetos de jogo com Phaser (Enemy, Walker, Chaser, Flyer, Boss)
src/art/          arte vetorial gerada por código (paleta, jogador, inimigos, cenário, texturas)
src/data/levels/  fases em texto (ver docs/LEVEL_FORMAT.md)
```

Resolução lógica 480×270, renderização 960×540 (2×, pacote 19), escala FIT,
pixelArt desligado (arte vetorial, não pixel art), 4 ponteiros ativos (multitoque).

## Mobile

`touch-action: none`, sem zoom, sem seleção, safe-area, tela cheia no primeiro toque.

## Qualidade (pacote 2)

`npm run check` roda, em ordem: tipos (`tsc6`), ESLint, Prettier (`--check`), Vitest e build.
Scripts: `lint`, `format`, `format:check`, `test`, `check`.
Testes ficam ao lado do código (`*.test.ts`) e cobrem lógica independente do Phaser.
Resultados e classificação de verificação: `docs/VERIFICATION_LOG.md`.

## Mundo e câmera (pacote 7, renderização 2× no pacote 19, correção no 19.1)

A fase é lida de um arquivo de texto (`?raw` do Vite). A colisão usa retângulos estáticos de física
fundidos a partir dos tiles. A câmera segue o jogador, limitada ao tamanho da fase, com zona morta.
A câmera principal tem zoom 2 e é centralizada com `centerOn(240, 135)` — o `centerOn` calcula o
scroll a partir da largura do viewport (960×540), então o scroll fica em (-240, -135) e a câmera
mostra o mundo lógico de (0, 0) a (480, 270) (ver `src/core/Camera.ts`).
O HUD fica numa segunda câmera (`setupHudCamera`), também com zoom 2 e o mesmo `centerOn`, com o
mundo e o HUD em `Layer`s separados e cada câmera ignorando a camada da outra. O HUD NÃO usa
`setScrollFactor(0)`: com zoom 2, um objeto com fator 0 renderiza em `2 × posição − (480, 270)`,
deslocado para fora da tela — foi o bug do pacote 19, corrigido no 19.1 (o HUD usa o fator padrão
1 e a câmera do HUD centrada). O fundo com paralaxe também precisa de deslocamento próprio por
camada (`PARALLAX_SHIFT` em `src/art/sceneryArt.ts`), pelo mesmo motivo.
