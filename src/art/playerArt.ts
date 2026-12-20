import Phaser from 'phaser';
import { PALETTE } from './palette';
import type { PlayerAnimation } from '../systems/player/animation';

/** Ponto vetorial para `fillPoints` (o Phaser 4 exige `Vector2`, não `{x, y}`). */
const P = (px: number, py: number): Phaser.Math.Vector2 => new Phaser.Math.Vector2(px, py);

/**
 * Protagonista vetorial (direção A original, pacote 18).
 *
 * Desenhado em coordenadas lógicas de 14×22 (o tamanho da hitbox), com `s`
 * multiplicando tudo para a textura. O desenho é sempre virado para a
 * direita; a cena espelha com `setFlipX` quando o jogador olha para a
 * esquerda. Detalhes que o artboard original não tinha: capa com dobras e
 * cinto, rosto com sombra e olhos âmbar visíveis, botas, lanterna na mão
 * (com brilho) e espada no golpe. A capa é escura, quase preta, como no
 * artboard original, e os olhos são grandes o bastante para ler em tela pequena.
 */
export type PlayerFrame =
    | 'idle-0'
    | 'idle-1'
    | 'run-0'
    | 'run-1'
    | 'run-2'
    | 'run-3'
    | 'jump'
    | 'fall'
    | 'dash'
    | 'attack'
    | 'hurt';

export const PLAYER_FRAMES: PlayerFrame[] = [
    'idle-0',
    'idle-1',
    'run-0',
    'run-1',
    'run-2',
    'run-3',
    'jump',
    'fall',
    'dash',
    'attack',
    'hurt',
];

/** Chave da textura de um quadro, na animação e no índice do quadro. */
export function playerTextureKey(animation: PlayerAnimation, frame: number): string {
    if (animation === 'idle') return `player-idle-${frame % 2}`;
    if (animation === 'run') return `player-run-${frame % 4}`;
    return `player-${animation}`;
}

export function drawPlayerFrame(
    g: Phaser.GameObjects.Graphics,
    frame: PlayerFrame,
    s: number,
): void {
    const x = (v: number): number => v * s;
    const y = (v: number): number => v * s;
    const r = (v: number): number => v * s;
    const cx = 7;

    // Variações por quadro: balanço da capa, da lanterna e das pernas.
    let bob = 0;
    let capeSwing = 0;
    let lanternSwing = 0;
    let legSwing = 0;
    if (frame === 'idle-1') {
        bob = -0.5;
        lanternSwing = 1.5;
    } else if (frame === 'run-0') {
        legSwing = 1;
        capeSwing = -1.5;
        lanternSwing = -1;
    } else if (frame === 'run-1') {
        bob = -1;
        legSwing = 0;
        capeSwing = 1;
    } else if (frame === 'run-2') {
        legSwing = -1;
        capeSwing = 1.5;
        lanternSwing = 1;
    } else if (frame === 'run-3') {
        bob = -1;
        legSwing = 0;
        capeSwing = -1;
    } else if (frame === 'jump') {
        legSwing = 1;
        capeSwing = 2;
    } else if (frame === 'fall') {
        legSwing = -0.5;
        capeSwing = -2;
    } else if (frame === 'dash') {
        capeSwing = -3;
    }

    const top = 2 + bob;
    const base = 21 + bob;

    // Brilho da lanterna (atrás de tudo, para não cobrir o corpo). Maior e
    // mais forte que no 18: o jogador é pequeno e escuro, e sumia no cenário
    // e atrás dos botões de toque — a luz âmbar é o que faz ele se ler.
    if (frame !== 'dash') {
        g.fillStyle(PALETTE.lanternGlow, 0.28);
        g.fillCircle(x(11.5 + lanternSwing * 0.4), y(13), r(6));
    }

    // Capa de trás (mais escura, deslocada pelo balanço).
    g.fillStyle(PALETTE.cloakDark);
    g.fillPoints(
        [
            P(x(cx), y(top)),
            P(x(cx - 4 + capeSwing), y(top + 7)),
            P(x(cx - 5 + capeSwing), y(base)),
            P(x(cx + 2), y(base)),
            P(x(cx + 3), y(top + 7)),
        ],
        true,
    );

    // Corpo / capa da frente.
    g.fillStyle(PALETTE.cloak);
    g.fillPoints(
        [
            P(x(cx), y(top)),
            P(x(cx - 3.5), y(top + 6)),
            P(x(cx - 4.5), y(base)),
            P(x(cx + 4.5), y(base)),
            P(x(cx + 3.5), y(top + 6)),
        ],
        true,
    );

    // Dobras da capa.
    g.lineStyle(s * 0.7, PALETTE.cloakDark, 0.9);
    g.beginPath();
    g.moveTo(x(cx - 1.5), y(top + 7));
    g.lineTo(x(cx - 2), y(base - 2));
    g.moveTo(x(cx + 1.5), y(top + 7));
    g.lineTo(x(cx + 2), y(base - 2));
    g.strokePath();

    // Cinto com fivela.
    g.fillStyle(PALETTE.belt);
    g.fillRect(x(cx - 3.5), y(13 + bob), x(7), y(1.2));
    g.fillStyle(PALETTE.lantern);
    g.fillRect(x(cx - 0.8), y(13 + bob), x(1.6), y(1.2));

    // Botas (duas, alternando na corrida; recolhidas no pulo).
    g.fillStyle(PALETTE.boot);
    if (frame === 'jump') {
        g.fillRect(x(cx - 3), y(base - 1.5), x(2.4), y(1.5));
        g.fillRect(x(cx + 0.6), y(base - 2.2), x(2.4), y(1.5));
    } else {
        g.fillRect(x(cx - 3.2 + legSwing), y(base - 1.5), x(2.4), y(1.5));
        g.fillRect(x(cx + 0.8 - legSwing), y(base - 1.5), x(2.4), y(1.5));
    }

    // Capuz e rosto: sombra escura com dois olhos âmbar bem visíveis.
    g.fillStyle(PALETTE.cloakLight);
    g.fillCircle(x(cx), y(top + 3.5), r(3.6));
    g.fillStyle(PALETTE.face);
    g.fillCircle(x(cx + 0.6), y(top + 3.8), r(2.6));
    if (frame === 'hurt') {
        // Olhos fechados de dor: dois traços.
        g.lineStyle(s * 0.8, PALETTE.eye, 1);
        g.beginPath();
        g.moveTo(x(cx - 0.6), y(top + 3));
        g.lineTo(x(cx + 0.4), y(top + 4));
        g.moveTo(x(cx + 0.4), y(top + 3));
        g.lineTo(x(cx + 1.4), y(top + 4));
        g.strokePath();
    } else {
        // Olhos âmbar grandes (raio 1,0): num corpo de 14 px, olho pequeno some.
        g.fillStyle(PALETTE.eye);
        g.fillCircle(x(cx + 0.2), y(top + 3.6), r(1.0));
        g.fillCircle(x(cx + 1.8), y(top + 3.6), r(1.0));
        g.fillStyle(0xffffff, 0.9);
        g.fillCircle(x(cx + 0.4), y(top + 3.3), r(0.3));
        g.fillCircle(x(cx + 2), y(top + 3.3), r(0.3));
    }

    // Lanterna na mão da frente.
    if (frame !== 'dash' && frame !== 'attack') {
        const lx = cx + 4.2 + lanternSwing * 0.4;
        const ly = 12.5 + bob;
        g.fillStyle(PALETTE.swordHilt);
        g.fillRect(x(lx - 0.4), y(ly - 2.5), x(0.8), y(1));
        g.fillStyle(PALETTE.lantern);
        g.fillRect(x(lx - 1), y(ly - 1.5), x(2), y(2.6));
        g.fillStyle(0xfff2b0);
        g.fillCircle(x(lx), y(ly - 0.2), r(0.5));
    }

    // Espada no golpe: lâmina estendida para a frente, com arco de movimento.
    if (frame === 'attack') {
        g.fillStyle(PALETTE.sword, 0.35);
        g.fillPoints([P(x(cx + 3), y(8)), P(x(cx + 11), y(10)), P(x(cx + 3), y(12))], true);
        g.fillStyle(PALETTE.sword);
        g.fillPoints(
            [P(x(cx + 3), y(10.2)), P(x(cx + 12.5), y(10.8)), P(x(cx + 3), y(11.6))],
            true,
        );
        g.fillStyle(PALETTE.swordHilt);
        g.fillRect(x(cx + 2.4), y(9.8), x(1.4), y(2.4));
    }

    // Linhas de movimento no dash.
    if (frame === 'dash') {
        g.lineStyle(s * 0.8, 0xffffff, 0.5);
        g.beginPath();
        g.moveTo(x(cx - 8), y(top + 6));
        g.lineTo(x(cx - 3), y(top + 6));
        g.moveTo(x(cx - 9), y(top + 10));
        g.lineTo(x(cx - 4), y(top + 10));
        g.moveTo(x(cx - 7), y(top + 14));
        g.lineTo(x(cx - 2), y(top + 14));
        g.strokePath();
    }
}
