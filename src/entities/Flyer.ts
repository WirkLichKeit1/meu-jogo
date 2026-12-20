import type Phaser from 'phaser';
import { COLORS } from '../core/Config';
import { ENEMY_FLYER } from '../data/combat';
import { flyerTarget } from '../systems/enemy/flyer';
import type { Point } from '../systems/world/level';
import { Enemy } from './Enemy';

/** Voador provisório: sem gravidade, oscila ao redor do ponto inicial. */
export class Flyer extends Enemy {
    constructor(scene: Phaser.Scene, base: Point) {
        super(
            scene,
            base,
            {
                ...ENEMY_FLYER,
                width: 16,
                height: 12,
                color: COLORS.flyer,
                gravity: false,
            },
            'flyer-0',
        );
    }

    protected override frameTexture(): string {
        return Math.floor(this.scene.time.now / 200) % 2 === 0 ? 'flyer-0' : 'flyer-1';
    }

    protected think(): void {
        const t = flyerTarget(this.scene.time.now, this.start, ENEMY_FLYER);
        const gain = ENEMY_FLYER.followGain;
        this.body.setVelocity((t.x - this.box.x) * gain, (t.y - this.box.y) * gain);
    }
}
