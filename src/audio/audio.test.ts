import { describe, expect, it } from 'vitest';
import { SOUNDS } from './sounds';
import { nextVolumeIndex, VOLUME_LEVELS, VOLUME_NAMES, volumeGain } from './volume';

describe('sons', () => {
    const entries = Object.entries(SOUNDS);

    it('têm 16 sons definidos', () => {
        expect(entries).toHaveLength(16);
    });

    it.each(entries)('%s: valores válidos', (_name, def) => {
        expect(def.from).toBeGreaterThan(0);
        expect(def.to).toBeGreaterThan(0);
        expect(def.durationMs).toBeGreaterThanOrEqual(20);
        expect(def.durationMs).toBeLessThanOrEqual(1500);
        expect(def.volume).toBeGreaterThan(0);
        expect(def.volume).toBeLessThanOrEqual(1);
    });

    it.each(entries.filter(([, d]) => d.notes))('%s: duração bate com as notas', (_n, def) => {
        expect(def.durationMs).toBe(def.notes!.length * def.noteMs!);
    });
});

describe('volume', () => {
    it('tem um nome para cada nível', () => {
        expect(VOLUME_NAMES).toHaveLength(VOLUME_LEVELS.length);
    });
    it('cicla e volta ao início', () => {
        expect(nextVolumeIndex(0)).toBe(1);
        expect(nextVolumeIndex(VOLUME_LEVELS.length - 1)).toBe(0);
    });
    it('mudo é zero e os níveis crescem', () => {
        expect(volumeGain(0)).toBe(0);
        expect(volumeGain(1)).toBeLessThan(volumeGain(2));
        expect(volumeGain(2)).toBeLessThan(volumeGain(3));
    });
    it('índices inválidos ficam presos aos limites', () => {
        expect(volumeGain(-5)).toBe(0);
        expect(volumeGain(99)).toBe(volumeGain(VOLUME_LEVELS.length - 1));
    });
});
