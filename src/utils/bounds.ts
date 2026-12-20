import type Phaser from 'phaser';
import type { Rect } from './geometry';

/** Retângulo (canto superior esquerdo) de um Rectangle com origem no centro. */
export const boundsOf = (o: Phaser.GameObjects.Rectangle): Rect => ({
    x: o.x - o.width / 2,
    y: o.y - o.height / 2,
    width: o.width,
    height: o.height,
});
