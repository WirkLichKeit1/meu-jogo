import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../core/Config';
import { toggleFullscreen } from '../core/Display';
import { PLAYER_MOVEMENT } from '../data/player';
import { initialMovementState, stepMovement } from '../systems/player/movement';

type ButtonKey = 'left' | 'right' | 'jump' | 'dash';
type Hold = { left: boolean; right: boolean; jump: boolean };

/** Cena de teste da Fase 2: movimentação sobre chão e plataformas. */
export class GameScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private dashKeys: Phaser.Input.Keyboard.Key[] = [];
  private fpsText!: Phaser.GameObjects.Text;
  private hold: Hold = { left: false, right: false, jump: false };
  private jumpQueued = false;
  private dashQueued = false;
  private motion = initialMovementState();

  constructor() {
    super(SCENES.game);
  }

  create(): void {
    const solids = [
      this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 20, GAME_WIDTH, 40, COLORS.ground),
      this.add.rectangle(210, 190, 90, 10, COLORS.ground),
      this.add.rectangle(340, 150, 90, 10, COLORS.ground),
    ];

    this.player = this.add.rectangle(60, 100, 14, 22, COLORS.player);
    this.physics.add.existing(this.player);
    this.body2().setCollideWorldBounds(true);

    for (const solid of solids) {
      this.physics.add.existing(solid, true);
      this.physics.add.collider(this.player, solid);
    }

    this.cursors = this.input.keyboard?.createCursorKeys();
    const keys = Phaser.Input.Keyboard.KeyCodes;
    this.dashKeys = [keys.X, keys.SHIFT]
      .map((code) => this.input.keyboard?.addKey(code))
      .filter((key): key is Phaser.Input.Keyboard.Key => key !== undefined);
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
    const keyDash = this.dashKeys.some((key) => Phaser.Input.Keyboard.JustDown(key));
    const jumpPressed = this.jumpQueued || keyJump;
    const dashPressed = this.dashQueued || keyDash;
    this.jumpQueued = false;
    this.dashQueued = false;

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

    this.fpsText.setText(`${Math.round(this.game.loop.actualFps)} FPS`);
  }

  private body2(): Phaser.Physics.Arcade.Body {
    return this.player.body as Phaser.Physics.Arcade.Body;
  }

  private createTouchButtons(): void {
    const y = GAME_HEIGHT - 34;
    this.makeButton(36, y, '<', 'left');
    this.makeButton(92, y, '>', 'right');
    this.makeButton(GAME_WIDTH - 40, y, '^', 'jump');
    this.makeButton(GAME_WIDTH - 96, y, '>>', 'dash');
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
