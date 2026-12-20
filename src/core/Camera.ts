import type Phaser from 'phaser';
import { RENDER_SCALE } from './Config';

/**
 * A câmera mostra o tamanho lógico (480×270) dentro do canvas de
 * renderização (960×540). Sem o zoom, o jogo apareceria com um quarto do
 * tamanho, no canto superior esquerdo. Chamar no `create()` de cada cena.
 */
export function setupLogicalCamera(scene: Phaser.Scene): void {
  scene.cameras.main.setZoom(RENDER_SCALE);
}
