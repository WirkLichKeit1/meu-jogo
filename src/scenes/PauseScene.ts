import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../core/Config';
import { settings } from '../core/Settings';
import { createMenuButton, debugLabel, effectsLabel } from '../ui/MenuButton';

/** Menu de pausa: roda por cima da cena do jogo, que fica pausada por baixo. */
export class PauseScene extends Phaser.Scene {
  constructor() {
    super(SCENES.pause);
  }

  create(): void {
    const cx = GAME_WIDTH / 2;
    this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.65);
    this.add
      .text(cx, 46, 'Pausado', { fontFamily: 'monospace', fontSize: '20px', color: COLORS.text })
      .setOrigin(0.5);

    createMenuButton(this, cx, 92, 'Continuar', () => this.resume());
    const effects = createMenuButton(this, cx, 130, effectsLabel(), () => {
      settings.effects = !settings.effects;
      effects.setLabel(effectsLabel());
    });
    const debug = createMenuButton(this, cx, 168, debugLabel(), () => {
      settings.debugHud = !settings.debugHud;
      debug.setLabel(debugLabel());
    });
    createMenuButton(this, cx, 206, 'Sair para o menu', () => {
      this.scene.stop(SCENES.game);
      this.scene.start(SCENES.menu);
    });

    this.input.keyboard?.once('keydown-ESC', () => this.resume());
  }

  private resume(): void {
    this.scene.resume(SCENES.game);
    this.scene.stop();
  }
}
