export type AbilityKind = 'dash' | 'doubleJump';

export interface Abilities {
    dash: boolean;
    doubleJump: boolean;
}

export const initialAbilities = (): Abilities => ({ dash: false, doubleJump: false });

export const unlockAbility = (a: Abilities, kind: AbilityKind): Abilities => ({
    ...a,
    [kind]: true,
});
