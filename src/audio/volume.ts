export const VOLUME_LEVELS = [0, 0.25, 0.5, 0.85] as const;
export const VOLUME_NAMES = ['mudo', 'baixo', 'médio', 'alto'] as const;

/** Próximo nível do botão de volume (cicla: mudo, baixo, médio, alto, mudo...). */
export const nextVolumeIndex = (i: number): number => (i + 1) % VOLUME_LEVELS.length;

/** Ganho (0 a 1) de um nível; índices inválidos ficam presos aos limites. */
export const volumeGain = (i: number): number =>
    VOLUME_LEVELS[Math.min(Math.max(Math.trunc(i), 0), VOLUME_LEVELS.length - 1)];
