import { describe, expect, it } from 'vitest';
import level1 from '../../data/levels/level1.txt?raw';
import { mergeSolidRuns, parseLevel } from './level';

const telaX = (col: number) => col * 16 + 8;

describe('parseLevel', () => {
    it('lê tamanho, blocos e posições', () => {
        const lv = parseLevel('....\n.P.W\n####\n');
        expect(lv.cols).toBe(4);
        expect(lv.rows).toBe(3);
        expect(lv.solid[2]).toEqual([true, true, true, true]);
        expect(lv.playerStart).toEqual({ x: 24, y: 32 });
        expect(lv.enemies).toEqual([{ kind: 'walker', at: { x: 56, y: 32 } }]);
        expect(lv.dummy).toBeNull();
    });

    it('lê perseguidor e voador', () => {
        const lv = parseLevel('PCF\n###');
        expect(lv.enemies.map((e) => e.kind)).toEqual(['chaser', 'flyer']);
    });

    it('lê checkpoints e itens de habilidade', () => {
        const lv = parseLevel('PKA\n###');
        expect(lv.checkpoints).toEqual([{ x: 24, y: 16 }]);
        expect(lv.pickups).toEqual([{ kind: 'doubleJump', at: { x: 40, y: 16 } }]);
    });

    it('lê a entrada da arena e o chefe', () => {
        const lv = parseLevel('PG.B\n####');
        expect(lv.gate).toEqual({ x: 24, y: 16 });
        expect(lv.boss).toEqual({ x: telaX(3), y: 16 });
    });

    it('exige a entrada da arena quando há chefe', () => {
        expect(() => parseLevel('P.B\n###')).toThrow(/entrada da arena/);
    });

    it('lê a alavanca e exige a porta da arena', () => {
        expect(parseLevel('PLG\n###').lever).toEqual({ x: 24, y: 16 });
        expect(() => parseLevel('PL.\n###')).toThrow(/porta da arena/);
    });

    it('lê o alvo de treino', () => {
        expect(parseLevel('P.T\n###').dummy).toEqual({ x: 40, y: 16 });
    });

    it('recusa linhas com larguras diferentes', () => {
        expect(() => parseLevel('P..\n##')).toThrow(/Linha 2/);
    });

    it('recusa símbolo desconhecido', () => {
        expect(() => parseLevel('P?.\n###')).toThrow(/desconhecido/);
    });

    it('exige exatamente um P', () => {
        expect(() => parseLevel('...\n###')).toThrow(/exatamente um/);
        expect(() => parseLevel('P.P\n###')).toThrow(/exatamente um/);
    });
});

describe('mergeSolidRuns', () => {
    it('junta tiles vizinhos na horizontal', () => {
        const lv = parseLevel('P...\n####');
        expect(mergeSolidRuns(lv.solid, 16)).toEqual([{ x: 0, y: 16, width: 64, height: 16 }]);
    });

    it('junta blocos iguais empilhados na vertical', () => {
        const lv = parseLevel('P..\n##.\n##.');
        expect(mergeSolidRuns(lv.solid, 16)).toEqual([{ x: 0, y: 16, width: 32, height: 32 }]);
    });

    it('mantém separados os trechos que não se encaixam', () => {
        const lv = parseLevel('P...\n##.#');
        expect(mergeSolidRuns(lv.solid, 16)).toHaveLength(2);
    });
});

describe('level1.txt', () => {
    const lv = parseLevel(level1);
    it('tem a alavanca antes da porta', () => {
        expect(lv.lever).not.toBeNull();
        expect(lv.lever!.x).toBeLessThan(lv.gate!.x);
    });

    it('tem a arena e o chefe', () => {
        expect(lv.gate).not.toBeNull();
        expect(lv.boss).not.toBeNull();
        expect(lv.boss!.x).toBeGreaterThan(lv.gate!.x);
    });

    it('tem checkpoints e o item do pulo duplo', () => {
        expect(lv.checkpoints.length).toBeGreaterThanOrEqual(2);
        expect(lv.pickups.map((p) => p.kind)).toEqual(['doubleJump']);
    });

    it('é válido e tem chão, inimigos e alvo', () => {
        expect(lv.rows).toBe(17);
        const kinds = new Set(lv.enemies.map((e) => e.kind));
        expect(kinds).toEqual(new Set(['walker', 'chaser', 'flyer']));
        expect(lv.dummy).not.toBeNull();
        expect(lv.solid[lv.rows - 1].some(Boolean)).toBe(true);
    });
});
