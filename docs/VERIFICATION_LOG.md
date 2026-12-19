# Registro de verificação

Duas classificações separadas, para não confundir "compila" com "é bom de jogar":

- **Claude**: verificado tecnicamente (tipos, lint, testes, build) no ambiente do Claude
  (Linux x86_64, não é o Termux).
- **Dev**: testado e aprovado pelo desenvolvedor no celular (Moto G54, Android 15, Brave).

| Pacote | Claude                                | Dev                                                                                                                                                                                                                                                                                         |
| ------ | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | tsc6 e build ok                       | build ok no Termux; início por toque; multitoque; zoom e rolagem bloqueados; 60-61 FPS                                                                                                                                                                                                      |
| 1.1    | tsc6 e build ok                       | tela cheia + giro automático para horizontal ok                                                                                                                                                                                                                                             |
| 1.2    | tsc6 e build ok                       | botão de tela cheia ok (sair e voltar)                                                                                                                                                                                                                                                      |
| 2      | `npm run check` ok; 5 testes passando | `npm install` e `npm run check` ok no Termux ARM64                                                                                                                                                                                                                                          |
| 3      | `npm run check` ok; 16 testes         | `check` e Actions ok; aceleração, pulo variável, jump buffering e alcance das plataformas ok; coyote time: janela de 90 ms difícil de perceber, teste opcional com 400 ms                                                                                                                   |
| 4      | `npm run check` ok; 24 testes         | `check` e Actions ok; dash ok (distância, recarga, no ar, direção, combinação com pulo, botão confortável)                                                                                                                                                                                  |
| 5      | `npm run check` ok; 35 testes         | `check` e Actions ok; acerto no alvo, alcance, velocidade e botão `*` ok; atacar no ar, no dash e andando ok; 60-61 FPS; ressalva: espaço para mais botões (decisão em aberto)                                                                                                              |
| 5.1    | `npm run check` ok                    | `check` e Actions ok; alvo acessível e contador legível                                                                                                                                                                                                                                     |
| 6      | `npm run check` ok; 44 testes         | `check` e Actions ok; dano, knockback, invulnerabilidade (testada com dash, pois o knockback afasta demais), 3 golpes para derrotar, respawn em 2 s, morte e volta ao início, dificuldade e 60-61 FPS ok                                                                                    |
| 7      | `npm run check` ok; 53 testes         | `check` e Actions ok; botões com câmera em movimento, câmera, buracos (ida e volta), plataformas, patrulha, queda e 60-61 FPS ok                                                                                                                                                            |
| 8      | `npm run check` ok; 64 testes         | `check` e Actions ok; aviso (tempo suficiente), perseguição e retorno, voadores alcançáveis, dificuldade, golpes e 60 FPS ok; **problema**: perseguidor travava ao subir na plataforma (corrigido no 8.1)                                                                                   |
| 8.1    | `npm run check` ok; 67 testes         | `check` e Actions ok; perseguidor deixou de vibrar embaixo do jogador em plataformas (causa confirmada)                                                                                                                                                                                     |
| 9      | `npm run check` ok; 74 testes         | `check` e Actions ok; pausa no acerto, pausa de morte e tremores ok; partículas legíveis mas sem beleza (provisório, depende da arte); 60 FPS; comandos durante o atordoamento: dev decidiu que não precisam ser guardados                                                                  |
| 9.1    | `npm run check` ok; 74 testes         | partículas do 9.1 reprovadas: as do pacote 9 eram melhores (revertido no próximo pacote)                                                                                                                                                                                                    |
| 10     | `npm run check` ok; 81 testes         | `check` ok no Termux (com aviso de desempenho do Vitest, sem erro); dash bloqueado no início, item no platô, checkpoints (um ativo por vez, reativáveis), retorno ao morrer e cair, travessia completa, partículas revertidas e FPS estável ok; ajuste pedido: layout dos botões sem o dash |
| 10.1   | `npm run check` ok; 81 testes         | `check` ok; layout dos botões (ataque e pulo na mesma altura sem o dash) e tudo o mais ok; checkpoints: dev achou o comportamento interessante (decisão em aberto mantida)                                                                                                                  |
| 11     | `npm run check` ok; 89 testes         | `check` ok; **problemas**: chefe forte demais (2 golpes e fim: vida 5, dano 2), investida rápida e chefe grande exigem pular + dash + atacar no toque; sem porta nem sinal visual da sala; paredes da arena cobriam o HUD (corrigidos no 11.1)                                              |
| 11.1   | `npm run check` ok; 90 testes         | `check` ok; sala e porta visíveis, HUD legível, desvio sem dash, cansaço e dano da investida (1) ok, fase 2 ok, porta sobe ao morrer e ao vencer; luta fácil demais (endurecer um pouco); dev sugeriu a alavanca no lugar do último checkpoint                                              |
| 12     | `npm run check` ok; 92 testes         | `check` ok; tudo funcionando como esperado (alavanca, porta fechada, chefe mais difícil); dev sugeriu resetar alavanca e porta ao morrer na luta, com tela preta                                                                                                                            |
| 13     | `npm run check` ok; 96 testes         | `check` ok; tela preta ao morrer, reinício completo na luta (porta fechada, alavanca desativada) e demais itens ok; dev aprovou a tela preta valer para qualquer morte                                                                                                                      |
| 14     | `npm run check` ok; 100 testes        | `check` ok; menu, corações (quadrados, aceito), pausa por botão e ao trocar de app, configurações, sair para o menu, tela de conclusão e reinício limpo, posições dos botões: tudo aprovado                                                                                                 |
| 15     | `npm run check` ok; 125 testes        | `check` ok; sons provisórios considerados ruins pelo dev (aceito, são temporários); sons do chefe (bip e rugido) insuportáveis ao repetir (suavizados no 15.1)                                                                                                                              |
| 15.1   | `npm run check` ok; 125 testes        | **pendente**: sons do chefe suaves o bastante para se repetirem na luta                                                                                                                                                                                                                     |

## Prova de que o `check` realmente falha (pacote 2, ambiente do Claude)

Cada caso foi introduzido de propósito e o `check` terminou com erro; o estado limpo termina com sucesso.

- Erro de tipo → falha (TS2322).
- `any` explícito → falha no ESLint.
- Arquivo mal formatado → falha no Prettier.
- Teste alterado para falhar → falha no Vitest.
- Estado limpo → sucesso.

## Versões das ferramentas de qualidade (fixadas)

vitest 5.1.2, eslint 10.17.0, @eslint/js 10.0.1, typescript-eslint 8.75.0,
prettier 3.10.2, eslint-config-prettier 10.2.0, globals 17.15.0.

## Regra de conclusão

Uma funcionalidade só é "concluída" quando tem a coluna Dev preenchida.
Desempenho (FPS) deve ser medido de novo quando entrarem inimigos, partículas e cenários maiores.
