import Phaser from 'phaser';
import { COLORS, RENDER_HEIGHT, RENDER_WIDTH } from './Config';
import { BootScene } from '../scenes/BootScene';
import { MenuScene } from '../scenes/MenuScene';
import { GameScene } from '../scenes/GameScene';
import { PauseScene } from '../scenes/PauseScene';
import { VictoryScene } from '../scenes/VictoryScene';

export function createGame(): Phaser.Game {
    return new Phaser.Game({
        type: Phaser.AUTO,
        parent: 'game',
        width: RENDER_WIDTH,
        height: RENDER_HEIGHT,
        backgroundColor: COLORS.background,
        // Vetorial, não pixel art: as bordas precisam de antisserrilhamento.
        pixelArt: false,
        input: { activePointers: 4 },
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        physics: {
            default: 'arcade',
            arcade: { gravity: { x: 0, y: 900 }, debug: false },
        },
        scene: [BootScene, MenuScene, GameScene, PauseScene, VictoryScene],
    });
}
