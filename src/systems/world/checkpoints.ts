import { rectsOverlap, type Rect } from '../../utils/geometry';

/** Índice do primeiro checkpoint tocado pelo jogador, ou null. */
export function touchedCheckpoint(player: Rect, checkpoints: Rect[]): number | null {
    const i = checkpoints.findIndex((c) => rectsOverlap(player, c));
    return i === -1 ? null : i;
}
