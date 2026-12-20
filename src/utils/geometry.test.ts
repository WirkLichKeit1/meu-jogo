import { describe, expect, it } from 'vitest';
import { rectsOverlap } from './geometry';

const box = { x: 0, y: 0, width: 10, height: 10 };

describe('rectsOverlap', () => {
    it('detecta sobreposição', () => {
        expect(rectsOverlap(box, { x: 5, y: 5, width: 10, height: 10 })).toBe(true);
    });
    it('ignora retângulos afastados', () => {
        expect(rectsOverlap(box, { x: 20, y: 0, width: 5, height: 5 })).toBe(false);
    });
    it('encostar nas bordas não conta', () => {
        expect(rectsOverlap(box, { x: 10, y: 0, width: 5, height: 5 })).toBe(false);
    });
});
