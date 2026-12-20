export interface Hitstop {
    remainingMs: number;
}

export const initialHitstop = (): Hitstop => ({ remainingMs: 0 });

/** Inicia (ou prolonga) a pausa do acerto; nunca encurta uma pausa em andamento. */
export const startHitstop = (h: Hitstop, ms: number): Hitstop => ({
    remainingMs: Math.max(h.remainingMs, ms),
});

export const tickHitstop = (h: Hitstop, dtMs: number): Hitstop => ({
    remainingMs: Math.max(0, h.remainingMs - dtMs),
});

export const isFrozen = (h: Hitstop): boolean => h.remainingMs > 0;
