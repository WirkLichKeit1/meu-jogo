import type Phaser from 'phaser';
import { COLORS } from '../core/Config';
import { ENEMY_CHASER } from '../data/combat';
import { initialChaserState, stepChaser } from '../systems/enemy/chaser';
import type { Point } from '../systems/world/level';
import { Enemy } from './Enemy';

/** Perseguidor provisório: avisa (fica amarelo), persegue e volta para casa. */
export class Chaser extends Enemy {
  private state = initialChaserState();
  private readonly getPlayerX: () => number;

  constructor(scene: Phaser.Scene, base: Point, getPlayerX: () => number) {
    super(scene, base, {
      ...ENEMY_CHASER,
      width: 14,
      height: 20,
      color: COLORS.chaser,
      gravity: true,
    });
    this.getPlayerX = getPlayerX;
  }

  protected think(deltaMs: number): void {
    const r = stepChaser(
      this.state,
      this.box.x,
      this.getPlayerX(),
      this.start.x,
      deltaMs,
      ENEMY_CHASER,
    );
    this.state = r.state;
    this.body.setVelocityX(r.vx);
    this.box.setFillStyle(r.state.mode === 'alert' ? COLORS.alert : this.stats.color);
  }
}
