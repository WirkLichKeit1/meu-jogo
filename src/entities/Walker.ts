import type Phaser from 'phaser';
import { COLORS } from '../core/Config';
import { ENEMY_WALKER, PLAYER_ATTACK_DAMAGE } from '../data/combat';
import { createHealth, isDead, takeDamage, tickHealth } from '../systems/combat/health';
import { patrolDirection } from '../systems/enemy/patrol';
import type { Point } from '../systems/world/level';

/** Inimigo patrulheiro provisório. `start` é o centro do corpo. */
export class Walker {
  readonly box: Phaser.GameObjects.Rectangle;
  alive = true;
  lastSwing = 0;
  private health = createHealth(ENEMY_WALKER.hp);
  private dir: 1 | -1 = 1;
  private readonly scene: Phaser.Scene;
  private readonly start: Point;

  constructor(scene: Phaser.Scene, start: Point) {
    this.scene = scene;
    this.start = start;
    this.box = scene.add.rectangle(start.x, start.y, 14, 18, COLORS.enemy);
    scene.physics.add.existing(this.box);
    this.body.setCollideWorldBounds(true);
  }

  private get body(): Phaser.Physics.Arcade.Body {
    return this.box.body as Phaser.Physics.Arcade.Body;
  }

  update(deltaMs: number): void {
    this.health = tickHealth(this.health, deltaMs);
    if (!this.alive || this.health.stunMs > 0) return;
    this.dir = patrolDirection(
      this.box.x,
      this.dir,
      this.start.x - ENEMY_WALKER.patrolRadius,
      this.start.x + ENEMY_WALKER.patrolRadius,
    );
    this.body.setVelocityX(this.dir * ENEMY_WALKER.speed);
  }

  hurt(playerX: number): void {
    const r = takeDamage(this.health, PLAYER_ATTACK_DAMAGE, {
      invulnMs: 0,
      stunMs: ENEMY_WALKER.stunMs,
    });
    this.health = r.health;
    this.box.setFillStyle(COLORS.dash);
    this.scene.time.delayedCall(90, () => this.box.setFillStyle(COLORS.enemy));
    this.body.setVelocityX((this.box.x >= playerX ? 1 : -1) * ENEMY_WALKER.knockbackX);

    if (!isDead(this.health)) return;
    this.alive = false;
    this.box.setVisible(false);
    this.body.enable = false;
    this.scene.time.delayedCall(ENEMY_WALKER.respawnMs, () => this.respawn());
  }

  private respawn(): void {
    this.health = createHealth(ENEMY_WALKER.hp);
    this.body.enable = true;
    this.body.reset(this.start.x, this.start.y);
    this.box.setVisible(true);
    this.alive = true;
  }
}
