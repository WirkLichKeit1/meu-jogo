# Meu Jogo

Jogo 2D de plataforma com elementos de Metroidvania para navegador mobile (landscape).
Em desenvolvimento (pré-produção). Nome, história e identidade visual ainda não definidos.

Stack: TypeScript 6, Phaser 4, Vite 8, Vitest, ESLint, Prettier.

## Rodar no Termux (Android)

```bash
pkg install nodejs-lts git micro unzip
git clone <url-do-repositorio> meu-jogo
cd meu-jogo
npm install
npm run dev
```

Abra `http://localhost:5173` no navegador do celular e toque na tela para começar.

## Comandos

| Comando          | O que faz                                                       |
| ---------------- | --------------------------------------------------------------- |
| `npm run dev`    | Servidor de desenvolvimento                                     |
| `npm run check`  | Tipos, lint, formatação, testes e build (use antes de commitar) |
| `npm run test`   | Testes unitários (Vitest)                                       |
| `npm run format` | Formata o código (Prettier)                                     |
| `npm run build`  | Gera a versão de produção em `dist/`                            |

## Observação sobre o TypeScript

O projeto usa o TypeScript 6 (executável `tsc6`), porque o TypeScript 7 é nativo e não
instala binário para Android no Termux. Detalhes em `docs/TECHNICAL_ARCHITECTURE.md`.

## Documentação

- `docs/GAME_DESIGN.md`: visão e escopo.
- `docs/TECHNICAL_ARCHITECTURE.md`: stack, decisões e estrutura.
- `docs/GAMEPLAY_SYSTEMS.md`: regras dos sistemas de jogo.
- `docs/VERIFICATION_LOG.md`: o que foi verificado pelo Claude e o que foi testado no celular.
- `docs/CHANGELOG.md`: histórico.
