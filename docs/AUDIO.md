# Áudio (provisório)

Os sons são **sintetizados no código** com a Web Audio API: nenhum arquivo de áudio, nada a
baixar e nenhum asset a licenciar. Servem para validar o ritmo do jogo; o som final (e a música)
ainda não existem e dependem de decisões em aberto.

## Como funciona

- `src/audio/sounds.ts`: definição dos 16 sons como dados (onda ou ruído filtrado, varredura de
  frequência ou notas em sequência, duração e volume). Para ajustar um som, mude os números.
- `src/audio/audio.ts`: `unlockAudio()` cria/retoma o contexto de áudio e `playSound(nome)`
  toca. Os navegadores só liberam o áudio depois de um toque do jogador, por isso o contexto é
  criado no primeiro toque num botão de menu ("Jogar"). Um mesmo som não repete em menos de 35 ms.
- `src/audio/volume.ts`: quatro níveis (mudo, baixo, médio, alto), por um botão que cicla.
  `settings.volume` (padrão: médio). Fica só em memória, como as demais configurações.

## Sons e gatilhos

| Som        | Quando                                      |
| ---------- | ------------------------------------------- |
| click      | toque em qualquer botão de menu             |
| jump       | início do pulo                              |
| dash       | início do dash                              |
| attack     | início do golpe                             |
| hit        | golpe acerta um inimigo ou o alvo de treino |
| enemyKill  | inimigo derrotado                           |
| playerHit  | jogador leva dano                           |
| death      | jogador fica sem vida                       |
| checkpoint | checkpoint ativado                          |
| pickup     | item do dash                                |
| lever      | alavanca golpeada                           |
| doorOpen   | porta da arena sobe                         |
| doorClose  | porta da arena desce                        |
| bossAlert  | chefe começa o aviso (amarelo)              |
| bossCharge | chefe começa a investida                    |
| victory    | chefe derrotado                             |

## Sons que se repetem

Os sons do chefe (`bossAlert`, `bossCharge`) tocam a cada ciclo da luta. Por isso são curtos,
graves e suaves, sem onda quadrada nem ruído. Regra para sons repetitivos: ondas suaves, volume
baixo e duração curta.

## Pendente

Música; sons ambiente; mixagem (hoje todos os sons têm volumes parecidos); volumes separados
para efeitos e música; salvar o volume escolhido (persistência é da Fase 7).
