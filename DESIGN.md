# Design system — Aninha Delarosa

## Intenção
Uma janela editorial íntima e contemporânea para prévias curtas. O feed dá protagonismo à imagem em tela inteira e mantém identidade própria: monograma minúsculo com ponto rosado, assinatura tipográfica em duas linhas e linguagem de estúdio. A referência é o ritmo de navegação de vídeos curtos, sem reutilizar marca, ícones ou composição proprietária do TikTok.

## Paleta
- **Noite** `#09080A`: tela e fundo principal.
- **Painel** `#121013`: superfícies administrativas.
- **Painel elevado** `#191619`: controles e superfícies interativas.
- **Rosa Delarosa** `#F43C87`: ação primária, coração e indicador ativo.
- **Papel** `#F8F6F7`: texto de primeiro nível.
- **Névoa** `#9D969C`: texto secundário.
- **Linha** `#2A252A`: separadores discretos.
- **Verde** `#5ED3A0`: confirmação de estado local.

## Tipografia
DM Sans para leitura de interface, legendas e metadados; Manrope em títulos, nome e monograma. Títulos usam espaçamento ligeiramente fechado e pesos 600–800. Corpo mínimo 12–14px no feed; metadados administrativos podem ir a 9–11px por sua função secundária. Fontes são servidas pelo Google Fonts no desenvolvimento; para operação sem rede, as famílias locais sans-serif são o fallback.

## Layout e navegação
- Feed público: viewport `100dvh`, coluna única, mídia `object-fit: cover`, postagem por tela e snap vertical obrigatório. Desktop centraliza a faixa de 490px; mobile ocupa a largura inteira.
- Topo traz assinatura, contexto “Prévias” e avatar. Identificação e legenda ficam em baixo à esquerda; ações ficam na lateral direita.
- Gradiente preto aparece somente na mídia e somente para leitura dos textos sobrepostos.
- Navegação inferior compacta em celulares. O painel tem trilho lateral fixo no desktop e trilho reduzido no mobile.
- Painel usa superfícies quase pretas, linhas finas, quatro métricas, lista recente e bloco de exportação. O editor reserva prévia de aparelho atualizada durante a edição.
- Margens variáveis em `max()` e espaços `env(safe-area-inset-*)` protegem notch e home indicator.

## Movimento e estados
- Scroll Snap + IntersectionObserver selecionam a publicação ativa; somente o vídeo ativo tenta autoplay (muted inicialmente) e vídeos fora da tela pausam.
- Setas e PageUp/PageDown mudam de postagem. Toque simples pausa/continua vídeo; duplo toque rápido curte.
- Coração pulsa apenas como resposta a uma ação explícita. Entrada do modal é curta, sem movimento em modo de redução quando possível.
- Barras de foco aparecem por teclado. Todas as ações de ícone têm nome acessível. Alvos no feed têm dimensões confortáveis.

## Acessibilidade, privacidade e conteúdo
- Confirmação etária precede a experiência; o conteúdo de demonstração é neutro.
- Modal possui semântica de diálogo, foco inicial, ciclo de Tab e Escape.
- Legendas são texto simples escapado pelo React. Não há HTML injetado.
- Curtidas são locais ao navegador: sem sincronização entre visitantes e sem alegação de contagem global. Valores de engajamento no admin são simulados.
- Banco, admin e originais ficam no projeto local. A exportação inclui somente mídias de publicações publicadas; posts e configurações são servidos por funções protegidas e nunca ficam em JSON estático.
- Cores e tokens ficam centralizados nas variáveis CSS. `prefers-reduced-motion` reduz animações.

## Referência técnica de design
Foi executada pesquisa local da skill `ui-ux-pro-max` para produto de feed editorial vertical mobile-first. As recomendações relevantes adotadas foram foco em acessibilidade e interação por toque, otimização de mídia, foco visível, área de toque ampla e movimento reduzido. A paleta da ferramenta é consultiva; prevalecem aqui as cores solicitadas pela identidade.
