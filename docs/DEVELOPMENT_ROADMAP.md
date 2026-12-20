# Roadmap de desenvolvimento (status)

Baseado no item 11 do documento-mestre. Legenda: **feito** (aprovado no aparelho),
**parcial** (provisório ou incompleto), **pendente**.

Observação: parte da Fase 3 (combate) foi feita antes de terminar a Fase 2, porque a base técnica
da movimentação ficou pronta primeiro e o personagem/animações dependem de decisões de arte.

## Fase 1: Fundação

| Item                       | Status  | Nota                                                                                                         |
| -------------------------- | ------- | ------------------------------------------------------------------------------------------------------------ |
| Termux e Node.js           | feito   |                                                                                                              |
| Projeto Vite + TypeScript  | feito   | TypeScript 6 (`tsc6`), ver arquitetura                                                                       |
| Phaser                     | feito   | 4.3.0                                                                                                        |
| Arquitetura inicial        | feito   |                                                                                                              |
| Resolução e câmera         | feito   | 480x270 lógicos, renderização 960x540 (2×, pacote 19); câmera com zoom 2 e HUD em câmera própria (pacote 19) |
| Cenas                      | feito   | Boot, Menu, Game                                                                                             |
| Carregamento de assets     | parcial | barra de progresso; ainda sem assets reais                                                                   |
| Testar no navegador mobile | feito   |                                                                                                              |

## Fase 2: Personagem e movimentação

| Item                          | Status   | Nota                                               |
| ----------------------------- | -------- | -------------------------------------------------- |
| Personagem original           | pendente | retângulo provisório; depende de decisão de arte   |
| Animações                     | pendente | depende do personagem                              |
| Física e colisões             | feito    | chão e plataformas                                 |
| Pulo                          | feito    | variável, coyote time, jump buffering              |
| Pulo duplo                    | feito    | desbloqueável no platô (pacote 17)                 |
| Dash                          | feito    | recompensa do chefe (pacote 17)                    |
| Controles touch               | feito    | 5 botões + tela cheia                              |
| Ajustes de movimentação       | parcial  | valores iniciais aprovados; refinar em fases reais |
| Entrega: pequena fase jogável | parcial  | fase de 120 colunas jogável; sem arte final        |

## Fase 3: Combate e inimigos

| Item               | Status  | Nota                                          |
| ------------------ | ------- | --------------------------------------------- |
| Sistema de vida    | feito   | invulnerabilidade e atordoamento              |
| Ataques            | parcial | golpe provisório; estilo de combate em aberto |
| Hitboxes           | feito   |                                               |
| Dano e knockback   | feito   |                                               |
| IA                 | parcial | patrulha, perseguição e voo                   |
| Três inimigos      | feito   | 3 de 3 (provisórios)                          |
| Efeitos de combate | feito   | hitstop, tremor e partículas (pacote 9)       |

## Fase 4: Mundo e exploração

| Item                           | Status   | Nota                                                   |
| ------------------------------ | -------- | ------------------------------------------------------ |
| Pipeline de mapas              | parcial  | formato em texto, parser validado, colisão por tiles   |
| Três regiões                   | pendente | o slice pede só uma pequena área                       |
| Transições                     | pendente |                                                        |
| Segredos e atalhos             | pendente |                                                        |
| Checkpoints                    | feito    | em memória; salvamento é da Fase 7                     |
| Portas e habilidades de acesso | parcial  | buraco largo exige pulo duplo; porta abre com alavanca |

## Fase 7: Persistência e interface (parte da interface, adiantada para o slice)

| Item              | Status   | Nota                                                                                                        |
| ----------------- | -------- | ----------------------------------------------------------------------------------------------------------- |
| Menu principal    | feito    | provisório (pacote 14)                                                                                      |
| Menu de pausa     | feito    | botão, ESC e pausa automática ao perder o foco                                                              |
| HUD               | parcial  | corações, FPS, golpes, barra do chefe, mensagens, botões de toque/pausa/tela cheia; falta a interface final |
| Configurações     | parcial  | efeitos e info de teste, só em memória                                                                      |
| Tela de morte     | feito    | tela preta com reinício (sem tela própria)                                                                  |
| Tela de conclusão | feito    | provisória                                                                                                  |
| Persistência      | pendente | salvamento (IndexedDB), checkpoints e opções salvos                                                         |

## Fases 5, 6 e 8

O primeiro chefe provisório foi adiantado da Fase 6 para o vertical slice (pacote 11).

Pendentes: Progressão, Conteúdo avançado, Persistência e interface, Polimento.
