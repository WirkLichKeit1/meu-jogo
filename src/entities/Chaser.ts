import type Phaser from 'phaser';
import { COLORS } from '../core/Config';
import { ENEMY_CHASER } from '../data/combat';
import { initialChaserState, stepChaser, type ChaserTarget } from '../systems/enemy/chaser';
import type { Point } from '../systems/world/level';
import { Enemy } from './Enemy';

/** Perseguidor provisório: avisa (fica amarelo), persegue e volta para casa. */
export class Chaser extends Enemy {
    private state = initialChaserState();
    private readonly getTarget: () => ChaserTarget;

    constructor(scene: Phaser.Scene, base: Point, getTarget: () => ChaserTarget) {
        super(
            scene,
            base,
            {
                ...ENEMY_CHASER,
                width: 14,
                height: 20,
                color: COLORS.chaser,
                gravity: true,
            },
            'chaser-0',
        );
        this.getTarget = getTarget;
    }

    protected override frameTexture(): string {
        // Defesa extra: durante a construção da base, `state` ainda não existe.
        if (this.state?.mode === 'alert') return 'chaser-alert';
        return Math.floor(this.scene.time.now / 180) % 2 === 0 ? 'chaser-0' : 'chaser-1';
    }

    protected think(deltaMs: number): void {
        const r = stepChaser(
            this.state,
            { x: this.box.x, y: this.box.y },
            this.getTarget(),
            this.start.x,
            deltaMs,
            ENEMY_CHASER,
        );
        this.state = r.state;
        this.body.setVelocityX(r.vx);
        this.box.setFillStyle(r.state.mode === 'alert' ? COLORS.alert : this.stats.color);
    }
}
