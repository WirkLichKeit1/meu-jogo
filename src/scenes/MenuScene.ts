import Phaser from 'phaser';
import { COLORS, GAME_WIDTH, SCENES } from '../core/Config';
import { setupLogicalCamera } from '../core/Camera';
import { enterImmersiveLandscape } from '../core/Display';
import { settings } from '../core/Settings';
import { nextVolumeIndex } from '../audio/volume';
import { artLabel, createMenuButton, effectsLabel, volumeLabel } from '../ui/MenuButton';

/** Menu principal provisório: Jogar e uma configuração. */
export class MenuScene extends Phaser.Scene {
    constructor() {
        super(SCENES.menu);
    }

    create(): void {
        setupLogicalCamera(this);
        const cx = GAME_WIDTH / 2;
        const text = { fontFamily: 'monospace', color: COLORS.text };
        this.add.text(cx, 52, 'Meu Jogo', { ...text, fontSize: '28px' }).setOrigin(0.5);
        this.add.text(cx, 80, 'versão de teste', { ...text, fontSize: '10px' }).setOrigin(0.5);

        const play = (): void => {
            // Tela cheia e travamento horizontal exigem um toque do jogador.
            enterImmersiveLandscape(this.scale);
            this.scene.start(SCENES.game);
        };
        createMenuButton(this, cx, 124, 'Jogar', play, 170, 32);
        const effects = createMenuButton(
            this,
            cx,
            162,
            effectsLabel(),
            () => {
                settings.effects = !settings.effects;
                effects.setLabel(effectsLabel());
            },
            170,
            32,
        );
        const volume = createMenuButton(
            this,
            cx,
            200,
            volumeLabel(),
            () => {
                settings.volume = nextVolumeIndex(settings.volume);
                volume.setLabel(volumeLabel());
            },
            170,
            32,
        );
        const art = createMenuButton(
            this,
            cx,
            238,
            artLabel(),
            () => {
                settings.vectorArt = !settings.vectorArt;
                art.setLabel(artLabel());
            },
            170,
            32,
        );

        this.input.keyboard?.once('keydown-ENTER', play);
        this.input.keyboard?.once('keydown-SPACE', play);
    }
}
