# Guia de Séries

Aplicação web em **Angular 22** para descoberta e acompanhamento de séries de TV utilizando a **TVmaze API** pública (sem chave), com busca com debounce, filtros por gênero, status e nota, detalhes com temporadas/episódios e lista "Assistir depois" com marcação de episódios assistidos persistida no navegador.

![Tela principal do Guia de Séries](docs/screenshot.png)

## Funcionalidades

- **Catálogo de séries**: listagem inicial ordenada por avaliação com paginação progressiva ("Carregar mais").
- **Busca com debounce**: pesquisa em tempo real na TVmaze API (350 ms de debounce).
- **Filtros combinados**: filtre por **gênero**, **status** (Em exibição, Finalizada, A definir) e **nota mínima** (7+, 8+, 8.5+).
- **Detalhes, temporadas e episódios**: exibe pôster, sinopse limpa (sem injeção de HTML), abas por temporada, barra de progresso e marcação individual ou de temporada inteira como assistida.
- **Assistir depois**: lista pessoal salva em `localStorage` junto ao histórico de episódios assistidos.
- **Estados de interface**: loading, erro com botão **Tentar novamente** e estados vazios informativos.

## API Pública Utilizada

- **TVmaze API** (pública e sem necessidade de chave):
  - `GET https://api.tvmaze.com/shows?page=0`
  - `GET https://api.tvmaze.com/search/shows?q={termo}`
  - `GET https://api.tvmaze.com/shows/{id}?embed=episodes`

## Stack

- **Angular 22.3.4** (Standalone Components, Signals, `@if`/`@for`, `HttpClient`, Lazy Routes)
- **TypeScript 6** (modo estrito)
- **Vitest 5** + **jsdom** (`@angular/build:unit-test`, com `HttpTestingController` nos testes)
- **ESLint** com `angular-eslint`
- **GitHub Actions** (CI em Node 22 com lint, testes e build)

## Estrutura do Projeto

```text
src/app/
├── components/
│   └── show-card/           # Card de série com pôster, nota, gêneros e ação rápida
├── models/
│   └── tv.models.ts         # Interfaces TVmaze e utilitários (stripHtml, temporadas)
├── pages/
│   ├── catalog-page/        # Catálogo com busca debounce e filtros combinados
│   ├── show-detail-page/    # Detalhes da série, abas de temporada e episódios assistidos
│   └── watchlist-page/      # Lista "Assistir depois" e contador de episódios
└── services/
    ├── tvmaze-api.service.ts # Integração com a TVmaze API
    └── watchlist.service.ts  # Persistência reativa (Signals + localStorage)
```

## Como Executar

```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm start

# Rodar lint
npm run lint

# Rodar testes unitários e de componente
npm test

# Gerar build de produção
npm run build
```
