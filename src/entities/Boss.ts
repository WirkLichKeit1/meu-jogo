import type Phaser from 'phaser';
import { COLORS } from '../core/Config';
import { BOSS } from '../data/combat';
import { playSound } from '../audio/audio';
import { initialBossState, isDangerous, stepBoss } from '../systems/enemy/boss';
import type { Point } from '../systems/world/level';
import { Enemy } from './Enemy';

/** Chefe provisório: espera, avisa (amarelo), investe e descansa. Só age depois de `start()`. */
export class Boss extends Enemy {
    active = false;
    private state = initialBossState(BOSS);
    private readonly getTargetX: () => number;

    constructor(scene: Phaser.Scene, base: Point, getTargetX: () => number) {
        super(
            scene,
            base,
            {
                ...BOSS,
                width: 24,
                height: 30,
                color: COLORS.boss,
                gravity: true,
            },
            'boss-idle',
        );
        this.getTargetX = getTargetX;
    }

    protected override frameTexture(): string {
        // Defesa extra: durante a construção da base, `state` ainda não existe.
        return this.state ? `boss-${this.state.mode}` : 'boss-idle';
    }

    override get contactDamage(): number {
        return isDangerous(this.state) ? BOSS.contactDamage : 0;
    }

    engage(): void {
        this.active = true;
        this.state = initialBossState(BOSS);
    }

    override reset(): void {
        super.reset();
        this.active = false;
        this.state = initialBossState(BOSS);
    }

    protected think(deltaMs: number): void {
        if (!this.active) return;
        const r = stepBoss(
            this.state,
            this.box.x,
            this.getTargetX(),
            this.hpFraction,
            deltaMs,
            BOSS,
        );
        const previous = this.state.mode;
        this.state = r.state;
        this.body.setVelocityX(r.vx);
        const mode = r.state.mode;
        if (mode !== previous) {
            if (mode === 'telegraph') playSound('bossAlert');
            else if (mode === 'charge') playSound('bossCharge');
        }
        // amarelo: vai investir; opaco: cansado, é a hora de atacar
        this.box.setFillStyle(
            mode === 'telegraph'
                ? COLORS.alert
                : mode === 'recover'
                  ? COLORS.bossTired
                  : this.stats.color,
        );
    }
}
