export type AbilityKind = 'dash';

export interface Abilities {
  dash: boolean;
}

export const initialAbilities = (): Abilities => ({ dash: false });

export const unlockAbility = (a: Abilities, kind: AbilityKind): Abilities => ({
  ...a,
  [kind]: true,
});
