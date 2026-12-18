import Phaser from 'phaser';
import { COLORS, GAME_WIDTH, SCENES } from '../core/Config';
import { enterImmersiveLandscape } from '../core/Display';
import { settings } from '../core/Settings';
import { createMenuButton, effectsLabel } from '../ui/MenuButton';

/** Menu principal provisório: Jogar e uma configuração. */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super(SCENES.menu);
  }

  create(): void {
    const cx = GAME_WIDTH / 2;
    const text = { fontFamily: 'monospace', color: COLORS.text };
    this.add.text(cx, 64, 'Meu Jogo', { ...text, fontSize: '28px' }).setOrigin(0.5);
    this.add.text(cx, 92, 'versão de teste', { ...text, fontSize: '10px' }).setOrigin(0.5);

    const play = (): void => {
      // Tela cheia e travamento horizontal exigem um toque do jogador.
      enterImmersiveLandscape(this.scale);
      this.scene.start(SCENES.game);
    };
    createMenuButton(this, cx, 150, 'Jogar', play);
    const effects = createMenuButton(this, cx, 192, effectsLabel(), () => {
      settings.effects = !settings.effects;
      effects.setLabel(effectsLabel());
    });

    this.input.keyboard?.once('keydown-ENTER', play);
    this.input.keyboard?.once('keydown-SPACE', play);
  }
}
