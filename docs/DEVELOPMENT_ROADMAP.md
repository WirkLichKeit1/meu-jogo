# Roadmap de desenvolvimento (status)

Baseado no item 11 do documento-mestre. Legenda: **feito** (aprovado no aparelho),
**parcial** (provisório ou incompleto), **pendente**.

Observação: parte da Fase 3 (combate) foi feita antes de terminar a Fase 2, porque a base técnica
da movimentação ficou pronta primeiro e o personagem/animações dependem de decisões de arte.

## Fase 1: Fundação

| Item                       | Status  | Nota                                         |
| -------------------------- | ------- | -------------------------------------------- |
| Termux e Node.js           | feito   |                                              |
| Projeto Vite + TypeScript  | feito   | TypeScript 6 (`tsc6`), ver arquitetura       |
| Phaser                     | feito   | 4.3.0                                        |
| Arquitetura inicial        | feito   |                                              |
| Resolução e câmera         | parcial | 480x270 ok; câmera que segue o jogador falta |
| Cenas                      | feito   | Boot, Menu, Game                             |
| Carregamento de assets     | parcial | barra de progresso; ainda sem assets reais   |
| Testar no navegador mobile | feito   |                                              |

## Fase 2: Personagem e movimentação

| Item                          | Status   | Nota                                               |
| ----------------------------- | -------- | -------------------------------------------------- |
| Personagem original           | pendente | retângulo provisório; depende de decisão de arte   |
| Animações                     | pendente | depende do personagem                              |
| Física e colisões             | feito    | chão e plataformas                                 |
| Pulo                          | feito    | variável, coyote time, jump buffering              |
| Dash                          | feito    | sempre disponível; vira habilidade depois          |
| Controles touch               | feito    | 5 botões + tela cheia                              |
| Ajustes de movimentação       | parcial  | valores iniciais aprovados; refinar em fases reais |
| Entrega: pequena fase jogável | pendente | hoje é uma cena de teste de uma tela               |

## Fase 3: Combate e inimigos

| Item               | Status  | Nota                                               |
| ------------------ | ------- | -------------------------------------------------- |
| Sistema de vida    | feito   | invulnerabilidade e atordoamento                   |
| Ataques            | parcial | golpe provisório; estilo de combate em aberto      |
| Hitboxes           | feito   |                                                    |
| Dano e knockback   | feito   |                                                    |
| IA                 | parcial | patrulha simples                                   |
| Três inimigos      | parcial | 1 de 3                                             |
| Efeitos de combate | parcial | flash e piscar; faltam hitstop, tremor, partículas |

## Fase 4: Mundo e exploração

| Item                           | Status   | Nota                                                                |
| ------------------------------ | -------- | ------------------------------------------------------------------- |
| Pipeline de mapas              | parcial  | formato em texto, parser validado, colisão por tiles                |
| Três regiões                   | pendente | o slice pede só uma pequena área                                    |
| Transições                     | pendente |                                                                     |
| Segredos e atalhos             | pendente |                                                                     |
| Checkpoints                    | parcial  | em memória; salvamento é da Fase 7                                  |
| Portas e habilidades de acesso | parcial  | buraco largo exige o dash; porta da arena abre com alavanca (golpe) |

## Fase 7: Persistência e interface (parte da interface, adiantada para o slice)

| Item              | Status   | Nota                                                   |
| ----------------- | -------- | ------------------------------------------------------ |
| Menu principal    | feito    | provisório (pacote 14)                                 |
| Menu de pausa     | feito    | botão, ESC e pausa automática ao perder o foco         |
| HUD               | parcial  | corações; falta o resto conforme os sistemas crescerem |
| Configurações     | parcial  | efeitos e info de teste, só em memória                 |
| Tela de morte     | feito    | tela preta com reinício (sem tela própria)             |
| Tela de conclusão | feito    | provisória                                             |
| Persistência      | pendente | salvamento (IndexedDB), checkpoints e opções salvos    |

## Fases 5, 6 e 8

O primeiro chefe provisório foi adiantado da Fase 6 para o vertical slice (pacote 11).

Pendentes: Progressão, Conteúdo avançado, Persistência e interface, Polimento.
