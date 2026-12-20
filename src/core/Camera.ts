import type Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, RENDER_HEIGHT, RENDER_SCALE, RENDER_WIDTH } from './Config';

/**
 * A câmera principal mostra o tamanho lógico (480×270) dentro do canvas de
 * renderização (960×540). Sem o zoom, o jogo apareceria com um quarto do
 * tamanho, no canto superior esquerdo. Chamar no `create()` de cada cena.
 *
 * O zoom do Phaser é centrado no meio da câmera: só o `setZoom` deixaria a
 * câmera mostrando o mundo de (240, 135) a (720, 405), e o menu ficaria
 * cortado no canto superior esquerdo. Por isso o `centerOn` centraliza a
 * câmera no meio do mundo lógico (240, 135), mostrando (0, 0) a (480, 270).
 */
export function setupLogicalCamera(scene: Phaser.Scene): void {
  const cam = scene.cameras.main;
  cam.setZoom(RENDER_SCALE);
  cam.centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
}

/**
 * Segunda câmera, só para o HUD (pacote 19).
 *
 * No Phaser 4, um objeto com `setScrollFactor(0)` não rola com a câmera,
 * mas continua sendo ampliado e girado junto com ela — por isso o HUD não
 * pode ficar na câmera principal quando ela tem zoom 2, segue o jogador,
 * treme e escurece na morte. Esta câmera não rola, não segue, não treme e
 * não sofre o `fadeOut` da morte: o HUD fica fixo e legível. Ela usa o
 * mesmo zoom 2, então o HUD continua nas coordenadas lógicas (480×270)
 * e nenhuma posição ou fonte precisa mudar.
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
  hudCam.setScroll(0, 0);
  return hudCam;
}
