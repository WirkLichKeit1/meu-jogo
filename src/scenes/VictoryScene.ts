import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../core/Config';
import { setupLogicalCamera } from '../core/Camera';
import { createMenuButton } from '../ui/MenuButton';

/** Tela de conclusão provisória, mostrada por cima do jogo depois de derrotar o chefe. */
export class VictoryScene extends Phaser.Scene {
    constructor() {
        super(SCENES.victory);
    }

    create(): void {
        setupLogicalCamera(this);
        const cx = GAME_WIDTH / 2;
        const text = { fontFamily: 'monospace', color: COLORS.text };
        this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7);
        this.add.text(cx, 62, 'Chefe derrotado!', { ...text, fontSize: '22px' }).setOrigin(0.5);
        this.add.text(cx, 92, 'Fim da demonstração', { ...text, fontSize: '11px' }).setOrigin(0.5);

        createMenuButton(this, cx, 150, 'Jogar de novo', () => {
            this.scene.stop(SCENES.game);
            this.scene.start(SCENES.game);
        });
        createMenuButton(this, cx, 192, 'Menu principal', () => {
            this.scene.stop(SCENES.game);
            this.scene.start(SCENES.menu);
        });
    }
}
