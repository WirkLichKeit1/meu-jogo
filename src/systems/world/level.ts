import type { Rect } from '../../utils/geometry';

export interface Point {
    x: number;
    y: number;
}

export type EnemyKind = 'walker' | 'chaser' | 'flyer';

export interface EnemySpawn {
    kind: EnemyKind;
    at: Point;
}

const ENEMY_SYMBOLS: Record<string, EnemyKind> = { W: 'walker', C: 'chaser', F: 'flyer' };

export interface PickupSpawn {
    kind: 'dash' | 'doubleJump';
    at: Point;
}

export interface LevelData {
    cols: number;
    rows: number;
    tileSize: number;
    widthPx: number;
    heightPx: number;
    /** solid[linha][coluna] */
    solid: boolean[][];
    /** Posições são o centro da base do tile marcado. */
    playerStart: Point;
    enemies: EnemySpawn[];
    checkpoints: Point[];
    pickups: PickupSpawn[];
    /** Início da luta contra o chefe: o jogador passa por esta posição. */
    gate: Point | null;
    boss: Point | null;
    /** Alavanca que abre a porta da arena. Sem ela, a porta começa aberta. */
    lever: Point | null;
    dummy: Point | null;
}

/**
 * Lê um mapa em texto. Legenda: `#` bloco, `.` vazio, `P` início do jogador,
 * `W` patrulheiro, `C` perseguidor, `F` voador, `T` alvo de treino, `K` checkpoint, `A` item que desbloqueia o pulo duplo, `G` entrada da arena do chefe, `B` chefe, `L` alavanca da porta. Linhas em branco são ignoradas.
 */
export function parseLevel(text: string, tileSize = 16): LevelData {
    const lines = text
        .split('\n')
        .map((l) => l.trimEnd())
        .filter((l) => l.length > 0);
    if (lines.length === 0) throw new Error('Mapa vazio');

    const cols = lines[0].length;
    const solid: boolean[][] = [];
    const enemies: EnemySpawn[] = [];
    const checkpoints: Point[] = [];
    const pickups: PickupSpawn[] = [];
    let gate: Point | null = null;
    let boss: Point | null = null;
    let lever: Point | null = null;
    const starts: Point[] = [];
    let dummy: Point | null = null;

    lines.forEach((line, r) => {
        if (line.length !== cols) {
            throw new Error(`Linha ${r + 1}: largura ${line.length}, esperado ${cols}`);
        }
        const row: boolean[] = [];
        [...line].forEach((ch, c) => {
            const point = { x: c * tileSize + tileSize / 2, y: (r + 1) * tileSize };
            switch (ch) {
                case '#':
                    row.push(true);
                    return;
                case '.':
                    break;
                case 'P':
                    starts.push(point);
                    break;
                case 'T':
                    dummy = point;
                    break;
                case 'K':
                    checkpoints.push(point);
                    break;
                case 'G':
                    gate = point;
                    break;
                case 'L':
                    lever = point;
                    break;
                case 'B':
                    boss = point;
                    break;
                case 'A':
                    pickups.push({ kind: 'doubleJump', at: point });
                    break;
                default: {
                    const kind = ENEMY_SYMBOLS[ch];
                    if (!kind) {
                        throw new Error(
                            `Linha ${r + 1}, coluna ${c + 1}: símbolo desconhecido "${ch}"`,
                        );
                    }
                    enemies.push({ kind, at: point });
                }
            }
            row.push(false);
        });
        solid.push(row);
    });

    if (starts.length !== 1) {
        throw new Error(`O mapa precisa de exatamente um "P" (encontrado: ${starts.length})`);
    }

    if (boss && !gate) throw new Error('O mapa tem chefe (B) mas não tem a entrada da arena (G)');

    if (lever && !gate) throw new Error('O mapa tem alavanca (L) mas não tem a porta da arena (G)');

    return {
        cols,
        rows: lines.length,
        tileSize,
        widthPx: cols * tileSize,
        heightPx: lines.length * tileSize,
        solid,
        playerStart: starts[0],
        enemies,
        checkpoints,
        pickups,
        gate,
        boss,
        lever,
        dummy,
    };
}

/** Junta tiles sólidos vizinhos em poucos retângulos (menos corpos de física). */
export function mergeSolidRuns(solid: boolean[][], tileSize: number): Rect[] {
    const out: Rect[] = [];
    const open = new Map<string, Rect>();

    solid.forEach((row, r) => {
        const current = new Set<string>();
        let c = 0;
        while (c < row.length) {
            if (!row[c]) {
                c += 1;
                continue;
            }
            const start = c;
            while (c < row.length && row[c]) c += 1;
            const key = `${start}:${c - start}`;
            const prev = open.get(key);
            if (prev && prev.y + prev.height === r * tileSize) {
                prev.height += tileSize;
            } else {
                const rect = {
                    x: start * tileSize,
                    y: r * tileSize,
                    width: (c - start) * tileSize,
                    height: tileSize,
                };
                out.push(rect);
                open.set(key, rect);
            }
            current.add(key);
        }
        for (const key of [...open.keys()]) if (!current.has(key)) open.delete(key);
    });

    return out;
}
