import type Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, RENDER_SCALE } from './Config';

/**
 * Centraliza a câmera no meio do mundo lógico (240, 135). Com
 * `RENDER_SCALE = 1` o zoom é 1 e o `centerOn` só garante scroll (0, 0),
 * mostrando (0, 0) a (480, 270) — o menu e o HUD ficam exatamente como
 * eram antes do pacote 18. Chamar no `create()` de cada cena.
 *
 * O pacote 18 usou zoom 2 aqui e isso quebrou o HUD: objetos com
 * `setScrollFactor(0)` continuam sendo ampliados pela câmera no Phaser 4.
 * O zoom 2 foi revertido no pacote 18.5 em vez de refazer o HUD numa
 * segunda câmera; se a alta resolução voltar um dia, o HUD precisa de
 * câmera própria (ver `docs/ART_GUIDELINES.md`).
 */
export function setupLogicalCamera(scene: Phaser.Scene): void {
  const cam = scene.cameras.main;
  cam.setZoom(RENDER_SCALE);
  cam.centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
}
