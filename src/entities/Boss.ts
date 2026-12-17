import type Phaser from 'phaser';
import { COLORS } from '../core/Config';
import { BOSS } from '../data/combat';
import { initialBossState, stepBoss } from '../systems/enemy/boss';
import type { Point } from '../systems/world/level';
import { Enemy } from './Enemy';

/** Chefe provisório: espera, avisa (amarelo), investe e descansa. Só age depois de `start()`. */
export class Boss extends Enemy {
  active = false;
  private state = initialBossState(BOSS);
  private readonly getTargetX: () => number;

  constructor(scene: Phaser.Scene, base: Point, getTargetX: () => number) {
    super(scene, base, {
      ...BOSS,
      width: 28,
      height: 36,
      color: COLORS.boss,
      gravity: true,
    });
    this.getTargetX = getTargetX;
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
    const r = stepBoss(this.state, this.box.x, this.getTargetX(), this.hpFraction, deltaMs, BOSS);
    this.state = r.state;
    this.body.setVelocityX(r.vx);
    this.box.setFillStyle(r.state.mode === 'telegraph' ? COLORS.alert : this.stats.color);
  }
}
