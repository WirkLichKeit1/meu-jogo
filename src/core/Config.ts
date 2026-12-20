/** Tamanho lógico do jogo: física, mapa, HUD e câmeras usam estas unidades. */
export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 270;

/**
 * Escala de renderização: 2. O canvas é desenhado com este múltiplo do
 * tamanho lógico (960×540) e reduzido pelo navegador (modo FIT).
 *
 * Por que 2×, pesquisado no pacote 19 (guias oficiais do Phaser 4):
 * o Phaser 4 não tem opção de `resolution`, e a recomendação oficial para
 * imagem nítida em tela de alta densidade é "game size maior que o tamanho
 * do canvas na página, com o modo FIT" — o navegador reduz o canvas, e
 * cada pixel lógico é desenhado com mais de um pixel de tela. O `zoom` do
 * Scale Manager não serve aqui: ele só vale no modo NONE e o FIT o ignora.
 * O pacote 18 já tinha tentado o 2×, mas com o HUD na câmera principal —
 * e no Phaser 4 um objeto com `setScrollFactor(0)` não rola com a câmera,
 * mas continua sendo ampliado e girado junto com ela. A solução do pacote
 * 19 é a que a documentação recomenda: segunda câmera só para o HUD
 * (`setupHudCamera` em `src/core/Camera.ts`), com o mundo e o HUD em
 * `Layer`s separados (`worldLayer`/`hudLayer` na `GameScene`) e cada
 * câmera ignorando a camada do outro (`ignore`). O HUD continua nas
 * coordenadas lógicas (480×270) e a física, as hitboxes e o mapa não
 * mudam. O pacote 18.5 tinha revertido para 1× por falta dessa separação;
 * com ela, o 2× volta sem quebrar o HUD. Detalhe corrigido no pacote
 * 19.1: o `setScrollFactor(0)` NÃO serve numa câmera com zoom 2 (o objeto
 * renderiza em `2 × posição − (480, 270)`), então o HUD usa o fator
 * padrão (1) com a câmera do HUD centrada, e cada camada de paralaxe do
 * fundo tem um deslocamento próprio (ver `src/art/sceneryArt.ts`).
 */
export const RENDER_SCALE = 2;
export const RENDER_WIDTH = GAME_WIDTH * RENDER_SCALE;
export const RENDER_HEIGHT = GAME_HEIGHT * RENDER_SCALE;

export const SCENES = {
    boot: 'BootScene',
    menu: 'MenuScene',
    game: 'GameScene',
    pause: 'PauseScene',
    victory: 'VictoryScene',
} as const;

export const COLORS = {
    background: 0x0b0d12,
    ground: 0x3a4256,
    player: 0xe8c872,
    dash: 0xffffff,
    dummy: 0xc4574f,
    enemy: 0xd98a3d,
    chaser: 0x9b6bd1,
    flyer: 0x4fb3a5,
    alert: 0xf2e46b,
    heart: 0xd9546a,
    heartEmpty: 0x3a4256,
    uiButton: 0x3a4256,
    uiButtonActive: 0x58627a,
    boss: 0xb5362b,
    bossTired: 0x7d4a45,
    door: 0xb07a3a,
    arena: 0x1d1317,
    checkpoint: 0x6bd18a,
    checkpointOff: 0x5a6378,
    pickup: 0xf2e46b,
    hitbox: 0xffffff,
    button: 0xffffff,
    text: '#e6e9f0',
} as const;
