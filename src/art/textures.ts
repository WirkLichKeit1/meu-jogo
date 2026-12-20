import type Phaser from 'phaser';
import { PALETTE } from './palette';
import { drawPlayerFrame, PLAYER_FRAMES } from './playerArt';
import { drawBossFrame, drawChaserFrame, drawFlyerFrame, drawWalkerFrame } from './enemyArt';
import { drawCheckpointFrame, drawDoorFrame, drawDummyFrame, drawPickupFrame } from './sceneryArt';

/**
 * Texturas vetoriais geradas por código (pacote 18).
 *
 * Cada quadro é desenhado num `Graphics` em escala 4× e virado textura com
 * `generateTexture`. A textura é 4× maior que a hitbox, então o detalhe do
 * desenho se mantém quando o navegador amplia o canvas no modo FIT. As
 * texturas são geradas uma vez, no `BootScene`, antes do menu.
 */
const TEXTURE_SCALE = 4;

const PLAYER_SIZE = { w: 14, h: 22 };
const WALKER_SIZE = { w: 14, h: 18 };
const CHASER_SIZE = { w: 14, h: 20 };
const FLYER_SIZE = { w: 16, h: 12 };
const BOSS_SIZE = { w: 24, h: 30 };

export function generateArtTextures(scene: Phaser.Scene): void {
    const g = scene.add.graphics();
    const make = (
        key: string,
        w: number,
        h: number,
        draw: (graphics: Phaser.GameObjects.Graphics) => void,
    ): void => {
        g.clear();
        draw(g);
        g.generateTexture(key, w * TEXTURE_SCALE, h * TEXTURE_SCALE);
    };

    for (const frame of PLAYER_FRAMES) {
        make(`player-${frame}`, PLAYER_SIZE.w, PLAYER_SIZE.h, (gr) =>
            drawPlayerFrame(gr, frame, TEXTURE_SCALE),
        );
    }
    make('walker-0', WALKER_SIZE.w, WALKER_SIZE.h, (gr) =>
        drawWalkerFrame(gr, 'walker-0', TEXTURE_SCALE),
    );
    make('walker-1', WALKER_SIZE.w, WALKER_SIZE.h, (gr) =>
        drawWalkerFrame(gr, 'walker-1', TEXTURE_SCALE),
    );
    make('chaser-0', CHASER_SIZE.w, CHASER_SIZE.h, (gr) =>
        drawChaserFrame(gr, 'chaser-0', TEXTURE_SCALE),
    );
    make('chaser-1', CHASER_SIZE.w, CHASER_SIZE.h, (gr) =>
        drawChaserFrame(gr, 'chaser-1', TEXTURE_SCALE),
    );
    make('chaser-alert', CHASER_SIZE.w, CHASER_SIZE.h, (gr) =>
        drawChaserFrame(gr, 'chaser-alert', TEXTURE_SCALE),
    );
    make('flyer-0', FLYER_SIZE.w, FLYER_SIZE.h, (gr) =>
        drawFlyerFrame(gr, 'flyer-0', TEXTURE_SCALE),
    );
    make('flyer-1', FLYER_SIZE.w, FLYER_SIZE.h, (gr) =>
        drawFlyerFrame(gr, 'flyer-1', TEXTURE_SCALE),
    );
    make('boss-idle', BOSS_SIZE.w, BOSS_SIZE.h, (gr) =>
        drawBossFrame(gr, 'boss-idle', TEXTURE_SCALE),
    );
    make('boss-telegraph', BOSS_SIZE.w, BOSS_SIZE.h, (gr) =>
        drawBossFrame(gr, 'boss-telegraph', TEXTURE_SCALE),
    );
    make('boss-charge', BOSS_SIZE.w, BOSS_SIZE.h, (gr) =>
        drawBossFrame(gr, 'boss-charge', TEXTURE_SCALE),
    );
    make('boss-recover', BOSS_SIZE.w, BOSS_SIZE.h, (gr) =>
        drawBossFrame(gr, 'boss-recover', TEXTURE_SCALE),
    );
    make('checkpoint-off', 12, 32, (gr) => drawCheckpointFrame(gr, false, TEXTURE_SCALE));
    make('checkpoint-on', 12, 32, (gr) => drawCheckpointFrame(gr, true, TEXTURE_SCALE));
    make('pickup-doubleJump', 16, 16, (gr) => drawPickupFrame(gr, TEXTURE_SCALE));
    make('pickup-dash', 16, 16, (gr) => drawPickupFrame(gr, TEXTURE_SCALE));
    make('door', 16, 80, (gr) => drawDoorFrame(gr, TEXTURE_SCALE));
    make('dummy', 16, 32, (gr) => drawDummyFrame(gr, TEXTURE_SCALE));
    // Brilho da lanterna ao redor do jogador: círculos concêntricos âmbar,
    // do mais fraco (fora) ao mais forte (dentro). É o que faz o jogador se
    // ler no cenário escuro e atrás dos botões de toque (pacote 18.6).
    make('player-glow', 40, 40, (gr) => {
        const cx = 20 * TEXTURE_SCALE;
        const cy = 20 * TEXTURE_SCALE;
        const rings: Array<[number, number]> = [
            [20, 0.03],
            [16, 0.05],
            [12, 0.08],
            [8, 0.12],
            [5, 0.18],
        ];
        for (const [radius, alpha] of rings) {
            gr.fillStyle(PALETTE.lantern, alpha);
            gr.fillCircle(cx, cy, radius * TEXTURE_SCALE);
        }
    });
    // Corações do HUD: cheio vermelho, vazio cinza escuro.
    make('heart-full', 10, 10, (gr) => {
        gr.fillStyle(0xe5533d);
        gr.fillCircle(3 * TEXTURE_SCALE, 3.5 * TEXTURE_SCALE, 2.6 * TEXTURE_SCALE);
        gr.fillCircle(7 * TEXTURE_SCALE, 3.5 * TEXTURE_SCALE, 2.6 * TEXTURE_SCALE);
        gr.fillTriangle(
            0.6 * TEXTURE_SCALE,
            4.5 * TEXTURE_SCALE,
            9.4 * TEXTURE_SCALE,
            4.5 * TEXTURE_SCALE,
            5 * TEXTURE_SCALE,
            9.5 * TEXTURE_SCALE,
        );
    });
    make('heart-empty', 10, 10, (gr) => {
        gr.fillStyle(0x3a4256);
        gr.fillCircle(3 * TEXTURE_SCALE, 3.5 * TEXTURE_SCALE, 2.6 * TEXTURE_SCALE);
        gr.fillCircle(7 * TEXTURE_SCALE, 3.5 * TEXTURE_SCALE, 2.6 * TEXTURE_SCALE);
        gr.fillTriangle(
            0.6 * TEXTURE_SCALE,
            4.5 * TEXTURE_SCALE,
            9.4 * TEXTURE_SCALE,
            4.5 * TEXTURE_SCALE,
            5 * TEXTURE_SCALE,
            9.5 * TEXTURE_SCALE,
        );
    });

    g.destroy();
}
