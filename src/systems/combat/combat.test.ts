import { describe, expect, it } from 'vitest';
import { patrolDirection } from '../enemy/patrol';
import { createHealth, isDead, takeDamage, tickHealth } from './health';
import { knockbackVelocity } from './knockback';

const opts = { invulnMs: 500, stunMs: 200 };

describe('vida', () => {
    it('aplica dano e liga invulnerabilidade e atordoamento', () => {
        const r = takeDamage(createHealth(5), 2, opts);
        expect(r.applied).toBe(true);
        expect(r.health).toMatchObject({ hp: 3, invulnMs: 500, stunMs: 200 });
    });

    it('ignora dano durante a invulnerabilidade', () => {
        const first = takeDamage(createHealth(5), 1, opts).health;
        const second = takeDamage(first, 1, opts);
        expect(second.applied).toBe(false);
        expect(second.health.hp).toBe(4);
    });

    it('volta a levar dano depois que a invulnerabilidade acaba', () => {
        const hit = takeDamage(createHealth(5), 1, opts).health;
        const later = tickHealth(hit, 600);
        expect(later.invulnMs).toBe(0);
        expect(takeDamage(later, 1, opts).applied).toBe(true);
    });

    it('não passa de zero e marca como morto', () => {
        const h = takeDamage(createHealth(1), 5, opts).health;
        expect(h.hp).toBe(0);
        expect(isDead(h)).toBe(true);
    });

    it('morto não leva mais dano', () => {
        const dead = tickHealth(takeDamage(createHealth(1), 1, opts).health, 1000);
        expect(takeDamage(dead, 1, opts).applied).toBe(false);
    });
});

describe('knockback', () => {
    it('empurra para a direita quando o alvo está à direita da origem', () => {
        expect(knockbackVelocity(10, 20, 100, -50)).toEqual({ vx: 100, vy: -50 });
    });
    it('empurra para a esquerda quando o alvo está à esquerda', () => {
        expect(knockbackVelocity(20, 10, 100, -50)).toEqual({ vx: -100, vy: -50 });
    });
});

describe('patrulha', () => {
    it('mantém a direção dentro dos limites', () => {
        expect(patrolDirection(150, 1, 100, 200)).toBe(1);
        expect(patrolDirection(150, -1, 100, 200)).toBe(-1);
    });
    it('inverte nos limites', () => {
        expect(patrolDirection(200, 1, 100, 200)).toBe(-1);
        expect(patrolDirection(100, -1, 100, 200)).toBe(1);
    });
});
