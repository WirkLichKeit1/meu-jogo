# Sistemas de gameplay

## Movimentação do jogador (`src/systems/player/movement.ts`)

Lógica pura, sem Phaser, testada com Vitest. Valores em `src/data/player.ts`.

- Aceleração e desaceleração horizontais (menos controle no ar: `airControl`).
- Pulo com altura variável: soltar o botão corta a subida (`jumpCutFactor`).
- Coyote time: ainda é possível pular por `coyoteMs` depois de sair da plataforma.
- Jump buffering: um pulo apertado até `jumpBufferMs` antes de pousar é executado ao pousar.

| Parâmetro          | Valor inicial | Observação                            |
| ------------------ | ------------- | ------------------------------------- |
| maxSpeed           | 110 px/s      |                                       |
| acceleration       | 900 px/s²     |                                       |
| deceleration       | 1200 px/s²    |                                       |
| jumpVelocity       | -330 px/s     | com gravidade 900: ~60 px             |
| doubleJumpVelocity | -330 px/s     | segundo pulo no ar, uma vez por salto |
| coyoteMs           | 90            |                                       |
| jumpBufferMs       | 110           |                                       |
| jumpCutFactor      | 0.45          |                                       |
| airControl         | 0.85          |                                       |

## Pulo duplo

- Segundo pulo no ar, com o mesmo botão de pulo, uma vez por salto; tocar o chão devolve o pulo duplo.
- Só funciona depois de desbloqueado: o item `A` do platô desbloqueia o pulo duplo.
- O pulo normal no chão e o coyote time não gastam o pulo duplo.
- O buraco largo (6 tiles, 96 px) só se atravessa com pulo + pulo duplo: um pulo só alcança ~79 px.

## Animações do protagonista (pacote 18)

Arte vetorial gerada por código, com 7 animações (ver `docs/ART_GUIDELINES.md`).
A seleção é lógica pura em `src/systems/player/animation.ts`, com prioridade:
dano, dash, ataque, ar (pulo/queda), corrida, parado. A física e as hitboxes
não mudaram: a arte é uma imagem que segue o retângulo do jogador.

## Dash

- Impulso horizontal na direção em que o jogador olha; durante o dash a gravidade fica desligada
  e a velocidade vertical é zerada.
- Recarga (`dashCooldownMs`) contada a partir do início do dash.
- No ar: `maxAirDashes` dashes por salto; tocar o chão devolve o dash.
- Teclado: X ou Shift. Touch: botão `>>`.
- Bloqueado no início: o dash é a recompensa por derrotar o chefe, para a próxima fase. Antes disso, o botão `>>` fica escondido.

| Parâmetro      | Valor inicial | Observação       |
| -------------- | ------------- | ---------------- |
| dashSpeed      | 300 px/s      |                  |
| dashMs         | 160           | distância ~48 px |
| dashCooldownMs | 450           |                  |
| maxAirDashes   | 1             |                  |

## Ataque (provisório)

O estilo de combate é decisão em aberto; este golpe existe para validar a base técnica.

- Fases: preparação, ativo (área de acerto) e recuperação, em `src/systems/player/attack.ts`.
- Área de acerto retangular à frente do jogador (`reachX`, `height`), na direção em que ele olha.
- Cada alvo só leva um acerto por golpe (`swingId`).
- O jogador continua podendo andar, pular e dar dash durante o golpe (a definir).
- Alvo de treino na cena: pisca e conta os golpes. Teclado: Z ou C. Touch: botão `*`.

| Parâmetro  | Valor inicial |
| ---------- | ------------- |
| startupMs  | 60            |
| activeMs   | 100           |
| recoveryMs | 150           |
| reachX     | 26 px         |
| height     | 20 px         |

## Combate (provisório)

Lógica pura em `src/systems/combat` e `src/systems/enemy`; valores em `src/data/combat.ts`.

- Vida com invulnerabilidade e atordoamento depois de levar dano (`health.ts`).
- Knockback: empurrão para longe da origem do golpe (`knockback.ts`).
- Inimigo patrulheiro: anda entre dois limites e inverte (`patrol.ts`). 3 de vida, 1 de dano por contato.
- O jogador atravessa o inimigo; encostar causa dano e empurra para longe. Atordoado, o jogador perde o controle por 220 ms e fica piscando durante a invulnerabilidade (800 ms).
- O golpe do jogador causa 1 de dano, empurra o inimigo e acerta cada alvo uma vez por golpe.
- Inimigo derrotado reaparece em 2 s; jogador sem vida volta ao início com a vida cheia.

| Parâmetro            | Valor inicial |
| -------------------- | ------------- |
| vida do jogador      | 5             |
| invulnerabilidade    | 800 ms        |
| atordoamento         | 220 ms        |
| knockback do jogador | 160 x, -140 y |
| vida do inimigo      | 3             |
| velocidade           | 40 px/s       |

## Inimigos provisórios

Todos herdam de `src/entities/Enemy.ts` (vida, knockback, atordoamento, reaparecimento em 2 s).
Valores em `src/data/combat.ts`; lógica pura em `src/systems/enemy`.

| Inimigo     | Símbolo | Vida | Comportamento                                                                                                                                                                                                                                                                                      |
| ----------- | ------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Patrulheiro | `W`     | 3    | anda entre dois limites (raio 55 px) e inverte                                                                                                                                                                                                                                                     |
| Perseguidor | `C`     | 3    | avisa (amarelo, 350 ms), persegue a 75 px/s e volta para casa se você fugir; só persegue até 110 px do ponto inicial. Não sobe plataformas: se você está parado em outro nível (mais de 24 px de diferença de altura), ele não persegue. No ar ele ignora a altura. Para ao chegar embaixo de você |
| Voador      | `F`     | 2    | sem gravidade, oscila ao redor do ponto marcado (60 px de lado, 14 px de altura)                                                                                                                                                                                                                   |

Cada inimigo tem o seu dano de contato (hoje 1 para todos).

## Efeitos de combate (provisórios)

Em `src/effects/Effects.ts`; valores em `src/data/effects.ts`; lógica pura em `src/systems/effects`.

- **Pausa no acerto (hitstop):** o jogo congela por um instante (física e lógica) ao acertar ou ser
  acertado. Entradas feitas durante a pausa ficam guardadas, então nenhum toque se perde.
- **Entradas:** durante a pausa (60 a 110 ms) pulo, dash e ataque ficam guardados e valem logo
  depois. Já o atordoamento depois de levar dano (220 ms) é perda de controle de verdade: o que
  for apertado nesse intervalo é descartado. Decisão do desenvolvedor: não guardar comandos
  durante o atordoamento.
- **Tremor de tela:** leve ao acertar um inimigo, forte ao levar dano.
- **Partículas:** pequenos quadrados que se espalham e somem (explosão maior ao derrotar).
- O interruptor está em `settings.effects` (menu principal e menu de pausa).

| Situação       | Pausa  | Tremor        | Partículas |
| -------------- | ------ | ------------- | ---------- |
| acerto         | 60 ms  | 80 ms, leve   | 6          |
| inimigo morto  | 110 ms | 80 ms, leve   | 12         |
| jogador ferido | 90 ms  | 160 ms, forte | 8          |

## Checkpoints e habilidades (pacotes 10 e 17)

- **Checkpoint** (`K` no mapa): ao encostar, fica verde, mostra "Checkpoint" e vira o ponto de
  retorno. Morrer ou cair num buraco leva ao último checkpoint ativo (ou ao início, se nenhum).
- **Pulo duplo bloqueado no início.** O item `A` (losango amarelo) o desbloqueia: aparece a
  mensagem "Pulo duplo desbloqueado! (aperte pulo no ar)". Antes disso, o segundo pulo não funciona.
- **Dash bloqueado no início.** O dash é a recompensa por derrotar o chefe: aparece o botão `>>`
  e a mensagem "Chefe derrotado! Dash desbloqueado!". Teclado: X ou Shift. Antes disso, o dash não funciona.
- **Botões de ação:** sem o dash, ataque e pulo ficam lado a lado, na mesma altura. Ao
  desbloquear o dash, o ataque sobe e dash e pulo ficam lado a lado. O layout muda de novo
  quando surgirem mais botões.
- **Porta de acesso:** o buraco largo (6 tiles) só se atravessa com pulo + pulo duplo. O item fica no
  platô, antes dele.
- O último checkpoint tocado vale, inclusive um anterior, se o jogador voltar (só um fica verde
  por vez). Decisão em aberto: manter assim, só avançar, ou ativar com um botão de interação.
- Checkpoint e habilidades ficam só em memória: recarregar a página reinicia tudo. Salvamento
  é da Fase 7.
- Lógica pura em `src/systems/world/checkpoints.ts` e `src/systems/progress/abilities.ts`.

## Morte e reinício

- Sem vida, o jogo congela e a tela **escurece** (0,5 s), fica preta por 1,2 s e volta (0,5 s),
  com o jogador no último checkpoint e a vida cheia. Valores em `PLAYER_DEATH`.
- Cair num buraco continua **instantâneo** (sem tela preta) e não tira vida.
- Se a morte acontecer **durante a luta contra o chefe**, o reinício é completo: o chefe volta
  com vida cheia, a porta volta a ficar **fechada** e a alavanca **desativada** (é preciso
  golpeá-la de novo). Sem alavanca no mapa, a porta abre. Fora da luta, ou com o chefe já
  derrotado, a porta e a alavanca não mudam (regra em `src/systems/world/bossFight.ts`).
- A câmera pula direto para o ponto de retorno em vez de deslizar.
- Continuam valendo: pulo duplo desbloqueado, checkpoint ativo e inimigos comuns (que reaparecem sozinhos). O dash só é desbloqueado ao derrotar o chefe, então morrer na luta não o desbloqueia.

## Chefe (provisório)

Lógica pura em `src/systems/enemy/boss.ts`; entidade em `src/entities/Boss.ts`; valores em
`BOSS` (`src/data/combat.ts`). Boa parte do design do chefe ainda é decisão em aberto.

Desenhado para ser jogável no toque do celular, com os botões e a sala que temos hoje: a luta é
**desviar de uma investida lenta e punir o chefe cansado**, sem exigir pular, dar dash e atacar
ao mesmo tempo.

- **Sala e porta:** depois da torre há um batente (2 colunas, vão de 5 tiles) e a arena, de
  fundo mais escuro e avermelhado, visível antes de entrar. A porta (marrom) começa **fechada**.
  Para abri-la, **golpeie a alavanca** (a poucos tiles da porta, texto "golpeie"): não é preciso
  um botão novo. Ao cruzar a entrada, a porta **desce** atrás do jogador, a câmera trava na arena
  e aparece a barra "CHEFE". A porta sobe ao vencer ou ao morrer, e a alavanca continua ativada, exceto se o jogador morrer na luta.
- **Ciclo:** espera, **avisa** (fica amarelo, 0,7 s) virado para o jogador, **investe** na
  direção travada no aviso e fica **cansado** (cor opaca, 1,2 s). O cansaço é a hora de atacar.
- **Só a investida machuca.** Encostar nele parado, avisando ou cansado não tira vida.
- **Fase 2** (a partir de 50% da vida): avisa mais rápido (0,48 s) e investe mais rápido.
- 8 de vida (8 golpes), sem knockback e sem atordoamento. Dano da investida: 1 (você tem 5).
- Se o jogador morrer na luta: ver "Morte e reinício" abaixo.
- Derrotado: a porta sobe, mensagem "Chefe derrotado! Dash desbloqueado!" e ele não reaparece (nesta sessão).
- Recompensa: o dash, para a próxima fase. A fase de teste termina aqui (tela de conclusão é da Fase 7).

| Parâmetro | Fase 1              | Fase 2              |
| --------- | ------------------- | ------------------- |
| espera    | 600 ms              | 450 ms              |
| aviso     | 700 ms              | 480 ms              |
| investida | 150 px/s por 600 ms | 200 px/s por 600 ms |
| cansaço   | 1200 ms             | 1200 ms             |
