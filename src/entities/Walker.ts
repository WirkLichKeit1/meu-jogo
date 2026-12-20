import type Phaser from 'phaser';
import { COLORS } from '../core/Config';
import { ENEMY_WALKER } from '../data/combat';
import { patrolDirection } from '../systems/enemy/patrol';
import type { Point } from '../systems/world/level';
import { Enemy } from './Enemy';

/** Patrulheiro provisório: anda de um lado para o outro. */
export class Walker extends Enemy {
    private dir: 1 | -1 = 1;

    constructor(scene: Phaser.Scene, base: Point) {
        super(
            scene,
            base,
            {
                ...ENEMY_WALKER,
                width: 14,
                height: 18,
                color: COLORS.enemy,
                gravity: true,
            },
            'walker-0',
        );
    }

    protected override frameTexture(): string {
        return Math.floor(this.scene.time.now / 180) % 2 === 0 ? 'walker-0' : 'walker-1';
    }

    protected think(): void {
        this.dir = patrolDirection(
            this.box.x,
            this.dir,
            this.start.x - ENEMY_WALKER.patrolRadius,
            this.start.x + ENEMY_WALKER.patrolRadius,
        );
        this.body.setVelocityX(this.dir * ENEMY_WALKER.speed);
    }
}
