# Game Design (versão inicial, rascunho)

Status: pré-produção. Nada abaixo é definitivo sem aprovação do desenvolvedor.

## Visão

Plataforma 2D com elementos de Metroidvania, para navegador mobile (landscape).
Referências de qualidade: controles do Super Mario, exploração e combate do Hollow Knight.
Jogo original, sem copiar nenhum dos dois.

## Pilares

1. Controles responsivos (coyote time, jump buffering, pulo de altura variável).
2. Exploração com portas que exigem habilidades.
3. Combate em tempo real legível no celular.
4. Escopo pequeno e terminável.

## Vertical slice (primeiro marco)

Uma área, personagem com animações, movimentação completa, controles touch,
2 inimigos, combate, 1 chefe, 1 checkpoint, 2 habilidades desbloqueáveis
(pulo duplo no platô e dash como recompensa do chefe), HUD e sons.
Aprovação: abrir no celular, jogar, derrotar o chefe, ganhar a habilidade, morrer,
voltar ao checkpoint e continuar.

## Adiado para depois do slice

Missões, diálogos, equipamentos, 2ª e 3ª regiões, gerador procedural de sprites.

## Decisões de arte (pacote 18)

Direção A, fantasia sombria, em vetorial gerado por código, com a paleta
original do artboard e mais detalhe nas formas (ver
`docs/ART_GUIDELINES.md`). Protagonista encapuzado com lanterna; inimigos
e chefe com olhos, boca e textura próprios; cenário com céu, lua, colinas,
árvores, vaga-lumes e chão com grama e pedras.

## Decisões em aberto (não decidir sem conversar)

Nome, história, estilo de combate e de exploração, atributos, habilidades
definitivas, identidade da interface.
Layout dos controles touch quando houver mais ações (pausa, interagir, curar): botões contextuais, menu de pausa no canto, gestos.
