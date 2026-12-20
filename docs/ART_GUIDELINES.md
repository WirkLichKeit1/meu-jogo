# Direção de arte (pacote 18)

## Decisão

Direção A, fantasia sombria, em **vetorial gerado por código** — não pixel art
e não sprites desenhados à mão. O protagonista, os inimigos, o chefe, o
cenário e o HUD são desenhados com formas vetoriais em TypeScript
(`src/art/`), sem arquivos de imagem.

O movimento do protótipo vetorial convenceu o desenvolvedor, mas ele achou
o artboard original escuro demais e sem detalhe. O pacote 18 respondeu
clareando a paleta — e o resultado não tinha nada a ver com o original. O
pacote 18.5 corrige isso: a paleta volta a ser a original do artboard e o
detalhe vem das formas, não de clarear o cenário. O Luiz pediu detalhe,
não outra paleta.

## Paleta original

A paleta é a do artboard original, sem clareamento: #0d1418, #1d3338,
#4b6b45, #3a2f45, #6b4a8a, #cfc7b0, #f4b942, #e5533d.

Paleta atual (`src/art/palette.ts`):

| Uso                      | Cor               | Nota                                           |
| ------------------------ | ----------------- | ---------------------------------------------- |
| Céu (topo)               | #0d1418           | quase preto, azul-petróleo escuro              |
| Céu (base) / névoa       | #1d3338           | azul-petróleo escuro                           |
| Lua                      | #cfc7b0           | com halo e crateras                            |
| Colinas distantes        | #1d3338           |                                                |
| Copas / colinas próximas | #2e4a38 / #4b6b45 | com luz #5a7a52                                |
| Grama                    | #4b6b45           | terra #2a2118, pedras #3a4256                  |
| Capa do jogador          | #1a2027           | escura, quase preta, como no artboard          |
| Olhos do jogador         | #f4b942           | grandes, com brilho                            |
| Lanterna / âmbar         | #f4b942           | destaque de luz                                |
| Patrulheiro              | #6b4a8a           | barriga #7a5a9e, pés visíveis                  |
| Perseguidor              | #3a2f45           | espinhos, olhos de alerta #e5533d              |
| Voador                   | #2a6b5e           | asas #1d3338                                   |
| Chefe                    | #3a2f45           | crânio #cfc7b0, chifres #cfc7b0, olhos #f4b942 |
| Corações                 | #e5533d           | em forma de coração, não quadrados             |

## O que tem detalhe (e o original não tinha)

- **Protagonista:** capa com dobras e cinto com fivela, capuz com rosto em
  sombra e dois olhos âmbar visíveis, botas, lanterna na mão com brilho,
  espada no golpe, linhas de movimento no dash, e um brilho suave da
  lanterna ao redor dele (`player-glow`, pacote 18.6) para ele se ler no
  cenário escuro e atrás dos botões de toque.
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

## Renderização

O Phaser 4 não tem opção de resolução: o jogo desenha em 480×270 e o
navegador amplia no modo FIT.

O pacote 18 tentou alta resolução (canvas 960×540, `RENDER_SCALE = 2`, com
cada câmera em zoom 2), mas o zoom da câmera principal quebrou o HUD: no
Phaser 4, um objeto com `setScrollFactor(0)` não rola com a câmera, mas
continua sendo ampliado e girado junto com ela, e a documentação oficial
recomenda uma segunda câmera só para o HUD quando a câmera principal tem
zoom. O pacote 18.5 reverteu o experimento (`RENDER_SCALE = 1`): o jogo
volta a ser desenhado em 480×270, com o HUD exatamente como era antes do
pacote 18. A arte vetorial continua — as texturas são geradas em 4×, então
o detalhe se mantém. O `pixelArt` continua desligado no `Game.ts`, porque
o vetorial precisa de antisserrilhamento, e o CSS usa
`image-rendering: auto` (o `pixelated` era para pixel art e serrava o
texto do HUD e as linhas vetoriais).

Se a alta resolução voltar um dia, o HUD precisa de uma segunda câmera
própria, com os objetos do HUD num `Layer` e coordenadas de renderização
— não basta subir o zoom da câmera principal.

## Como a arte é gerada

- `src/art/textures.ts`: gera todas as texturas de personagens e itens uma
  vez, no `BootScene`, desenhando cada quadro num `Graphics` em escala 4×
  e virando textura com `generateTexture`. A textura é 4× a hitbox, então
  o detalhe do desenho se mantém quando o navegador amplia o canvas.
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

Se o FPS cair no aparelho, medir de novo antes de mexer na resolução —
a renderização já está em 1× desde o pacote 18.5.

## Como adicionar um quadro novo

1. Desenhar o quadro em `src/art/playerArt.ts` ou `src/art/enemyArt.ts`,
   nas coordenadas lógicas da hitbox, com `s` multiplicando tudo.
2. Registrar a textura em `src/art/textures.ts`.
3. Se for animação do jogador, incluir o quadro em
   `src/systems/player/animation.ts` (`ANIMATION_FRAMES`) e testar a
   seleção da animação em `animation.test.ts`.
4. Atualizar este documento com o quadro e o motivo.
