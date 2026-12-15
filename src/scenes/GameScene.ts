import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../core/Config';
import { toggleFullscreen } from '../core/Display';
import { PLAYER_ATTACK } from '../data/attack';
import {
  ENEMY_WALKER,
  PLAYER_ATTACK_DAMAGE,
  PLAYER_HEALTH,
  PLAYER_KNOCKBACK,
} from '../data/combat';
import { PLAYER_MOVEMENT } from '../data/player';
import { createHealth, isDead, takeDamage, tickHealth } from '../systems/combat/health';
import { knockbackVelocity } from '../systems/combat/knockback';
import { patrolDirection } from '../systems/enemy/patrol';
import { attackHitbox, initialAttackState, stepAttack } from '../systems/player/attack';
import { initialMovementState, stepMovement } from '../systems/player/movement';
import { rectsOverlap, type Rect } from '../utils/geometry';

type ButtonKey = 'left' | 'right' | 'jump' | 'dash' | 'attack';
type Hold = { left: boolean; right: boolean; jump: boolean };
type Box = Phaser.GameObjects.Rectangle;

const PLAYER_START = { x: 60, y: 100 };
const ENEMY_START = { x: 200, y: 200 };
const DUMMY: Rect = { x: 262, y: GAME_HEIGHT - 40 - 32, width: 16, height: 32 };

const boundsOf = (o: Box): Rect => ({
  x: o.x - o.width / 2,
  y: o.y - o.height / 2,
  width: o.width,
  height: o.height,
});

/** Cena de teste: movimentação, dash, golpe provisório, alvo de treino e um inimigo. */
export class GameScene extends Phaser.Scene {
  private player!: Box;
  private enemy!: Box;
  private dummy!: Box;
  private hitboxView!: Box;
  private dummyText!: Phaser.GameObjects.Text;
  private lifeText!: Phaser.GameObjects.Text;
  private fpsText!: Phaser.GameObjects.Text;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private dashKeys: Phaser.Input.Keyboard.Key[] = [];
  private attackKeys: Phaser.Input.Keyboard.Key[] = [];
  private hold: Hold = { left: false, right: false, jump: false };
  private jumpQueued = false;
  private dashQueued = false;
  private attackQueued = false;
  private motion = initialMovementState();
  private attack = initialAttackState();
  private playerHealth = createHealth(PLAYER_HEALTH.maxHp);
  private enemyHealth = createHealth(ENEMY_WALKER.hp);
  private enemyDir: 1 | -1 = 1;
  private enemyAlive = true;
  private enemyLastSwing = 0;
  private dummyHits = 0;
  private dummyLastSwing = 0;

  constructor() {
    super(SCENES.game);
  }

  create(): void {
    const solids = [
      this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 20, GAME_WIDTH, 40, COLORS.ground),
      this.add.rectangle(210, 190, 90, 10, COLORS.ground),
      this.add.rectangle(340, 150, 90, 10, COLORS.ground),
    ];

    this.dummy = this.add.rectangle(
      DUMMY.x + DUMMY.width / 2,
      DUMMY.y + DUMMY.height / 2,
      DUMMY.width,
      DUMMY.height,
      COLORS.dummy,
    );
    this.enemy = this.add.rectangle(ENEMY_START.x, ENEMY_START.y, 14, 18, COLORS.enemy);
    this.player = this.add.rectangle(PLAYER_START.x, PLAYER_START.y, 14, 22, COLORS.player);
    this.hitboxView = this.add.rectangle(0, 0, 1, 1, COLORS.hitbox, 0.35).setVisible(false);

    for (const body of [this.player, this.enemy]) {
      this.physics.add.existing(body);
      (body.body as Phaser.Physics.Arcade.Body).setCollideWorldBounds(true);
    }
    for (const solid of solids) {
      this.physics.add.existing(solid, true);
      this.physics.add.collider(this.player, solid);
      this.physics.add.collider(this.enemy, solid);
    }

    this.cursors = this.input.keyboard?.createCursorKeys();
    const codes = Phaser.Input.Keyboard.KeyCodes;
    this.dashKeys = this.addKeys([codes.X, codes.SHIFT]);
    this.attackKeys = this.addKeys([codes.Z, codes.C]);
    this.createTouchButtons();
    this.createFullscreenButton();

    const hud = { fontFamily: 'monospace', fontSize: '10px', color: COLORS.text };
    this.fpsText = this.add.text(6, 4, '', hud).setScrollFactor(0);
    this.dummyText = this.add.text(6, 16, 'golpes: 0', hud).setScrollFactor(0);
    this.lifeText = this.add.text(6, 28, '', hud).setScrollFactor(0);
  }

  update(_time: number, delta: number): void {
    this.playerHealth = tickHealth(this.playerHealth, delta);
    this.enemyHealth = tickHealth(this.enemyHealth, delta);
    const stunned = this.playerHealth.stunMs > 0;

    const body = this.body2(this.player);
    const k = this.cursors;
    const left = this.hold.left || !!k?.left.isDown;
    const right = this.hold.right || !!k?.right.isDown;
    const jumpHeld = this.hold.jump || !!k?.up.isDown || !!k?.space.isDown;
    const keyJump =
      !!k && (Phaser.Input.Keyboard.JustDown(k.up) || Phaser.Input.Keyboard.JustDown(k.space));
    const jumpPressed = this.jumpQueued || keyJump;
    const dashPressed = this.dashQueued || this.anyJustDown(this.dashKeys);
    const attackPressed = this.attackQueued || this.anyJustDown(this.attackKeys);
    this.jumpQueued = false;
    this.dashQueued = false;
    this.attackQueued = false;

    if (stunned) {
      body.setAllowGravity(true);
    } else {
      const result = stepMovement(
        this.motion,
        { moveX: (right ? 1 : 0) - (left ? 1 : 0), jumpHeld, jumpPressed, dashPressed },
        { vx: body.velocity.x, vy: body.velocity.y, onGround: body.blocked.down },
        delta,
        PLAYER_MOVEMENT,
      );
      this.motion = result.state;
      body.setAllowGravity(!result.ignoreGravity);
      body.setVelocity(result.vx, result.vy);
      this.player.setFillStyle(result.ignoreGravity ? COLORS.dash : COLORS.player);
    }

    this.attack = stepAttack(this.attack, attackPressed && !stunned, delta, PLAYER_ATTACK);
    this.updateAttack();
    this.updateEnemy();
    this.checkContactDamage();

    const blink = this.playerHealth.invulnMs > 0 && Math.floor(this.playerHealth.invulnMs / 80) % 2;
    this.player.setAlpha(blink ? 0.35 : 1);
    this.lifeText.setText(`vida: ${this.playerHealth.hp}`);
    this.fpsText.setText(`${Math.round(this.game.loop.actualFps)} FPS`);
  }

  private updateAttack(): void {
    if (this.attack.phase !== 'active') {
      this.hitboxView.setVisible(false);
      return;
    }
    const hb = attackHitbox(
      this.player.x,
      this.player.y,
      this.motion.facing,
      this.player.width,
      PLAYER_ATTACK,
    );
    this.hitboxView
      .setPosition(hb.x + hb.width / 2, hb.y + hb.height / 2)
      .setSize(hb.width, hb.height)
      .setVisible(true);

    const swing = this.attack.swingId;
    if (this.dummyLastSwing !== swing && rectsOverlap(hb, DUMMY)) {
      this.dummyLastSwing = swing;
      this.dummyHits += 1;
      this.dummyText.setText(`golpes: ${this.dummyHits}`);
      this.flash(this.dummy, COLORS.dummy);
    }
    if (
      this.enemyAlive &&
      this.enemyLastSwing !== swing &&
      rectsOverlap(hb, boundsOf(this.enemy))
    ) {
      this.enemyLastSwing = swing;
      this.hurtEnemy();
    }
  }

  private hurtEnemy(): void {
    const r = takeDamage(this.enemyHealth, PLAYER_ATTACK_DAMAGE, {
      invulnMs: 0,
      stunMs: ENEMY_WALKER.stunMs,
    });
    this.enemyHealth = r.health;
    this.flash(this.enemy, COLORS.enemy);
    const dir = this.enemy.x >= this.player.x ? 1 : -1;
    this.body2(this.enemy).setVelocityX(dir * ENEMY_WALKER.knockbackX);

    if (!isDead(this.enemyHealth)) return;
    this.enemyAlive = false;
    this.enemy.setVisible(false);
    this.body2(this.enemy).enable = false;
    this.time.delayedCall(ENEMY_WALKER.respawnMs, () => {
      this.enemyHealth = createHealth(ENEMY_WALKER.hp);
      this.body2(this.enemy).enable = true;
      this.body2(this.enemy).reset(ENEMY_START.x, ENEMY_START.y);
      this.enemy.setVisible(true);
      this.enemyAlive = true;
    });
  }

  private updateEnemy(): void {
    if (!this.enemyAlive || this.enemyHealth.stunMs > 0) return;
    this.enemyDir = patrolDirection(
      this.enemy.x,
      this.enemyDir,
      ENEMY_WALKER.patrolMinX,
      ENEMY_WALKER.patrolMaxX,
    );
    this.body2(this.enemy).setVelocityX(this.enemyDir * ENEMY_WALKER.speed);
  }

  private checkContactDamage(): void {
    if (!this.enemyAlive || !rectsOverlap(boundsOf(this.player), boundsOf(this.enemy))) return;
    const r = takeDamage(this.playerHealth, ENEMY_WALKER.contactDamage, PLAYER_HEALTH.hit);
    if (!r.applied) return;
    this.playerHealth = r.health;
    const kb = knockbackVelocity(
      this.enemy.x,
      this.player.x,
      PLAYER_KNOCKBACK.speedX,
      PLAYER_KNOCKBACK.speedY,
    );
    this.body2(this.player).setVelocity(kb.vx, kb.vy);
    this.motion = { ...this.motion, dashMs: 0, jumping: false };
    if (isDead(this.playerHealth)) this.respawnPlayer();
  }

  private respawnPlayer(): void {
    this.playerHealth = createHealth(PLAYER_HEALTH.maxHp);
    this.motion = initialMovementState();
    this.attack = initialAttackState();
    this.body2(this.player).reset(PLAYER_START.x, PLAYER_START.y);
  }

  private flash(target: Box, base: number): void {
    target.setFillStyle(COLORS.dash);
    this.time.delayedCall(90, () => target.setFillStyle(base));
  }

  private body2(obj: Box): Phaser.Physics.Arcade.Body {
    return obj.body as Phaser.Physics.Arcade.Body;
  }

  private addKeys(codes: number[]): Phaser.Input.Keyboard.Key[] {
    return codes
      .map((code) => this.input.keyboard?.addKey(code))
      .filter((key): key is Phaser.Input.Keyboard.Key => key !== undefined);
  }

  private anyJustDown(keys: Phaser.Input.Keyboard.Key[]): boolean {
    return keys.some((key) => Phaser.Input.Keyboard.JustDown(key));
  }

  private createTouchButtons(): void {
    const y = GAME_HEIGHT - 34;
    this.makeButton(36, y, '<', 'left');
    this.makeButton(92, y, '>', 'right');
    this.makeButton(GAME_WIDTH - 40, y, '^', 'jump');
    this.makeButton(GAME_WIDTH - 96, y, '>>', 'dash');
    this.makeButton(GAME_WIDTH - 68, y - 50, '*', 'attack');
  }

  private createFullscreenButton(): void {
    const x = GAME_WIDTH - 22;
    const y = 22;
    const btn = this.add
      .rectangle(x, y, 28, 28, COLORS.button, 0.18)
      .setScrollFactor(0)
      .setInteractive();
    this.add
      .text(x, y, '[ ]', { fontFamily: 'monospace', fontSize: '12px', color: COLORS.text })
      .setOrigin(0.5)
      .setScrollFactor(0);
    btn.on('pointerup', () => toggleFullscreen(this.scale));
  }

  private makeButton(x: number, y: number, label: string, key: ButtonKey): void {
    const btn = this.add
      .rectangle(x, y, 44, 44, COLORS.button, 0.18)
      .setScrollFactor(0)
      .setInteractive();
    this.add
      .text(x, y, label, { fontFamily: 'monospace', fontSize: '20px', color: COLORS.text })
      .setOrigin(0.5)
      .setScrollFactor(0);
    const set = (pressed: boolean) => () => {
      if (key === 'dash') {
        if (pressed) this.dashQueued = true;
      } else if (key === 'attack') {
        if (pressed) this.attackQueued = true;
      } else {
        this.hold[key] = pressed;
        if (pressed && key === 'jump') this.jumpQueued = true;
      }
      btn.setFillStyle(COLORS.button, pressed ? 0.4 : 0.18);
    };
    btn.on('pointerdown', set(true));
    btn.on('pointerup', set(false));
    btn.on('pointerout', set(false));
  }
}
