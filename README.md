# Aninha Delarosa

Aplicação React + TypeScript com feed de prévias, painel editorial local e controle geográfico de acesso.

## Executar localmente

Requisitos: Node.js 20+, npm e FFmpeg opcional para processamento de vídeos.

```bash
npm install
npm run setup
npm run admin
```

O painel local fica em `http://127.0.0.1:4178/#admin`. Para desenvolver o feed, use `npm run dev`. O painel continua local e o Express escuta somente em `127.0.0.1`. Sem uma localização confiável, o feed permanece indisponível por padrão; a exceção de teste só é ligada pelo Playwright em ambiente `NODE_ENV=test`.

## Publicar na Vercel

A configuração usa Vite, Routing Middleware e funções serverless Node.js; não migra o projeto para Next.js. A conta Vercel deve ter Routing Middleware habilitado. Configure `ACCESS_SESSION_SECRET` como variável secreta de Production e Preview, com pelo menos 32 caracteres aleatórios. O middleware usa os cabeçalhos de geolocalização da Vercel; fora da Vercel, a localização não é considerada confiável.

O SQLite e as mídias são locais e ignorados pelo Git. Por isso, a publicação deve ser construída localmente a partir dos dados editoriais e enviada como saída pré-compilada:

1. Configure a ligação do repositório com `npx vercel link` uma vez.
2. No ambiente local, rode `npm run setup` e cadastre/publica as mídias pelo painel.
3. No terminal, execute `npx vercel pull --environment=production`, `npx vercel build --prod` e `npx vercel deploy --prebuilt --prod`.
4. O `vercel build` executa `npm run export`, que gera os arquivos estáticos de mídia protegidos, além do arquivo privado consumido pelas funções. Esse arquivo privado não vai para `dist-public` nem deve ser versionado.

O deploy hook antigo pode permanecer configurado, mas um build remoto iniciado apenas por esse hook não recebe o SQLite e os arquivos locais ignorados pelo Git. Use a publicação pré-compilada acima para levar o conteúdo atualizado. O hook continua disponível para projetos que tenham um processo remoto próprio de sincronização do conteúdo.

Variáveis esperadas:

- `ACCESS_SESSION_SECRET`: segredo HMAC de pelo menos 32 caracteres, configurado na Vercel para Production e Preview.
- `VERCEL_TOKEN`, `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID`: opcionais no ambiente local para automatizar builds e publicação pelo CLI. Não coloque esses segredos no bundle ou no repositório.
- `DEPLOY_HOOK_URL`: hook existente; não sincroniza sozinho os dados locais.

## Restrição e dados geográficos

`config/municipalities-ddd.json` contém as 884 cidades de RJ, RS e SC, com código IBGE e DDD conforme o CSV oficial de Códigos Nacionais da Anatel. O RJ inteiro é bloqueado; RS usa DDD 51/55 e SC usa DDD 48. Os demais DDDs de RS e SC são permitidos. Atualize a tabela com `npm run geo:update`.

A geolocalização por IP estima uma localização aproximada; não identifica o DDD real do telefone e pode errar em redes móveis, VPNs e proxies. Se não houver dados suficientes, o acesso permanece bloqueado. Consulte [PRIVACIDADE.md](PRIVACIDADE.md).

## Dados locais

O SQLite e as mídias originais ficam em `data/` e `media/`; não são versionados. Somente posts publicados e suas mídias são exportados. O diretório `dist-public/` não contém `posts.json` ou `settings.json`: a aplicação busca esses dados pelas funções protegidas. O painel administrativo, banco e rotas administrativas não são publicados.
