# Formato de fases (texto)

Fases são arquivos de texto em `src/data/levels/` (hoje: `level1.txt`), editáveis com o micro.
Cada caractere é um tile de 16x16 px. Todas as linhas precisam ter a mesma largura.

| Símbolo | Significado                       |
| ------- | --------------------------------- |
| `#`     | bloco sólido                      |
| `.`     | vazio                             |
| `P`     | início do jogador (exatamente um) |
| `W`     | inimigo patrulheiro               |
| `T`     | alvo de treino                    |

Marcadores ficam sobre o chão: a posição é o centro da base do tile. O voador `F` pode ficar
no ar e oscila ao redor do ponto marcado.

## Regras

- O parser (`src/systems/world/level.ts`) recusa linhas de larguras diferentes, símbolos
  desconhecidos e mapas sem exatamente um `P`, com a linha e a coluna do erro.
- Tiles sólidos vizinhos são fundidos em poucos retângulos (menos corpos de física).
- O fundo do mapa é aberto: cair num buraco devolve o jogador ao início.
- Arena do chefe: o mapa precisa desenhar o **batente** (blocos `#` nas linhas 0 a 9 das duas
  colunas antes da arena, deixando um vão de 5 tiles de altura). A porta desce nesse vão, uma
  coluna antes do `G`, e a câmera fica fixa na arena (30 colunas = 1 tela). O fundo da sala é
  desenhado automaticamente a partir do `G`.
- Com um `L` no mapa, a porta da arena começa **fechada** e abre quando o jogador golpeia a
  alavanca (um texto "golpeie" aparece sobre ela). Sem `L`, a porta começa aberta. Se o jogador morrer, a porta abre e o chefe volta com vida cheia.
- Altura atual de 17 linhas (272 px) para caber na tela de 270 px.

## Referências para desenhar fases (valores atuais)

- Altura máxima do pulo: ~60 px (3,75 tiles). Dash: ~48 px (3 tiles).
- Buraco de 4 tiles: só pulando. Buraco de 6 tiles: pulo + pulo duplo.
