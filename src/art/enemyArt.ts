import Phaser from 'phaser';
import { PALETTE } from './palette';

/** Ponto vetorial para `fillPoints` (o Phaser 4 exige `Vector2`, não `{x, y}`). */
const P = (px: number, py: number): Phaser.Math.Vector2 => new Phaser.Math.Vector2(px, py);

/**
 * Inimigos e chefe vetoriais (direção A original, pacote 18).
 *
 * Todos desenhados nas coordenadas lógicas da hitbox, com `s` multiplicando
 * para a textura. Cada um tem olhos, boca, pés/asas e textura próprios —
 * no artboard original eram só blobs com dois pontos de olho. O chefe é o
 * mais detalhado: corpo grande, crânio creme com chifres, olhos âmbar,
 * rachaduras e braços. As cores são as do artboard original.
 */

export type WalkerFrame = 'walker-0' | 'walker-1';
export type ChaserFrame = 'chaser-0' | 'chaser-1' | 'chaser-alert';
export type FlyerFrame = 'flyer-0' | 'flyer-1';
export type BossFrame = 'boss-idle' | 'boss-telegraph' | 'boss-charge' | 'boss-recover';

export function drawWalkerFrame(
    g: Phaser.GameObjects.Graphics,
    frame: WalkerFrame,
    s: number,
): void {
    const x = (v: number): number => v * s;
    const y = (v: number): number => v * s;
    const r = (v: number): number => v * s;
    const cx = 7;
    const base = 17;
    const step = frame === 'walker-1' ? 1 : -1;

    // Corpo: blob roxo com barriga mais clara e contorno escuro.
    g.fillStyle(PALETTE.walkerDark);
    g.fillCircle(x(cx), y(10), r(6.2));
    g.fillStyle(PALETTE.walker);
    g.fillCircle(x(cx), y(9.5), r(5.6));
    g.fillStyle(PALETTE.walkerBelly);
    g.fillCircle(x(cx), y(12), r(3.4));
    // Brilho no topo.
    g.fillStyle(0xffffff, 0.25);
    g.fillCircle(x(cx - 2), y(6), r(1.6));
    // Boca pequena.
    g.lineStyle(s * 0.7, PALETTE.walkerDark, 1);
    g.beginPath();
    g.moveTo(x(cx - 1.5), y(11.5));
    g.lineTo(x(cx + 1.5), y(11.5));
    g.strokePath();
    // Olhos âmbar com pupila.
    g.fillStyle(PALETTE.eye);
    g.fillCircle(x(cx - 2), y(8), r(0.9));
    g.fillCircle(x(cx + 2), y(8), r(0.9));
    g.fillStyle(PALETTE.face);
    g.fillCircle(x(cx - 2), y(8.2), r(0.4));
    g.fillCircle(x(cx + 2), y(8.2), r(0.4));
    // Pés alternando.
    g.fillStyle(PALETTE.walkerDark);
    g.fillRect(x(cx - 3.5 + step), y(base - 1), x(2.4), y(1.4));
    g.fillRect(x(cx + 1.1 - step), y(base - 1), x(2.4), y(1.4));
}

export function drawChaserFrame(
    g: Phaser.GameObjects.Graphics,
    frame: ChaserFrame,
    s: number,
): void {
    const x = (v: number): number => v * s;
    const y = (v: number): number => v * s;
    const r = (v: number): number => v * s;
    const cx = 7;
    const base = 19;
    const alert = frame === 'chaser-alert';
    const step = frame === 'chaser-1' ? 1 : -1;

    // Espinhos no topo.
    g.fillStyle(PALETTE.chaserSpike);
    g.fillPoints(
        [
            P(x(cx - 4), y(5)),
            P(x(cx - 2.5), y(1)),
            P(x(cx - 1), y(5)),
            P(x(cx + 1), y(5)),
            P(x(cx + 2.5), y(1)),
            P(x(cx + 4), y(5)),
        ],
        true,
    );
    // Corpo alto, mais escuro que o patrulheiro.
    g.fillStyle(PALETTE.chaser);
    g.fillPoints(
        [
            P(x(cx), y(4)),
            P(x(cx - 5), y(10)),
            P(x(cx - 5), y(base)),
            P(x(cx + 5), y(base)),
            P(x(cx + 5), y(10)),
        ],
        true,
    );
    // Barriga e brilho.
    g.fillStyle(PALETTE.walkerBelly, 0.7);
    g.fillCircle(x(cx), y(14), r(2.6));
    g.fillStyle(0xffffff, 0.2);
    g.fillCircle(x(cx - 2), y(7), r(1.2));
    // Olhos: em alerta, grandes e vermelhos, com boca aberta.
    if (alert) {
        g.fillStyle(PALETTE.chaserEye);
        g.fillCircle(x(cx - 2), y(9), r(1.4));
        g.fillCircle(x(cx + 2), y(9), r(1.4));
        g.fillStyle(PALETTE.face);
        g.fillCircle(x(cx - 2), y(9.2), r(0.6));
        g.fillCircle(x(cx + 2), y(9.2), r(0.6));
        g.fillStyle(PALETTE.face);
        g.fillCircle(x(cx), y(13), r(1.4));
    } else {
        g.fillStyle(PALETTE.eye);
        g.fillCircle(x(cx - 2), y(9), r(0.9));
        g.fillCircle(x(cx + 2), y(9), r(0.9));
        g.lineStyle(s * 0.7, PALETTE.face, 1);
        g.beginPath();
        g.moveTo(x(cx - 1.5), y(12.5));
        g.lineTo(x(cx + 1.5), y(12.5));
        g.strokePath();
    }
    // Pés.
    g.fillStyle(PALETTE.chaserSpike);
    g.fillRect(x(cx - 4 + step), y(base - 1), x(2.6), y(1.4));
    g.fillRect(x(cx + 1.4 - step), y(base - 1), x(2.6), y(1.4));
}

export function drawFlyerFrame(g: Phaser.GameObjects.Graphics, frame: FlyerFrame, s: number): void {
    const x = (v: number): number => v * s;
    const y = (v: number): number => v * s;
    const r = (v: number): number => v * s;
    const cx = 8;
    const up = frame === 'flyer-0';

    // Asas: levantadas num quadro, abaixadas no outro.
    g.fillStyle(PALETTE.flyerWing);
    if (up) {
        g.fillPoints([P(x(cx - 2), y(6)), P(x(cx - 8), y(1)), P(x(cx - 6), y(7))], true);
        g.fillPoints([P(x(cx + 2), y(6)), P(x(cx + 8), y(1)), P(x(cx + 6), y(7))], true);
    } else {
        g.fillPoints([P(x(cx - 2), y(6)), P(x(cx - 8), y(10)), P(x(cx - 6), y(7))], true);
        g.fillPoints([P(x(cx + 2), y(6)), P(x(cx + 8), y(10)), P(x(cx + 6), y(7))], true);
    }
    // Corpo verde-água com barriga mais clara.
    g.fillStyle(PALETTE.flyer);
    g.fillCircle(x(cx), y(7), r(4.6));
    g.fillStyle(0x7ab8a8, 0.8);
    g.fillCircle(x(cx), y(8.5), r(2.4));
    // Olhos claros e presas.
    g.fillStyle(PALETTE.flyerEye);
    g.fillCircle(x(cx - 1.8), y(6), r(0.8));
    g.fillCircle(x(cx + 1.8), y(6), r(0.8));
    g.fillStyle(0xffffff);
    g.fillPoints([P(x(cx - 1), y(9.5)), P(x(cx - 0.4), y(10.8)), P(x(cx + 0.2), y(9.5))], true);
}

export function drawBossFrame(g: Phaser.GameObjects.Graphics, frame: BossFrame, s: number): void {
    const x = (v: number): number => v * s;
    const y = (v: number): number => v * s;
    const r = (v: number): number => v * s;
    const cx = 12;
    const base = 29;

    // Corpo grande: monte roxo escuro com barriga.
    g.fillStyle(PALETTE.bossDark);
    g.fillCircle(x(cx), y(20), r(11));
    g.fillStyle(PALETTE.boss);
    g.fillCircle(x(cx), y(19), r(10.2));
    g.fillStyle(PALETTE.walkerBelly, 0.6);
    g.fillCircle(x(cx), y(24), r(5));
    // Rachaduras no corpo.
    g.lineStyle(s * 0.8, PALETTE.bossDark, 0.9);
    g.beginPath();
    g.moveTo(x(cx - 6), y(22));
    g.lineTo(x(cx - 4), y(25));
    g.lineTo(x(cx - 6), y(27));
    g.moveTo(x(cx + 5), y(21));
    g.lineTo(x(cx + 7), y(24));
    g.strokePath();
    // Braços curtos nas laterais.
    g.fillStyle(PALETTE.bossDark);
    g.fillCircle(x(cx - 9.5), y(22), r(2.2));
    g.fillCircle(x(cx + 9.5), y(22), r(2.2));
    // Chifres creme, curvados para fora.
    g.fillStyle(PALETTE.horn);
    g.fillPoints(
        [
            P(x(cx - 6), y(12)),
            P(x(cx - 11), y(2)),
            P(x(cx - 8.5), y(3)),
            P(x(cx - 7), y(8)),
            P(x(cx - 4), y(11)),
        ],
        true,
    );
    g.fillPoints(
        [
            P(x(cx + 6), y(12)),
            P(x(cx + 11), y(2)),
            P(x(cx + 8.5), y(3)),
            P(x(cx + 7), y(8)),
            P(x(cx + 4), y(11)),
        ],
        true,
    );
    // Crânio creme com mandíbula.
    g.fillStyle(PALETTE.skull);
    g.fillCircle(x(cx), y(11), r(5.4));
    g.fillRect(x(cx - 2.5), y(14), x(5), y(3.5));
    // Dentes.
    g.lineStyle(s * 0.6, PALETTE.bossDark, 0.9);
    g.beginPath();
    g.moveTo(x(cx - 1), y(15));
    g.lineTo(x(cx - 1), y(17));
    g.moveTo(x(cx + 1), y(15));
    g.lineTo(x(cx + 1), y(17));
    g.strokePath();
    // Olhos âmbar: no aviso, maiores e com brilho; cansado, meio fechados.
    const eyeR = frame === 'boss-telegraph' ? 1.6 : frame === 'boss-recover' ? 0.7 : 1.2;
    const eyeColor = frame === 'boss-telegraph' ? PALETTE.chaserEye : PALETTE.bossEye;
    g.fillStyle(eyeColor);
    g.fillCircle(x(cx - 2.2), y(10.5), r(eyeR));
    g.fillCircle(x(cx + 2.2), y(10.5), r(eyeR));
    g.fillStyle(PALETTE.face);
    g.fillCircle(x(cx - 2.2), y(10.7), r(eyeR * 0.5));
    g.fillCircle(x(cx + 2.2), y(10.7), r(eyeR * 0.5));
    if (frame === 'boss-telegraph') {
        g.fillStyle(PALETTE.chaserEye, 0.25);
        g.fillCircle(x(cx), y(11), r(8));
    }
    if (frame === 'boss-charge') {
        // Linhas de movimento atrás do corpo.
        g.lineStyle(s * 0.8, 0xffffff, 0.4);
        g.beginPath();
        g.moveTo(x(cx - 14), y(18));
        g.lineTo(x(cx - 10), y(18));
        g.moveTo(x(cx - 15), y(23));
        g.lineTo(x(cx - 11), y(23));
        g.strokePath();
    }
    // Pés.
    g.fillStyle(PALETTE.bossDark);
    g.fillRect(x(cx - 7), y(base - 1.5), x(4), y(1.5));
    g.fillRect(x(cx + 3), y(base - 1.5), x(4), y(1.5));
}
