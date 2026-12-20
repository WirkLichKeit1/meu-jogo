import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['src/**/*.test.ts'],
        environment: 'node',
        // Os testes são de funções puras, então não precisam de um worker isolado por arquivo.
        // Se algum teste futuro depender de estado global, volte para `true`.
        isolate: false,
    },
});
