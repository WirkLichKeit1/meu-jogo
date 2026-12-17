import type Phaser from 'phaser';
import { COLORS } from '../core/Config';
import { createHealth, isDead, takeDamage, tickHealth } from '../systems/combat/health';
import type { Point } from '../systems/world/level';
import { PLAYER_ATTACK_DAMAGE } from '../data/combat';

export interface EnemyStats {
  hp: number;
  width: number;
  height: number;
  color: number;
  stunMs: number;
  knockbackX: number;
  /** `null`: não reaparece sozinho (chefe). */
  respawnMs: number | null;
  contactDamage: number;
  gravity: boolean;
}

/** Base dos inimigos provisórios: vida, dano, knockback, atordoamento e reaparecimento. */
export abstract class Enemy {
  readonly box: Phaser.GameObjects.Rectangle;
  readonly color: number;
  alive = true;
  lastSwing = 0;
  protected health;
  protected readonly scene: Phaser.Scene;
  protected readonly stats: EnemyStats;
  /** Centro do corpo na posição inicial. */
  protected readonly start: Point;

  /** `base` é o centro da base do tile marcado no mapa. */
  constructor(scene: Phaser.Scene, base: Point, stats: EnemyStats) {
    this.scene = scene;
    this.stats = stats;
    this.color = stats.color;
    this.health = createHealth(stats.hp);
    this.start = { x: base.x, y: base.y - stats.height / 2 };
    this.box = scene.add.rectangle(
      this.start.x,
      this.start.y,
      stats.width,
      stats.height,
      stats.color,
    );
    scene.physics.add.existing(this.box);
    this.body.setCollideWorldBounds(true);
    this.body.setAllowGravity(stats.gravity);
  }

  /** Dano ao encostar no jogador; subclasses podem zerar em certos momentos. */
  get contactDamage(): number {
    return this.stats.contactDamage;
  }

  protected get body(): Phaser.Physics.Arcade.Body {
    return this.box.body as Phaser.Physics.Arcade.Body;
  }

  /** Comportamento próprio; só roda se estiver vivo e sem atordoamento. */
  protected abstract think(deltaMs: number): void;

  /** Fração de vida restante (0 a 1). */
  get hpFraction(): number {
    return this.health.hp / this.health.maxHp;
  }

  update(deltaMs: number): void {
    this.health = tickHealth(this.health, deltaMs);
    if (!this.alive || this.health.stunMs > 0) return;
    this.think(deltaMs);
  }

  /** Devolve `killed` se o golpe derrotou o inimigo. */
  hurt(playerX: number): 'hit' | 'killed' {
    const r = takeDamage(this.health, PLAYER_ATTACK_DAMAGE, {
      invulnMs: 0,
      stunMs: this.stats.stunMs,
    });
    this.health = r.health;
    this.box.setFillStyle(COLORS.dash);
    this.scene.time.delayedCall(90, () => this.box.setFillStyle(this.stats.color));
    this.body.setVelocityX((this.box.x >= playerX ? 1 : -1) * this.stats.knockbackX);
    if (!this.stats.gravity) this.body.setVelocityY(0);

    if (!isDead(this.health)) return 'hit';
    this.alive = false;
    this.box.setVisible(false);
    this.body.enable = false;
    if (this.stats.respawnMs !== null) {
      this.scene.time.delayedCall(this.stats.respawnMs, () => this.reset());
    }
    return 'killed';
  }

  /** Volta ao estado inicial: vida cheia, na posição de origem, vivo. */
  reset(): void {
    this.health = createHealth(this.stats.hp);
    this.body.enable = true;
    this.body.reset(this.start.x, this.start.y);
    this.box.setFillStyle(this.stats.color);
    this.box.setVisible(true);
    this.alive = true;
  }
}
