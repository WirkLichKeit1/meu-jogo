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
- Lógica independente do Phaser em módulos puros, para testar com Vitest (próxima etapa).
- Dados de conteúdo (inimigos, itens, habilidades) em JSON/tipos separados.
- Criar pastas de sistemas só quando a fase em curso as usar.

## Estrutura atual

```
src/core/    Config, EventBus, criação do jogo
src/scenes/  Boot -> Menu -> Game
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
src/entities/     objetos de jogo com Phaser (Enemy, Walker, Chaser, Flyer)
src/data/levels/  fases em texto (ver docs/LEVEL_FORMAT.md)
```

Resolução lógica 480x270, escala FIT, pixel art ligado, 4 ponteiros ativos (multitoque).

## Mobile

`touch-action: none`, sem zoom, sem seleção, safe-area, tela cheia no primeiro toque.

## Qualidade (pacote 2)

`npm run check` roda, em ordem: tipos (`tsc6`), ESLint, Prettier (`--check`), Vitest e build.
Scripts: `lint`, `format`, `format:check`, `test`, `check`.
Testes ficam ao lado do código (`*.test.ts`) e cobrem lógica independente do Phaser.
Resultados e classificação de verificação: `docs/VERIFICATION_LOG.md`.

## Mundo e câmera (pacote 7)

A fase é lida de um arquivo de texto (`?raw` do Vite). A colisão usa retângulos estáticos de física
fundidos a partir dos tiles. A câmera segue o jogador, limitada ao tamanho da fase, com zona morta.
HUD e botões usam `setScrollFactor(0)`.
