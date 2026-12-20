import type { Point } from '../world/level';

export interface FlyerConfig {
    rangeX: number;
    rangeY: number;
    periodXMs: number;
    periodYMs: number;
}

/** Posição-alvo do voador no instante `timeMs`: oscila ao redor do ponto inicial. */
export function flyerTarget(timeMs: number, start: Point, cfg: FlyerConfig): Point {
    return {
        x: start.x + Math.sin((timeMs / cfg.periodXMs) * Math.PI * 2) * cfg.rangeX,
        y: start.y + Math.sin((timeMs / cfg.periodYMs) * Math.PI * 2) * cfg.rangeY,
    };
}
