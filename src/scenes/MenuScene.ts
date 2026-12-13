import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../core/Config';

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
      // Tela cheia exige um gesto do usuário; falhar aqui não é grave.
      if (!this.scale.isFullscreen) {
        try {
          this.scale.startFullscreen();
        } catch {
          /* ignorado */
        }
      }
      this.scene.start(SCENES.game);
    });
    this.input.keyboard?.once('keydown', () => this.scene.start(SCENES.game));
  }
}
