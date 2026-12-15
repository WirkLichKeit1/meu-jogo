import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../core/Config';
import { toggleFullscreen } from '../core/Display';
import { PLAYER_ATTACK } from '../data/attack';
import { PLAYER_MOVEMENT } from '../data/player';
import { attackHitbox, initialAttackState, stepAttack } from '../systems/player/attack';
import { initialMovementState, stepMovement } from '../systems/player/movement';
import { rectsOverlap, type Rect } from '../utils/geometry';

type ButtonKey = 'left' | 'right' | 'jump' | 'dash' | 'attack';
type Hold = { left: boolean; right: boolean; jump: boolean };

const DUMMY: Rect = { x: 412, y: GAME_HEIGHT - 40 - 32, width: 16, height: 32 };

/** Cena de teste: movimentação, dash e um golpe provisório contra um alvo de treino. */
export class GameScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle;
  private hitboxView!: Phaser.GameObjects.Rectangle;
  private dummy!: Phaser.GameObjects.Rectangle;
  private dummyText!: Phaser.GameObjects.Text;
  private dummyHits = 0;
  private dummyLastSwing = 0;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private dashKeys: Phaser.Input.Keyboard.Key[] = [];
  private attackKeys: Phaser.Input.Keyboard.Key[] = [];
  private fpsText!: Phaser.GameObjects.Text;
  private hold: Hold = { left: false, right: false, jump: false };
  private jumpQueued = false;
  private dashQueued = false;
  private attackQueued = false;
  private motion = initialMovementState();
  private attack = initialAttackState();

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
    this.dummyText = this.add
      .text(DUMMY.x + DUMMY.width / 2, DUMMY.y - 12, 'golpes: 0', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: COLORS.text,
      })
      .setOrigin(0.5);

    this.player = this.add.rectangle(60, 100, 14, 22, COLORS.player);
    this.physics.add.existing(this.player);
    this.body2().setCollideWorldBounds(true);
    this.hitboxView = this.add.rectangle(0, 0, 1, 1, COLORS.hitbox, 0.35).setVisible(false);

    for (const solid of solids) {
      this.physics.add.existing(solid, true);
      this.physics.add.collider(this.player, solid);
    }

    this.cursors = this.input.keyboard?.createCursorKeys();
    const codes = Phaser.Input.Keyboard.KeyCodes;
    this.dashKeys = this.addKeys([codes.X, codes.SHIFT]);
    this.attackKeys = this.addKeys([codes.Z, codes.C]);
    this.createTouchButtons();
    this.createFullscreenButton();

    this.fpsText = this.add
      .text(6, 4, '', { fontFamily: 'monospace', fontSize: '10px', color: COLORS.text })
      .setScrollFactor(0);
  }

  update(_time: number, delta: number): void {
    const body = this.body2();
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

    this.attack = stepAttack(this.attack, attackPressed, delta, PLAYER_ATTACK);
    this.updateAttack();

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

    if (this.dummyLastSwing === this.attack.swingId || !rectsOverlap(hb, DUMMY)) return;
    this.dummyLastSwing = this.attack.swingId;
    this.dummyHits += 1;
    this.dummyText.setText(`golpes: ${this.dummyHits}`);
    this.dummy.setFillStyle(COLORS.dash);
    this.time.delayedCall(90, () => this.dummy.setFillStyle(COLORS.dummy));
  }

  private body2(): Phaser.Physics.Arcade.Body {
    return this.player.body as Phaser.Physics.Arcade.Body;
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
