# Pax Nulla

> No peace to keep, only one to forge.

Um simulador geopolítico de poder, crise e estratégia global. Assuma o comando supremo de uma nação e conduza macroeconomia, diplomacia, guerras no front, mercados globais de commodities e crises geopolíticas — turno a turno, mês a mês, a partir de janeiro de 2026.

## O jogo

- **40+ nações jogáveis** com perfis econômicos, militares e políticos detalhados
- **5 cenários geopolíticos** (ordem padrão 2026, Guerra Fria 2.0, chips e estreitos, choque climático, espiral da dívida), cada um com condição de vitória própria
- **3 níveis de dificuldade**: Normal, Realista, Crise Global
- **Sistemas interligados**: economia fiscal e monetária, comércio bilateral e spot de 11 commodities, estreitos marítimos, alianças (OTAN, BRICS+, UE…), ONU com veto do P5, espionagem, doutrinas militares e nucleares, facções internas, eleições e transições de regime
- **IA autônoma** para todas as nações não jogadas: diplomacia, guerras, economia e comércio
- **Eventos de crise encadeados**, relatórios mensais de fechamento, central de alertas e placar de vitória/derrota

## Desenvolvimento

React 19 + TypeScript + Vite + Tailwind CSS 4. Testes com `tsx --test`, lint com `oxlint`.

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm test         # 58 testes de engine (economia, diplomacia, guerra, comércio, política…)
npm run lint     # oxlint
npm run build    # tsc + vite build (gera dist/)
npm run preview  # serve o build localmente
```

Deploy de produção: `npm run deploy` (Cloudflare Pages via `wrangler pages deploy dist`).

## Atalhos de teclado

| Tecla         | Ação                              |
|---------------|-----------------------------------|
| `Espaço`      | Avançar 1 mês (pausado com modal aberto) |
| `Shift+Espaço`| Ligar/pausar simulação contínua   |
| `1`–`8`       | Navegar entre Mapa, Visão Geral, Economia, Comércio, Diplomacia, Militar, Política e Intel |
| `A`           | Central de alertas                |
| `H` ou `?`    | Manual de comando estratégico     |
| `Ctrl+S`/`F5` | Quicksave                         |
| `F9`          | Quickload                         |

## Saves

Quicksave/quickload, autosaves rotativos a cada 1/3/6 turnos (configurável), slots manuais nomeados e exportação/importação de save em `.json` — tudo local, no navegador.
