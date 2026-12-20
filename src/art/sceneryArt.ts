import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../core/Config';
import { PALETTE } from './palette';
import type { Rect } from '../utils/geometry';

/** Ponto vetorial para `fillPoints` (o Phaser 4 exige `Vector2`, não `{x, y}`). */
const P = (px: number, py: number): Phaser.Math.Vector2 => new Phaser.Math.Vector2(px, py);

/**
 * Cenário vetorial (direção A original, pacote 18).
 *
 * O artboard original era só silhuetas escuras: árvores sem copa detalhada,
 * colinas lisas e chão preto. O detalhe foi acrescentado dentro da paleta
 * original (pacote 18.5): o céu tem gradiente escuro, lua com halo,
 * estrelas e vaga-lumes; as colinas e árvores têm copa com luz e tronco
 * visível; o chão tem grama, terra com pedras e raízes. Tudo desenhado por
 * código, com posições determinísticas (nada de `Math.random`, para o
 * cenário ser igual a cada início de fase).
 */

/**
 * Deslocamento das camadas de paralaxe (pacote 19.1).
 *
 * Com o zoom 2, o `centerOn(240, 135)` deixa o scroll da câmera principal
 * em (-240, -135) (ver `src/core/Camera.ts`). Um objeto com fator de rolagem
 * `f` renderiza deslocado de `240 × (1 − f)` na horizontal e `135 × (1 − f)`
 * na vertical em relação à posição lógica 2× — para o céu (f = 0) isso
 * empurrava tudo para fora da tela (a lua e as estrelas sumiram no vídeo
 * do pacote 19). Por isso cada camada nasce deslocada de
 * `(240 × (1 − f), 135 × (1 − f))`, o que devolve cada elemento para a
 * posição 2× exata sem tocar no movimento relativo da paralaxe.
 */
const PARALLAX_SHIFT = {
    sky: { x: 240, y: 135 },
    hills: { x: 180, y: 101 },
    trees: { x: 120, y: 68 },
    fireflies: { x: 72, y: 41 },
};

/** Fundo: céu, lua, estrelas, colinas e árvores, com paralaxe. */
export function createBackground(
    scene: Phaser.Scene,
    levelWidthPx: number,
): Phaser.GameObjects.Graphics[] {
    const out: Phaser.GameObjects.Graphics[] = [];
    const add = (): Phaser.GameObjects.Graphics => {
        const g = scene.add.graphics();
        out.push(g);
        return g;
    };

    // Céu com gradiente (fixo na câmera, atrás de tudo).
    const sky = add();
    sky.setScrollFactor(0).setDepth(-100);
    sky.setPosition(PARALLAX_SHIFT.sky.x, PARALLAX_SHIFT.sky.y);
    sky.fillGradientStyle(
        PALETTE.skyTop,
        PALETTE.skyTop,
        PALETTE.skyBottom,
        PALETTE.skyBottom,
        1,
        1,
        1,
        1,
    );
    sky.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Estrelas.
    const stars = add();
    stars.setScrollFactor(0).setDepth(-99);
    stars.setPosition(PARALLAX_SHIFT.sky.x, PARALLAX_SHIFT.sky.y);
    for (let i = 0; i < 40; i += 1) {
        const sx = (i * 97 + 31) % GAME_WIDTH;
        const sy = (i * 53 + 17) % 110;
        stars.fillStyle(0xffffff, 0.35 + ((i * 7) % 10) / 25);
        stars.fillCircle(sx, sy, 0.8 + ((i * 3) % 2) * 0.5);
    }

    // Lua com halo e crateras.
    const moon = add();
    moon.setScrollFactor(0).setDepth(-99);
    moon.setPosition(PARALLAX_SHIFT.sky.x, PARALLAX_SHIFT.sky.y);
    moon.fillStyle(PALETTE.moonHalo, 0.12);
    moon.fillCircle(400, 42, 34);
    moon.fillStyle(PALETTE.moonHalo, 0.2);
    moon.fillCircle(400, 42, 22);
    moon.fillStyle(PALETTE.moon);
    moon.fillCircle(400, 42, 14);
    moon.fillStyle(0xd8cba8, 0.8);
    moon.fillCircle(395, 38, 3);
    moon.fillCircle(405, 47, 2.2);

    // Colinas distantes (paralaxe lenta).
    const hills = add();
    hills.setScrollFactor(0.25).setDepth(-90);
    hills.setPosition(PARALLAX_SHIFT.hills.x, PARALLAX_SHIFT.hills.y);
    hills.fillStyle(PALETTE.hillFar);
    for (let i = 0; i < 6; i += 1) {
        const hx = i * 340 - 40;
        hills.fillEllipse(hx + 170, 250, 380, 110);
    }

    // Árvores próximas (paralaxe média): tronco, copa com luz e galhos.
    const trees = add();
    trees.setScrollFactor(0.5).setDepth(-80);
    trees.setPosition(PARALLAX_SHIFT.trees.x, PARALLAX_SHIFT.trees.y);
    for (let i = 0; i < 8; i += 1) {
        const tx = 60 + i * 260 + ((i * 37) % 60);
        const th = 150 + ((i * 29) % 40);
        const top = 270 - th;
        trees.fillStyle(PALETTE.trunk);
        trees.fillRect(tx - 4, top + 40, 8, th - 40);
        trees.fillStyle(PALETTE.hillNear);
        trees.fillCircle(tx, top + 30, 34);
        trees.fillCircle(tx - 22, top + 44, 24);
        trees.fillCircle(tx + 22, top + 44, 24);
        trees.fillStyle(PALETTE.canopyLight, 0.7);
        trees.fillCircle(tx - 10, top + 18, 14);
        trees.fillCircle(tx + 12, top + 30, 10);
    }

    // Vaga-lumes (pontos âmbar com brilho).
    const fireflies = add();
    fireflies.setScrollFactor(0.7).setDepth(-70);
    fireflies.setPosition(PARALLAX_SHIFT.fireflies.x, PARALLAX_SHIFT.fireflies.y);
    for (let i = 0; i < 24; i += 1) {
        const fx = (i * 173 + 50) % levelWidthPx;
        const fy = 90 + ((i * 61) % 110);
        fireflies.fillStyle(PALETTE.lanternGlow, 0.18);
        fireflies.fillCircle(fx, fy, 5);
        fireflies.fillStyle(PALETTE.lanternGlow, 0.95);
        fireflies.fillCircle(fx, fy, 1.4);
    }
    return out;
}

/** Chão e plataformas: grama, terra com pedras e raízes, por retângulo sólido. */
export function createGround(scene: Phaser.Scene, runs: Rect[]): Phaser.GameObjects.Graphics {
    const g = scene.add.graphics().setDepth(0);
    for (const run of runs) {
        // Terra.
        g.fillStyle(PALETTE.dirt);
        g.fillRect(run.x, run.y, run.width, run.height);
        // Terra mais escura embaixo.
        if (run.height >= 16) {
            g.fillStyle(PALETTE.dirtDark);
            g.fillRect(run.x, run.y + run.height - 6, run.width, 6);
        }
        // Pedras e raízes, em posições fixas dentro do retângulo.
        const stones = Math.floor(run.width / 48);
        for (let i = 0; i < stones; i += 1) {
            const sx = run.x + 16 + i * 48 + ((i * 13) % 12);
            const sy = run.y + 10 + ((i * 17) % Math.max(4, run.height - 16));
            g.fillStyle(PALETTE.stone);
            g.fillCircle(sx, sy, 2.5);
            g.fillStyle(PALETTE.root, 0.8);
            g.fillRect(sx - 6, sy + 4, 12, 1.5);
        }
        // Faixa de grama no topo, com pontas.
        g.fillStyle(PALETTE.grass);
        g.fillRect(run.x, run.y, run.width, 4);
        g.fillStyle(PALETTE.grassDark);
        for (let bx = run.x + 2; bx < run.x + run.width; bx += 7) {
            g.fillTriangle(bx, run.y, bx + 3.5, run.y - 3, bx + 7, run.y);
        }
    }
    return g;
}

/** Fundo da arena do chefe: parede avermelhada com tijolos e tochas. */
export function createArenaBackground(
    scene: Phaser.Scene,
    left: number,
    width: number,
): Phaser.GameObjects.Graphics {
    const g = scene.add.graphics().setDepth(-10);
    g.fillStyle(PALETTE.arenaWall);
    g.fillRect(left, 0, width, 272);
    g.fillStyle(PALETTE.arenaWallDark);
    g.fillRect(left, 0, width, 8);
    // Tijolos.
    g.lineStyle(1, PALETTE.arenaWallDark, 0.7);
    for (let by = 24; by < 272; by += 24) {
        g.beginPath();
        g.moveTo(left, by);
        g.lineTo(left + width, by);
        g.strokePath();
    }
    for (let bx = left + 16; bx < left + width; bx += 32) {
        g.beginPath();
        g.moveTo(bx, 8);
        g.lineTo(bx, 272);
        g.strokePath();
    }
    // Tochas nas laterais.
    for (const tx of [left + 24, left + width - 24]) {
        g.fillStyle(PALETTE.doorMetal);
        g.fillRect(tx - 2, 60, 4, 12);
        g.fillStyle(PALETTE.lanternGlow, 0.25);
        g.fillCircle(tx, 54, 10);
        g.fillStyle(PALETTE.lantern);
        g.fillCircle(tx, 54, 4);
    }
    return g;
}

/** Poste de checkpoint: base de pedra, poste e cristal (verde ativo, cinza inativo). */
export function drawCheckpointFrame(
    g: Phaser.GameObjects.Graphics,
    active: boolean,
    s: number,
): void {
    const x = (v: number): number => v * s;
    const y = (v: number): number => v * s;
    const r = (v: number): number => v * s;
    const cx = 6;
    g.fillStyle(PALETTE.stone);
    g.fillRect(x(cx - 3), y(28), x(6), y(4));
    g.fillStyle(PALETTE.checkpointPost);
    g.fillRect(x(cx - 1.5), y(10), x(3), y(18));
    g.fillStyle(PALETTE.doorMetal);
    g.fillRect(x(cx - 1.5), y(18), x(3), y(1));
    const gem = active ? PALETTE.checkpointGem : PALETTE.checkpointGemOff;
    if (active) {
        g.fillStyle(gem, 0.25);
        g.fillCircle(x(cx), y(6), r(5));
    }
    g.fillStyle(gem);
    g.fillPoints([P(x(cx), y(1)), P(x(cx + 3), y(6)), P(x(cx), y(11)), P(x(cx - 3), y(6))], true);
    g.fillStyle(0xffffff, 0.7);
    g.fillCircle(x(cx - 1), y(4.5), r(0.7));
}

/** Item de pulo duplo: pena alada âmbar com brilho. */
export function drawPickupFrame(g: Phaser.GameObjects.Graphics, s: number): void {
    const x = (v: number): number => v * s;
    const y = (v: number): number => v * s;
    const r = (v: number): number => v * s;
    const cx = 8;
    g.fillStyle(PALETTE.lanternGlow, 0.25);
    g.fillCircle(x(cx), y(8), r(7));
    // Pena: corpo alongado com barbatanas.
    g.fillStyle(PALETTE.lantern);
    g.fillPoints(
        [
            P(x(cx - 1), y(1)),
            P(x(cx + 4), y(6)),
            P(x(cx + 5), y(12)),
            P(x(cx + 1), y(15)),
            P(x(cx - 3), y(10)),
        ],
        true,
    );
    g.fillStyle(0xfff2b0);
    g.fillCircle(x(cx + 1), y(5), r(1.2));
    g.lineStyle(s * 0.7, 0xd8a83a, 0.9);
    g.beginPath();
    g.moveTo(x(cx), y(3));
    g.lineTo(x(cx + 2), y(12));
    g.strokePath();
}

/** Porta da arena: tábuas de madeira com faixas de metal. */
export function drawDoorFrame(g: Phaser.GameObjects.Graphics, s: number): void {
    const x = (v: number): number => v * s;
    const y = (v: number): number => v * s;
    for (let i = 0; i < 4; i += 1) {
        g.fillStyle(i % 2 === 0 ? PALETTE.doorWood : PALETTE.doorWoodDark);
        g.fillRect(x(i * 4), y(0), x(4), y(80));
    }
    g.fillStyle(PALETTE.doorMetal);
    g.fillRect(x(0), y(12), x(16), y(3));
    g.fillRect(x(0), y(62), x(16), y(3));
    g.lineStyle(s * 0.8, PALETTE.doorWoodDark, 0.9);
    for (let i = 1; i < 4; i += 1) {
        g.beginPath();
        g.moveTo(x(i * 4), y(0));
        g.lineTo(x(i * 4), y(80));
        g.strokePath();
    }
}

/** Alvo de treino: poste com alvo de anéis e rosto. */
export function drawDummyFrame(g: Phaser.GameObjects.Graphics, s: number): void {
    const x = (v: number): number => v * s;
    const y = (v: number): number => v * s;
    const r = (v: number): number => v * s;
    const cx = 8;
    g.fillStyle(PALETTE.trunk);
    g.fillRect(x(cx - 1.5), y(16), x(3), y(16));
    g.fillStyle(PALETTE.dummyBody);
    g.fillCircle(x(cx), y(10), r(7));
    g.fillStyle(0xe8ddc0);
    g.fillCircle(x(cx), y(10), r(5));
    g.fillStyle(PALETTE.dummyRing);
    g.fillCircle(x(cx), y(10), r(3));
    g.fillStyle(0xe8ddc0);
    g.fillCircle(x(cx), y(10), r(1.4));
    g.fillStyle(PALETTE.face);
    g.fillCircle(x(cx - 2), y(6), r(0.7));
    g.fillCircle(x(cx + 2), y(6), r(0.7));
}
