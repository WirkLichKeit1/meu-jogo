# Sistemas de gameplay

## Movimentação do jogador (`src/systems/player/movement.ts`)

Lógica pura, sem Phaser, testada com Vitest. Valores em `src/data/player.ts`.

- Aceleração e desaceleração horizontais (menos controle no ar: `airControl`).
- Pulo com altura variável: soltar o botão corta a subida (`jumpCutFactor`).
- Coyote time: ainda é possível pular por `coyoteMs` depois de sair da plataforma.
- Jump buffering: um pulo apertado até `jumpBufferMs` antes de pousar é executado ao pousar.

| Parâmetro     | Valor inicial | Observação                |
| ------------- | ------------- | ------------------------- |
| maxSpeed      | 110 px/s      |                           |
| acceleration  | 900 px/s²     |                           |
| deceleration  | 1200 px/s²    |                           |
| jumpVelocity  | -330 px/s     | com gravidade 900: ~60 px |
| coyoteMs      | 90            |                           |
| jumpBufferMs  | 110           |                           |
| jumpCutFactor | 0.45          |                           |
| airControl    | 0.85          |                           |

Próximo: dash, ataque, dano e knockback.
