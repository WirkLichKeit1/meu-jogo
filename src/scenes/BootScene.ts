import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../core/Config';
import { setupLogicalCamera } from '../core/Camera';
import { generateArtTextures } from '../art/textures';

/** Carregamento de assets: gera as texturas vetoriais por código. */
export class BootScene extends Phaser.Scene {
    constructor() {
        super(SCENES.boot);
    }

    /** A câmera precisa estar pronta antes do `preload()`: a barra é criada
     * lá, em coordenadas lógicas, e com o zoom 1 ela apareceria com 1/4 do
     * tamanho no canto superior esquerdo (bug do pacote 18, quando o
     * `setupLogicalCamera` só rodava no `create()`). */
    init(): void {
        setupLogicalCamera(this);
    }

    preload(): void {
        const w = 200;
        const x = (GAME_WIDTH - w) / 2;
        const y = GAME_HEIGHT / 2;
        this.add.rectangle(x, y, w, 6, COLORS.ground).setOrigin(0, 0.5);
        const bar = this.add.rectangle(x, y, 0, 6, COLORS.player).setOrigin(0, 0.5);
        this.load.on('progress', (p: number) => {
            bar.width = w * p;
        });
    }

    create(): void {
        generateArtTextures(this);
        this.scene.start(SCENES.menu);
    }
}
