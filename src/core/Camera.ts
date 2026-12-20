import type Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, RENDER_HEIGHT, RENDER_SCALE, RENDER_WIDTH } from './Config';

/**
 * A câmera principal mostra o tamanho lógico (480×270) dentro do canvas de
 * renderização (960×540). Sem o zoom, o jogo apareceria com um quarto do
 * tamanho, no canto superior esquerdo. Chamar no `create()` de cada cena.
 *
 * O zoom do Phaser é centrado no meio da câmera, e o `centerOn` calcula o
 * scroll a partir da largura do viewport (960×540), não do tamanho lógico
 * e sem dividir pelo zoom: `centerOn(240, 135)` deixa o scroll em
 * (-240, -135), e é esse scroll que faz a câmera com zoom 2 mostrar o
 * mundo lógico de (0, 0) a (480, 270). Um `setScroll(0, 0)` aqui mostraria
 * o mundo de (240, 135) a (720, 405) — foi o menu cortado do pacote 18.3.
 */
export function setupLogicalCamera(scene: Phaser.Scene): void {
    const cam = scene.cameras.main;
    cam.setZoom(RENDER_SCALE);
    cam.centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
}

/**
 * Segunda câmera, só para o HUD (pacote 19, corrigida no 19.1).
 *
 * No Phaser 4, um objeto com `setScrollFactor(0)` não rola com a câmera,
 * mas continua sendo ampliado e girado junto com ela — por isso o HUD não
 * pode ficar na câmera principal quando ela tem zoom 2, segue o jogador,
 * treme e escurece na morte. Esta câmera não rola, não segue, não treme e
 * não sofre o `fadeOut` da morte: o HUD fica fixo e legível. Ela usa o
 * mesmo zoom 2, então o HUD continua nas coordenadas lógicas (480×270)
 * e nenhuma posição ou fonte precisa mudar.
 *
 * ATENÇÃO — o erro do pacote 19: o `setScrollFactor(0)` NÃO funciona numa
 * câmera com zoom 2. O zoom é aplicado em volta do centro do viewport, e
 * o objeto com fator 0 não recebe o scroll da câmera: ele renderiza em
 * `2 × posição − (480, 270)`, ou seja, deslocado para cima e para a
 * esquerda por metade do canvas. No vídeo do 19 os corações, o FPS, os
 * "golpes", a pausa e a tela cheia sumiram para fora da tela e os botões
 * de ataque/pulo apareceram no topo, e a lua e as estrelas do fundo
 * (também com fator 0) sumiram pelo mesmo motivo. A correção é centralizar
 * esta câmera com o mesmo `centerOn` da principal (scroll -240, -135) e
 * NÃO usar `setScrollFactor(0)` no HUD: com o fator padrão (1) e esta
 * câmera sempre centrada, o HUD renderiza em exatamente `2 × posição` e
 * nunca se move. O mesmo vale para o fundo com paralaxe: cada camada
 * precisa de um deslocamento próprio (ver `src/art/sceneryArt.ts`).
 *
 * Usar junto com dois `Layer`s na cena: a câmera principal ignora o
 * `hudLayer` e esta ignora o `worldLayer` (`Camera.ignore` aceita `Layer`
 * e esconde tudo que for adicionado a ela depois, inclusive objetos
 * criados durante o jogo, como as partículas). Sem o `ignore`, cada
 * câmera desenharia o mundo e o HUD — o mundo apareceria duas vezes, uma
 * delas parada no canto superior esquerdo.
 */
export function setupHudCamera(scene: Phaser.Scene): Phaser.Cameras.Scene2D.Camera {
    const hudCam = scene.cameras.add(0, 0, RENDER_WIDTH, RENDER_HEIGHT);
    hudCam.setName('hud');
    hudCam.setZoom(RENDER_SCALE);
    // Mesmo `centerOn` da câmera principal: sem ele o scroll fica (0, 0) e
    // o HUD renderiza deslocado (ver o comentário acima). Esta câmera nunca
    // segue nada, então o scroll fica sempre em (-240, -135) e o HUD fixo.
    hudCam.centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    return hudCam;
}
