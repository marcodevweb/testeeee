# Aninha Delarosa

Aplicação React + TypeScript com feed vertical de prévias e painel editorial local.

## Executar localmente

Requisitos: Node.js 20+, npm e FFmpeg opcional para processamento de vídeos.

```bash
npm install
npm run setup
npm run admin
```

O painel local fica em `http://127.0.0.1:4178/#admin`. Para desenvolver o feed, use `npm run dev`.

## Dados locais

O SQLite e as mídias ficam nas pastas `data/` e `media/`, que não fazem parte deste repositório. Use o painel para cadastrar mídia autorizada localmente.

Este repositório contém somente código-fonte e documentação. Não inclui mídia de usuários, banco de dados, capturas, credenciais nem exportação pública. GitHub Pages não está configurado.