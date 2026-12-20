import type Phaser from 'phaser';
import { COLORS } from '../core/Config';
import { playSound, unlockAudio } from '../audio/audio';
import { VOLUME_NAMES } from '../audio/volume';
import { settings } from '../core/Settings';

export interface MenuButton {
    setLabel(text: string): void;
}

export const effectsLabel = (): string => `Efeitos: ${settings.effects ? 'ligados' : 'desligados'}`;
export const artLabel = (): string => `Arte: ${settings.vectorArt ? 'vetorial' : 'retângulos'}`;
export const volumeLabel = (): string => `Volume: ${VOLUME_NAMES[settings.volume]}`;
export const debugLabel = (): string =>
    `Info de teste: ${settings.debugHud ? 'ligada' : 'desligada'}`;

/** Botão de menu provisório: retângulo com texto. Dispara ao soltar o toque. */
export function createMenuButton(
    scene: Phaser.Scene,
    x: number,
    y: number,
    label: string,
    onTap: () => void,
    width = 170,
    height = 34,
): MenuButton {
    const rect = scene.add.rectangle(x, y, width, height, COLORS.uiButton).setInteractive();
    const text = scene.add
        .text(x, y, label, { fontFamily: 'monospace', fontSize: '13px', color: COLORS.text })
        .setOrigin(0.5);
    rect.on('pointerdown', () => rect.setFillStyle(COLORS.uiButtonActive));
    rect.on('pointerout', () => rect.setFillStyle(COLORS.uiButton));
    rect.on('pointerup', () => {
        rect.setFillStyle(COLORS.uiButton);
        onTap();
        // O toque libera o áudio no navegador; o clique sai já no novo volume.
        unlockAudio();
        playSound('click');
    });
    return { setLabel: (t) => text.setText(t) };
}
