import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../core/Config';
import { setupLogicalCamera } from '../core/Camera';
import { settings } from '../core/Settings';
import { nextVolumeIndex } from '../audio/volume';
import {
    artLabel,
    createMenuButton,
    debugLabel,
    effectsLabel,
    volumeLabel,
} from '../ui/MenuButton';

/** Menu de pausa: roda por cima da cena do jogo, que fica pausada por baixo. */
export class PauseScene extends Phaser.Scene {
    constructor() {
        super(SCENES.pause);
    }

    create(): void {
        setupLogicalCamera(this);
        const cx = GAME_WIDTH / 2;
        this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.65);
        this.add
            .text(cx, 36, 'Pausado', {
                fontFamily: 'monospace',
                fontSize: '20px',
                color: COLORS.text,
            })
            .setOrigin(0.5);

        const h = 28;
        createMenuButton(this, cx, 74, 'Continuar', () => this.resume(), 170, h);
        const effects = createMenuButton(
            this,
            cx,
            107,
            effectsLabel(),
            () => {
                settings.effects = !settings.effects;
                effects.setLabel(effectsLabel());
            },
            170,
            h,
        );
        const volume = createMenuButton(
            this,
            cx,
            140,
            volumeLabel(),
            () => {
                settings.volume = nextVolumeIndex(settings.volume);
                volume.setLabel(volumeLabel());
            },
            170,
            h,
        );
        const debug = createMenuButton(
            this,
            cx,
            173,
            debugLabel(),
            () => {
                settings.debugHud = !settings.debugHud;
                debug.setLabel(debugLabel());
            },
            170,
            h,
        );
        const art = createMenuButton(
            this,
            cx,
            206,
            artLabel(),
            () => {
                settings.vectorArt = !settings.vectorArt;
                art.setLabel(artLabel());
            },
            170,
            h,
        );
        createMenuButton(
            this,
            cx,
            239,
            'Sair para o menu',
            () => {
                this.scene.stop(SCENES.game);
                this.scene.start(SCENES.menu);
            },
            170,
            h,
        );

        this.input.keyboard?.once('keydown-ESC', () => this.resume());
    }

    private resume(): void {
        this.scene.resume(SCENES.game);
        this.scene.stop();
    }
}
