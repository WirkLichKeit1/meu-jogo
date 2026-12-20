# Changelog

## 0.18.1 - pacote 19.1 (HUD e fundo no lugar no 2×)

- Correção do HUD fora do lugar no pacote 19, achada no vídeo do dev: os
  corações, o FPS, os "golpes", a pausa e a tela cheia sumiam para fora da
  tela e os botões de ataque e pulo apareciam no topo. Causa, confirmada no
  código-fonte do Phaser 4.3.0 (`BaseCamera.centerOn`): o zoom é aplicado em
  volta do centro do viewport, e um objeto com `setScrollFactor(0)` não
  recebe o scroll da câmera — com zoom 2 ele renderiza em
  `2 × posição − (480, 270)`. A correção: a câmera do HUD é centralizada
  com o mesmo `centerOn(240, 135)` da principal (scroll -240, -135) e o HUD
  usa o fator padrão (1), renderizando em exatamente `2 × posição` e sem
  nunca se mover, já que essa câmera nunca rola.
- Correção do fundo no 2×, pelo mesmo motivo: a lua e as estrelas (fator 0)
  sumiram no vídeo do 19, e as colinas, árvores e vaga-lumes estavam
  deslocados. Cada camada de paralaxe agora nasce deslocada de
  `240 × (1 − f)` na horizontal e `135 × (1 − f)` na vertical
  (`PARALLAX_SHIFT` em `src/art/sceneryArt.ts`), o que devolve cada elemento
  para a posição 2× exata sem tocar no movimento relativo da paralaxe.
- Docs: `docs/TECHNICAL_ARCHITECTURE.md` estava desatualizado (dizia
  "pixel art ligado", que o HUD usava `setScrollFactor(0)` e que os testes
  com Vitest eram "próxima etapa", e a lista de pastas não tinha `src/art/`
  nem as cenas de pausa e vitória); corrigido, e a seção de renderização de
  `docs/ART_GUIDELINES.md` ganhou a correção do 19.1.

## 0.18.0 - pacote 19 (resolução 2× com HUD em câmera própria)

- Resolução melhorada sem quebrar o jogo: o canvas volta a ser desenhado
  em 960×540 (`RENDER_SCALE = 2`), com o navegador reduzindo no modo FIT.
  Pesquisado nos guias oficiais do Phaser 4 antes de aplicar: o Phaser 4
  não tem opção de `resolution`, e a recomendação oficial para imagem
  nítida é "tamanho de jogo maior que o canvas na página, com FIT"; o
  `zoom` do Scale Manager não serve, porque só vale no modo NONE e o FIT
  o ignora. A física, as hitboxes, o mapa e o HUD continuam nas unidades
  lógicas (480×270); só a imagem é mais nítida.
- O HUD agora tem câmera própria (`setupHudCamera` em `src/core/Camera.ts`),
  como a documentação recomenda: no Phaser 4, `setScrollFactor(0)` não
  rola com a câmera, mas continua sendo ampliado e girado junto com ela —
  foi isso que quebrou o HUD no pacote 18. A câmera do HUD tem o mesmo
  zoom 2 e não rola, não segue, não treme e não escurece na morte, então
  nenhuma posição ou fonte do HUD precisou mudar.
- Mundo e HUD em `Layer`s separados (`worldLayer`/`hudLayer` na
  `GameScene`), com cada câmera ignorando a camada do outro
  (`Camera.ignore` aceita `Layer` e esconde tudo que for adicionado a ela
  depois, inclusive objetos criados durante o jogo: partículas, porta,
  inimigos). Sem o `ignore`, cada câmera desenharia o mundo e o HUD.
- Correção da barra de carregamento do `BootScene`: com o canvas em
  960×540 ela aparecia com 1/4 do tamanho no canto superior esquerdo
  durante o `preload()`; agora a câmera lógica é configurada no `init()`,
  antes do `preload()`.

## 0.17.6 - pacote 18.6 (jogador visível no cenário escuro)

- Correção do jogador que sumia no cenário escuro e atrás dos botões de
  toque (confirmado no vídeo do playtest do 18.5): a silhueta escura de
  14×22 se perdia no chão e no céu escuros. Sem mudar a hitbox nem a
  paleta, o jogador ganhou leitura pela luz: brilho da lanterna maior e
  mais forte no desenho, olhos âmbar maiores (raio 1,0) e um brilho suave
  da lanterna ao redor dele (textura `player-glow`, 40 px, âmbar, abaixo
  do corpo, profundidade 9), que acompanha o jogador e pisca junto com
  ele quando invulnerável. Os botões de toque, pausa e tela cheia ficaram
  mais transparentes (0,12 em vez de 0,18; 0,3 quando pressionado), para o
  jogador aparecer através deles.
- Sobre o jogo borrado: esperado — o canvas é 480×270 e o navegador amplia
  no modo FIT. A volta da alta resolução (canvas 960×540 com câmera em
  zoom 2) quebraria o HUD de novo; o caminho correto, se for o caso, é uma
  segunda câmera só para o HUD (ver `docs/ART_GUIDELINES.md`).

## 0.17.5 - pacote 18.5 (correção do HUD, da porta, do item e da paleta)

- Correção do HUD todo errado: o pacote 18 desenhou o canvas em 960×540
  com a câmera principal em zoom 2, mas no Phaser 4 um objeto com
  `setScrollFactor(0)` não rola com a câmera e continua sendo ampliado e
  girado junto com ela — a documentação oficial recomenda uma segunda
  câmera só para o HUD quando a câmera principal tem zoom. Em vez de
  refazer todo o HUD numa segunda câmera, o experimento foi revertido:
  `RENDER_SCALE` volta a 1, o jogo volta a ser desenhado em 480×270 e o
  HUD fica exatamente como era antes do pacote 18 (testado e aprovado no
  pacote 17.1). A arte vetorial continua, com texturas geradas em 4×.
- Correção do item de pulo duplo/dash gigante: o tween usava `scale: 1.3`
  absoluto sobre uma imagem com escala 0,25 (`setDisplaySize` numa textura
  de 64×64), e o item pulsava até 1,3 × 64 ≈ 83 px. Agora o tween anima a
  partir da escala base (0,25 × 1,3).
- Correção da porta da arena gigante: o `setScale(1, …)` depois do
  `setDisplaySize` anulava a escala 0,25 e a porta nascia com 64×320 (o
  mundo só tem 272 px de altura). Agora abrir/fechar animam o `scaleY`
  entre a escala base (0,25) e 0.
- Correção do CSS: `image-rendering: pixelated` era para pixel art e
  serrava o texto do HUD e as linhas vetoriais finas com o canvas em
  960×540; agora é `auto`. O `fillGradientStyle` do céu passa os 4 alfas
  explicitamente.
- Paleta restaurada para a original da direção A: o Luiz disse que o jogo
  estava escuro e com falta de detalhes, e pediu detalhe — não outra
  paleta. O pacote 18 tinha clareado tudo e o resultado não tinha nada a
  ver com o original. Agora o céu, o chão, a capa e os corpos voltam às
  cores do artboard (#0d1418, #1d3338, #4b6b45, #3a2f45, #6b4a8a,
  #cfc7b0, #f4b942, #e5533d) e o detalhe fica nas formas. As cores de
  fundo/chão/arena de `COLORS` também voltam às de antes do pacote 18.

## 0.17.4 - pacote 18.4 (correção do botão Jogar do 18)

- Correção do botão "Jogar" que não iniciava o jogo e travava o menu: o
  construtor de `Enemy` chamava `syncVisual()`, que chamava `frameTexture()`
  do Boss e do Perseguidor — e esses métodos leem `state.mode`, mas `state`
  só existe depois que o `super()` termina. Na construção, `state` era
  `undefined`, a fase quebrava ao iniciar e o menu ficava congelado. Agora
  o construtor só ajusta a visibilidade, e a sincronização completa acontece
  no primeiro `update()`, com `frameTexture()` protegido contra `state`
  ausente. Lição registrada em `AGENTS.md`: nunca chamar método sobrescrito
  a partir do construtor da classe base.
- Correção nas instruções de aplicação dos patches: o unzip é sempre a
  partir de `~`, nunca de dentro de `~/meu-jogo`, senão os arquivos caem em
  `~/meu-jogo/meu-jogo/` (pasta aninhada, sem `.git`).

## 0.17.3 - pacote 18.3 (correção do menu cortado do 18)

- Correção do menu cortado no celular: o zoom da câmera do Phaser é centrado
  no meio da câmera, então só o `setZoom(2)` deixava a câmera mostrando o
  mundo de (240, 135) a (720, 405) — título e botão "Jogar" fora da tela e
  os botões de configuração cortados na borda esquerda. Agora
  `setupLogicalCamera` centraliza a câmera em (240, 135), mostrando o mundo
  lógico inteiro (0, 0) a (480, 270).

## 0.17.2 - pacote 18.2 (correção do check do 18.1)

- Correção de 3 erros de tipo do `npm run check` do pacote 18.1: o ajudante
  `P` usa `new Phaser.Math.Vector2`, então `Phaser` precisa ser importado
  como valor (não só como tipo) em `playerArt`, `enemyArt` e `sceneryArt`.

## 0.17.1 - pacote 18.1 (correção do check do 18)

- Correção de 64 erros de tipo do `npm run check` do pacote 18: `fillPoints`
  do Phaser 4 exige `Vector2`, não `{x, y}` (61 ocorrências em `playerArt`,
  `enemyArt` e `sceneryArt`); `setTintFill()` não aceita argumento no
  Phaser 4; e `boundsOf` só aceita retângulo — o item agora usa um retângulo
  16×16 próprio na checagem de coleta.

## 0.17.0 - pacote 18

- Arte vetorial gerada por código (direção A, fantasia sombria, revisada mais
  clara e detalhada): protagonista encapuzado com lanterna, 3 inimigos e chefe
  com olhos, boca e textura próprios, cenário com céu, lua, colinas, árvores,
  vaga-lumes e chão com grama e pedras, corações em forma de coração.
- Protagonista com 7 animações (parado, corrida, pulo, queda, dash, ataque,
  dano), com seleção em lógica pura (`src/systems/player/animation.ts`) e 11
  testes novos; total de testes: 141 (130 + 11).
- Renderização em alta resolução: canvas 960×540 com câmera em zoom 2, sem
  mudar física, hitboxes, mapa ou HUD (lógicos em 480×270); `pixelArt`
  desligado, para o vetorial não sair borrado.
- Volta de segurança: botão "Arte: vetorial / retângulos" no menu e na pausa
  (`settings.vectorArt`); desligado, voltam os retângulos coloridos.
- Novo `docs/ART_GUIDELINES.md` com paleta, animações, renderização e como
  adicionar um quadro novo.

## 0.16.0 - pacote 17

- Troca das habilidades: o item `A` do platô agora desbloqueia o **pulo duplo** (segundo pulo
  no ar, uma vez por salto) e derrotar o chefe desbloqueia o **dash**, para a próxima fase.
- Pulo duplo em lógica pura (`movement.ts`) com 6 testes novos; o buraco largo (6 tiles) agora
  se atravessa com pulo + pulo duplo (um pulo só alcança ~79 px; com pulo duplo, ~137 px).
- Correção do status do vertical slice e do roadmap: chefe, 3 inimigos, efeitos de combate,
  câmera e checkpoints já estavam feitos e estavam marcados como pendentes/parciais.
- Total de testes: 130 (124 + 6 do pulo duplo). Correção de contagem: o total real antes do
  pacote 17 era 124, não 125 — os dois `it.each` de `audio.test.ts` geram 19 testes (16 sons +
  3 com notas), e não 2, então a contagem por linhas `it(` subestimava o total.

## 0.15.1 - pacote 15.1

- Sons do chefe suavizados: o aviso virou um tom triangular grave e curto e a investida, um
  "tum" senoidal baixo (antes: bip de onda quadrada e rugido de ruído, insuportáveis ao repetir).

## 0.15.0 - pacote 15

- Efeitos sonoros provisórios, sintetizados no código (Web Audio): 16 sons para pulo, dash,
  golpe, acertos, dano, morte, checkpoint, item, alavanca, porta, chefe e vitória.
- Botão de volume (mudo, baixo, médio, alto) no menu principal e na pausa.
- Novo `docs/AUDIO.md`.

## 0.14.0 - pacote 14

- Interface mínima provisória: menu principal, menu de pausa (botão, ESC e pausa automática ao
  perder o foco), HUD com corações e tela de conclusão depois do chefe.
- Configurações em memória (`settings`): efeitos e info de teste.
- `GameScene.init()` zera o estado, permitindo "Jogar de novo" e voltar ao menu.
- Novo `docs/INTERFACE.md`.

## 0.13.0 - pacote 13

- Morte com tela preta (fade) e reinício: ao morrer na luta com o chefe, a porta volta a ficar
  fechada e a alavanca desativada. Regra pura em `bossFight.ts`, com testes.
- A câmera pula para o ponto de retorno ao reaparecer (também ao cair num buraco).

## 0.12.0 - pacote 12

- Alavanca (`L`) que abre a porta da arena com um golpe; a porta começa fechada. O terceiro
  checkpoint saiu (ficava perto demais do anterior) e deu lugar à alavanca.
- Chefe um pouco mais difícil: aviso 0,7 s, investida 150 px/s, cansaço 1,2 s; fase 2 a 200 px/s.
- A porta passou a ser um elemento persistente (`closeDoor`/`openDoor`), não só da luta.

## 0.11.1 - pacote 11.1

- Chefe rebalanceado: 8 de vida, dano 1, só machuca durante a investida (mais lenta e com aviso
  de 0,8 s), 1,4 s cansado depois dela; menor (24x30); fase 2 sem investida dupla.
- Sala do chefe: batente no mapa, fundo próprio visível antes de entrar e porta que desce e sobe.
- HUD (texto, botões, barra do chefe) desenhado sempre acima do mundo: as paredes não o cobrem mais.

## 0.11.0 - pacote 11

- Chefe provisório (lógica pura + testes): espera, aviso, investida e descanso; fase 2 aos 50% da vida.
- Arena de 30 colunas (mapa agora com 120 colunas), porta que se fecha, câmera fixa e barra de vida.
- Mapa: símbolos `G` e `B`; mais um checkpoint antes da arena.
- `Enemy`: `reset()` público, `hpFraction`, reaparecimento opcional (`respawnMs: null`).

## 0.10.1 - pacote 10.1

- Botões: sem o dash, ataque e pulo na mesma altura; com o dash, o layout anterior (ataque acima).
- Vitest com `isolate: false` (testes puros): mais rápido e sem o aviso de desempenho.

## 0.10.0 - pacote 10

- Checkpoints (`K`): retorno depois de morrer ou cair. Item `A` desbloqueia o dash (bloqueado no início).
- Botão `>>` escondido até desbloquear; mensagens na tela; `Effects.celebrate`.
- Fase 1: 2 checkpoints, 1 item de dash no platô, antes do buraco largo.
- Partículas voltam ao visual do pacote 9 (o dev achou melhor que o do 9.1).
- Documento `VERTICAL_SLICE.md` com o status do primeiro marco.

## 0.9.1 - pacote 9.1

- Partículas com tamanhos variados e queda leve (reprovadas pelo dev; revertidas no 0.9.2).
- Decisão registrada: comandos apertados durante o atordoamento não são guardados.

## 0.9.0 - pacote 9

- Efeitos de combate: pausa no acerto (física congelada), tremor de tela e partículas.
- `Enemy.hurt` informa se o inimigo foi derrotado; `EFFECTS.enabled` desliga os efeitos.

## 0.8.1 - pacote 8.1

- Perseguidor considera a altura do jogador (não persegue quem está em outra plataforma) e para ao chegar embaixo, em vez de vibrar.

## 0.8.0 - pacote 8

- Inimigos perseguidor (`C`) e voador (`F`), com lógica pura e testes.
- Base `Enemy` compartilhada; `Walker` passou a herdar dela.
- Mapa: símbolos `C` e `F`; a fase 1 ganhou 1 perseguidor e 2 voadores.
- Correção: dano de contato agora é de cada inimigo (antes usava a constante do dano do golpe).

## 0.7.0 - pacote 7

- Fases em texto (`level1.txt`), parser com validação e fusão de tiles em retângulos de colisão.
- Câmera que segue o jogador; fase de 90x17 tiles com buracos, plataformas, platô e torre.
- Classe `Walker`; 3 inimigos patrulheiros na fase; cair num buraco volta ao início.

## 0.6.0 - Fase 2, pacote 6

- Vida, invulnerabilidade, atordoamento e knockback (lógica pura + testes).
- Inimigo patrulheiro com 3 de vida, dano por contato e reaparecimento.
- HUD de vida; jogador volta ao início ao ficar sem vida.

## 0.5.1 - Fase 2, pacote 5.1

- Alvo de treino movido para o chão livre entre as plataformas (estava sob os botões touch).
- Contador de golpes movido para o canto superior esquerdo.

## 0.5.0 - Fase 2, pacote 5

- Golpe provisório (preparação/ativo/recuperação) com área de acerto e alvo de treino.
- `rectsOverlap` em `utils/geometry`; botão `*` e teclas Z/C.

## 0.4.0 - Fase 2, pacote 4

- Dash (solo e no ar, com recarga) na lógica pura, com testes.
- Botão `>>` e teclas X/Shift; bloco fica branco durante o dash.

## 0.3.0 - Fase 2, pacote 3

- README e workflow do GitHub Actions (`check`).
- Movimentação: aceleração, pulo variável, coyote time e jump buffering (lógica pura + testes).
- Cena de teste com duas plataformas.

## 0.2.0 - Fase 1, pacote 2

- Vitest, ESLint, Prettier e script `check`.
- Utilitários `clamp` e `approach` com testes.
- Registro de verificação (Claude x Dev).

## 0.1.2 - Fase 1, pacote 1.2

- Botão no canto superior direito para entrar e sair da tela cheia.

## 0.1.1 - Fase 1, pacote 1.1

- Tela cheia + tentativa de travar em horizontal (`src/core/Display.ts`).
- Aviso discreto em retrato, sem bloquear o jogo.

## 0.1.0 - Fase 1, pacote 1

- Projeto Vite + TypeScript 6 + Phaser 4.3.0 com versões fixadas.
- Cenas Boot, Menu e Game; bloco controlável por teclado e botões touch.
- Contador de FPS na tela.
