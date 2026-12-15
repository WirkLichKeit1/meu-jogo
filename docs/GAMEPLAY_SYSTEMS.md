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

## Dash

- Impulso horizontal na direção em que o jogador olha; durante o dash a gravidade fica desligada
  e a velocidade vertical é zerada.
- Recarga (`dashCooldownMs`) contada a partir do início do dash.
- No ar: `maxAirDashes` dashes por salto; tocar o chão devolve o dash.
- Teclado: X ou Shift. Touch: botão `>>`.
- **Temporário**: hoje o dash está sempre disponível. Depois vira habilidade desbloqueável.

| Parâmetro      | Valor inicial | Observação       |
| -------------- | ------------- | ---------------- |
| dashSpeed      | 300 px/s      |                  |
| dashMs         | 160           | distância ~48 px |
| dashCooldownMs | 450           |                  |
| maxAirDashes   | 1             |                  |

Próximo: ataque, dano e knockback.
