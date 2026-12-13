import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../core/Config';
import { enterImmersiveLandscape } from '../core/Display';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super(SCENES.menu);
  }

  create(): void {
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 12, 'Meu Jogo', {
        fontFamily: 'monospace',
        fontSize: '28px',
        color: COLORS.text,
      })
      .setOrigin(0.5);
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 24, 'Toque para começar', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: COLORS.text,
      })
      .setOrigin(0.5);

    this.input.once('pointerdown', () => {
      enterImmersiveLandscape(this.scale);
      this.scene.start(SCENES.game);
    });
    this.input.keyboard?.once('keydown', () => this.scene.start(SCENES.game));
  }
}
