# Direção de arte (pacote 18)

## Decisão

Direção A, fantasia sombria, em **vetorial gerado por código** — não pixel art
e não sprites desenhados à mão. O protagonista, os inimigos, o chefe, o
cenário e o HUD são desenhados com formas vetoriais em TypeScript
(`src/art/`), sem arquivos de imagem.

O movimento do protótipo vetorial convenceu o desenvolvedor, mas ele achou
o artboard original escuro demais e sem detalhe. Por isso esta versão é a
direção A **revisada**: mais clara e com mais informação.

## Paleta revisada

Base do artboard original: #0d1418, #1d3338, #4b6b45, #3a2f45, #6b4a8a,
#cfc7b0, #f4b942, #e5533d. O problema era a base quase preta: jogador,
inimigos e cenário viravam silhuetas sem leitura em tela pequena.

Paleta atual (`src/art/palette.ts`):

| Uso                      | Cor               | Nota                                           |
| ------------------------ | ----------------- | ---------------------------------------------- |
| Céu (topo)               | #2e5a63           | azul-petróleo claro, não preto                 |
| Céu (base) / névoa       | #4a7a72           | verde-azulado claro                            |
| Lua                      | #f2e8c9           | com halo e crateras                            |
| Colinas distantes        | #3d6b52           |                                                |
| Copas / colinas próximas | #2f5a44 / #4b7a4a | com luz #6b9a5a                                |
| Grama                    | #7ab35e           | terra #5a4632, pedras #8a7a68                  |
| Capa do jogador          | #2b3a55           | azul-acinzentada, não preta                    |
| Olhos do jogador         | #ffd76b           | grandes, com brilho                            |
| Lanterna / âmbar         | #f4b942           | destaque de luz                                |
| Patrulheiro              | #7a4fa3           | barriga #9a6fc3, pés visíveis                  |
| Perseguidor              | #5a3a7a           | espinhos, olhos de alerta #ff6b4a              |
| Voador                   | #3fae9a           | asas #2a7a6e                                   |
| Chefe                    | #4a2f5a           | crânio #e8ddc0, chifres #cfc7b0, olhos #ff9a3d |
| Corações                 | #e5533d           | em forma de coração, não quadrados             |

## O que tem detalhe (e o original não tinha)

- **Protagonista:** capa com dobras e cinto com fivela, capuz com rosto em
  sombra e dois olhos âmbar visíveis, botas, lanterna na mão com brilho,
  espada no golpe, linhas de movimento no dash.
- **Patrulheiro:** corpo com barriga, brilho, boca, olhos com pupila e pés
  que alternam ao andar.
- **Perseguidor:** espinhos, barriga, olhos de alerta grandes e boca aberta
  no aviso, pés que alternam.
- **Voador:** asas que sobem e descem, barriga clara, olhos e presas.
- **Chefe:** corpo grande com rachaduras, braços, chifres curvados, crânio
  com mandíbula e dentes, olhos que crescem no aviso e fecham no cansaço.
- **Cenário:** céu com gradiente, lua com halo, estrelas, colinas em
  paralaxe, árvores com tronco e copa com luz, vaga-lumes, chão com grama,
  terra, pedras e raízes, arena com tijolos e tochas.
- **Mundo:** checkpoint com poste e cristal, item de pulo duplo como pena
  alada âmbar, porta de tábuas com faixas de metal, alvo de treino com
  anéis e rosto, corações em forma de coração.

## Animações do protagonista

Lógica pura em `src/systems/player/animation.ts`, com testes. Prioridade:
dano, dash, ataque, ar (pulo/queda), corrida, parado.

| Animação | Quadros | Ritmo                                                  |
| -------- | ------- | ------------------------------------------------------ |
| idle     | 2       | 450 ms por quadro (respiração, lanterna balançando)    |
| run      | 4       | 140 ms por quadro (pernas, capa e lanterna alternando) |
| jump     | 1       | pernas recolhidas, capa aberta                         |
| fall     | 1       | pernas para baixo, capa para cima                      |
| dash     | 1       | capa esticada, linhas de movimento                     |
| attack   | 1       | espada estendida com arco                              |
| hurt     | 1       | olhos fechados, corpo recuado                          |

## Renderização em alta resolução

O Phaser 4 não tem opção de resolução. Sem ela, o jogo desenhava em
480×270 e o navegador ampliava, o que deixaria o vetorial borrado — o
teste seria injusto.

Solução do pacote 18: o canvas é desenhado em 960×540 (`RENDER_SCALE = 2`
em `src/core/Config.ts`) e cada câmera usa zoom 2 (`src/core/Camera.ts`),
mostrando os mesmos 480×270 lógicos. A física, as hitboxes, o mapa e o HUD
continuam nas unidades lógicas; só a imagem é mais nítida. O `pixelArt`
foi desligado no `Game.ts`, porque o vetorial precisa de antisserrilhamento.

## Como a arte é gerada

- `src/art/textures.ts`: gera todas as texturas de personagens e itens uma
  vez, no `BootScene`, desenhando cada quadro num `Graphics` em escala 4×
  e virando textura com `generateTexture`. A textura é 4× a hitbox, então
  cada pixel lógico é desenhado com 2 pixels de textura.
- `src/art/playerArt.ts`, `src/art/enemyArt.ts`: desenho de cada quadro.
- `src/art/sceneryArt.ts`: fundo (céu, lua, estrelas, colinas, árvores,
  vaga-lumes), chão, arena, checkpoint, item, porta e alvo.
- A física **não** mudou: o retângulo continua sendo a hitbox do jogador e
  dos inimigos. A arte é uma imagem separada que segue o corpo a cada
  quadro (`Enemy.syncVisual`, `GameScene.updatePlayerVisual`). Se a imagem
  falhar, a lógica continua intacta.

## Volta de segurança

`settings.vectorArt` (menu principal e pausa, botão "Arte: vetorial /
retângulos") desliga a arte vetorial de personagens, chão e fundo e volta
aos retângulos coloridos. A mudança vale a partir do próximo início de
fase (menu) ou de "Jogar de novo". Os itens pequenos (checkpoint, item,
porta, alvo e corações) usam as texturas vetoriais nos dois modos.

Se o FPS cair no aparelho, medir de novo e, se preciso, baixar o
`RENDER_SCALE` para 1 num próximo pacote — a lógica não muda.

## Como adicionar um quadro novo

1. Desenhar o quadro em `src/art/playerArt.ts` ou `src/art/enemyArt.ts`,
   nas coordenadas lógicas da hitbox, com `s` multiplicando tudo.
2. Registrar a textura em `src/art/textures.ts`.
3. Se for animação do jogador, incluir o quadro em
   `src/systems/player/animation.ts` (`ANIMATION_FRAMES`) e testar a
   seleção da animação em `animation.test.ts`.
4. Atualizar este documento com o quadro e o motivo.
