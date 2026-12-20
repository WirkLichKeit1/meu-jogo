import type Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, RENDER_SCALE } from './Config';

/**
 * A câmera mostra o tamanho lógico (480×270) dentro do canvas de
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
