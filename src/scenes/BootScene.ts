import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SCENES } from '../core/Config';
import { setupLogicalCamera } from '../core/Camera';
import { generateArtTextures } from '../art/textures';

/** Carregamento de assets: gera as texturas vetoriais por código. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.boot);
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
    setupLogicalCamera(this);
    generateArtTextures(this);
    this.scene.start(SCENES.menu);
  }
}
