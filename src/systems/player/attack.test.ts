import { describe, expect, it } from 'vitest';
import { attackHitbox, initialAttackState, stepAttack, type AttackConfig } from './attack';

const cfg: AttackConfig = { startupMs: 50, activeMs: 100, recoveryMs: 150, reachX: 20, height: 10 };
const idle = initialAttackState;

describe('stepAttack', () => {
    it('fica parado sem input', () => {
        expect(stepAttack(idle(), false, 16, cfg).phase).toBe('idle');
    });

    it('inicia o golpe ao apertar', () => {
        const s = stepAttack(idle(), true, 16, cfg);
        expect(s.phase).toBe('startup');
        expect(s.swingId).toBe(1);
    });

    it('passa por preparação, ativo, recuperação e volta a idle', () => {
        let s = stepAttack(idle(), true, 16, cfg);
        s = stepAttack(s, false, 60, cfg);
        expect(s.phase).toBe('active');
        s = stepAttack(s, false, 100, cfg);
        expect(s.phase).toBe('recovery');
        s = stepAttack(s, false, 150, cfg);
        expect(s.phase).toBe('idle');
    });

    it('não reinicia nem cria novo golpe enquanto ocupado', () => {
        let s = stepAttack(idle(), true, 16, cfg);
        s = stepAttack(s, true, 16, cfg);
        expect(s.swingId).toBe(1);
    });

    it('um novo golpe depois de terminar tem outro id', () => {
        let s = stepAttack(idle(), true, 16, cfg);
        s = stepAttack(s, false, 400, cfg);
        expect(s.phase).toBe('idle');
        s = stepAttack(s, true, 16, cfg);
        expect(s.swingId).toBe(2);
    });

    it('com quadro muito longo, atravessa várias fases de uma vez', () => {
        const s = stepAttack(stepAttack(idle(), true, 16, cfg), false, 10_000, cfg);
        expect(s.phase).toBe('idle');
    });
});

describe('attackHitbox', () => {
    it('fica à direita quando olha para a direita', () => {
        expect(attackHitbox(100, 50, 1, 14, cfg)).toEqual({ x: 107, y: 45, width: 20, height: 10 });
    });
    it('fica à esquerda quando olha para a esquerda', () => {
        expect(attackHitbox(100, 50, -1, 14, cfg)).toEqual({ x: 73, y: 45, width: 20, height: 10 });
    });
});
