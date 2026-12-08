# Aninha Delarosa

Aplicação React + TypeScript com confirmação de idade e feed vertical de publicações, fotos e vídeos.

## Executar localmente

Requisitos: Node.js 20+, npm e FFmpeg opcional para processamento de vídeos.

```bash
npm install
npm run setup
npm run admin
```

O painel editorial local fica em `http://127.0.0.1:4178/#admin`. Para desenvolver o feed, use `npm run dev`. O Express escuta somente em `127.0.0.1`. O visitante confirma ser maior de idade antes de abrir o feed.

## Publicar na Vercel

O build remoto executa `npm run setup && npm run export`. Se o banco do build estiver vazio, `setup` prepara quatro publicações demonstrativas, incluindo dois vídeos. A exportação inclui apenas publicações marcadas como publicadas; o banco e as mídias originais não são versionados.

Para publicar conteúdo editorial local, use a saída pré-compilada para que a exportação acesse o SQLite e os arquivos locais:

1. Configure a ligação do repositório com `npx vercel link` uma vez.
2. Rode `npm run setup` e gerencie as publicações no painel local.
3. Execute `npx vercel pull --environment=production`, `npx vercel build --prod` e `npx vercel deploy --prebuilt --prod`.

O arquivo `server/private-content.json` é gerado durante a exportação, incluído somente nas funções serverless e nunca deve ser versionado. Um segredo HMAC aleatório de sessão é gerado no export quando `ACCESS_SESSION_SECRET` não está configurado. Se configurado, use um valor aleatório com pelo menos 32 caracteres em Production e Preview.

## Publicações e privacidade

O site não aplica bloqueio geográfico nem solicita GPS ou número de telefone. Um cookie HttpOnly assinado e temporário protege as rotas de dados após a confirmação de idade. O painel, SQLite e arquivos originais permanecem locais. Somente posts publicados e suas mídias seguem para a exportação; veja [PRIVACIDADE.md](PRIVACIDADE.md).
