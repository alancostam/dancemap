# Dance Map (Z Nite)

Plataforma de descoberta de eventos de música eletrônica no Brasil: mapa interativo, agenda nacional e ofertas de ingressos. Deve parecer um produto cultural editorial, não um site de ingressos.

## Regras que valem sempre

- O nome da marca é **Dance Map**, sempre assim: duas palavras, separadas, com iniciais maiúsculas (em caixa alta: DANCE MAP). Nunca "DanceMap", "Dancemap" ou "dance map" em texto da interface, metadados ou imagens.
- Interface pública 100% em português do Brasil. Datas no formato brasileiro (`08 dez`, `08/12/2026`), fuso `America/Sao_Paulo`, valores em BRL (`R$ 60`, `a partir de R$ 120`).
- Descoberta pública nunca exige cadastro.
- Mobile first. Toda tela é testada primeiro em 375px de largura.
- Dados de demonstração: todo registro fictício tem `is_demo = true` e a interface mostra isso de forma visível (selo "Demonstração" no card e na página do evento, e um aviso discreto no rodapé enquanto houver dados demo). Nunca apresentar evento, oferta ou disponibilidade fictícia como informação verificada.
- Compra de ingresso sempre por link externo oficial, passando por `/r/[offerId]` ou `/r/evento/[eventId]` para registrar o clique. Sem pagamento interno.
- Descrição de evento curta e objetiva: no máximo 800 caracteres (`DESCRIPTION_MAX_LENGTH` em `lib/data.ts`; o build falha se algum evento passar disso). Texto próprio, informativo, sem hipérbole e sem copiar legendas de divulgação.
- Estrelas (`stars` 1–5, coluna "Estrelas" no Monday): relevância editorial interna, nunca aparece no site; sem nota conta como 3. Pontuação = estrelas × proximidade da data (`eventScore`/`rankByScore` em `lib/data.ts`; o peso cai pela metade a cada 2 semanas). Usada no "Perto de você", na ordem dos eventos do mesmo dia e nas vagas vencidas de "Nossas Escolhas". A grade "Próximas datas" continua em ordem de data. Régua: 5 festival ou headliner internacional; 4 grande noite de clube ou artista nacional forte; 3 festa regular de clube; 2 evento menor ou local; 1 nicho.
- Mini tags de destaque (`highlight`, `components/highlight-tag.tsx`): tag quadrada pequena colada no canto superior esquerdo do flyer (cards, destaque principal e página do evento), para não deslocar o título nem desalinhar com os outros cards com um highlight importante do evento (ex.: "Line histórico", "On fire", "Headliner raro"). Uso raro e editorial, no máximo uma por evento e até 20 caracteres (o build falha acima disso); só quando o usuário pedir. Verde com texto sálvia; sobre o verde, branca com texto verde. Texto 13px na versão verde e 11px na branca sobre o verde (nas miniaturas laterais de Nossas Escolhas, onde o flyer é pequeno, a tag vai no texto, abaixo da linha do organizador e alinhada à base do flyer) com módulo de pixel à esquerda que pisca devagar; entra com revelação em degraus (CSS `hl-reveal`/`hl-blink`, desligado com reduzir movimento).
- Selo do organizador (`OrganizerSeal`/`OrganizerLine` em `components/organizer-seal.tsx`): sempre que o site cita um organizador, quadradinho verde em pixel + nome em caixa alta pequena, negrito e espaçado, sem sublinhado; no hover o quadradinho vira rastro em degrau e uma régua se completa sob o nome (sálvia sobre o verde). Página do evento, prévia do mapa, busca e, nos cards e em Nossas Escolhas, linha "Por …" abaixo do local, omitindo o organizador que tem o mesmo nome do local.
- Eventos que já terminaram saem de toda a navegação (agenda, mapa, destaques, barra lateral, relacionados), mas a página continua acessível pelo link direto.
- Não gerar páginas de SEO vazias: página de cidade ou gênero só é indexável com pelo menos 3 eventos futuros; abaixo disso, `noindex`.

## Cadastro de eventos a partir de print ou divulgação

Quando o usuário enviar print, post ou arte de um evento, cadastrar o evento completo a partir do material, sem pedir os dados um a um:

- Extrair tudo o que estiver visível: título, data e horários (fuso `America/Sao_Paulo`), cidade/UF, venue, endereço, line-up, gêneros (citados no texto ou na descrição dos artistas), organizador, redes oficiais (@ citados), preço e lotes, plataforma de venda.
- Escrever a descrição com texto próprio, informativo, até 800 caracteres (não copiar a legenda).
- Se o material não bastar para uma descrição útil (ex.: só data e cidade), complementar com um resumo básico gerado por IA: contexto do festival, da festa ou do coletivo, dos artistas principais e do formato, só com informações públicas de que haja segurança. Marcar com `description_ai: true`; a interface mostra o aviso de resumo gerado por IA. Dados práticos (data, local, preço, horário) continuam vindo só do material.
- Arte: recortar só a arte do post e salvar com `node scripts/add-event-image.mjs <imagem> <slug> [--crop x,y,w,h]`, que gera `public/eventos/<slug>.webp`; usar `image_url: "/eventos/<slug>.webp"`.
- Sem flyer: buscar online uma foto do artista headliner (de preferência foto de divulgação oficial) ou, na falta, do local, e salvar com `--pb` (recorte 3:4 e P&B claro): `node scripts/add-event-image.mjs <foto> <slug> --pb`. Marcar `image_kind: "foto"` e `image_credit` com o crédito (ex.: "Divulgação / Cat Dealers"), que aparece abaixo da imagem na página do evento. Se nenhuma das duas funcionar, deixar `image_url: null`: o site e o story usam o grafismo da marca (bloco com a data e módulos de pixel).
- Coordenadas: sempre tentar o ponto exato do local. Rodar `NODE_USE_ENV_PROXY=1 node scripts/geocode.mjs "<endereço>" "<cidade>" "<UF>" "<nome do local>"` (Nominatim/OpenStreetMap; tenta endereço, depois o nome do local). Se não achar, buscar o nome do local ou do complexo também pelo `q` livre e pela web. Resultado no prédio ou no local → `geo_precision: "exact"`; só a rua, o complexo vizinho ou o centro da cidade → `"approximate"` (a interface avisa que a posição é aproximada).
- `is_demo: false` e `source` com a origem e a data da publicação.
- Completar o que o material não traz pesquisando na web (site oficial, página de venda, Resident Advisor, imprensa): horários, local e endereço, preço, line-up, gêneros, classificação etária e link oficial de ingresso. Usar só informação de fonte confiável e consistente; dados conflitantes entre fontes (ex.: preços de lotes diferentes) ficam de fora. Registrar as fontes em `source`.
- Grafias oficiais de nomes de terceiros (sempre assim, inclusive em títulos e no Monday): **D-EDGE** (D-EDGE Rio, D-EDGE SP).
- Padrões de título por casa (no site e no nome do item no Monday): **Greenvalley** → "Greenvalley com <headliner>" (ex.: "Greenvalley com Miss Monique"); nome de noite ou tema do flyer (ex.: "The Green Effect") vai só na descrição.
- O que não for encontrado fica `null`/vazio e simplesmente não aparece na interface: nunca escrever "não informado", "não divulgado" ou "a confirmar".

### Quadro no Monday

Eventos também chegam pelo quadro "Dance Map · Eventos" (Monday, workspace BnL, board `18442445613`): colunas Print (arquivo), Link de ingresso, Observações (informação do usuário, vale mais que a pesquisa), Status (Novo / Publicado / Precisa de revisão), Página no site, Story e Estrelas (1–5). Uma tarefa agendada lê o quadro às 9h52 e 16h52 (Brasília), cadastra os itens novos com o fluxo acima, atualiza links de ingresso trocados e preenche Status, Página no site, Story e um comentário no item.

## Stack

- Next.js (App Router, TypeScript, Server Components por padrão)
- Tailwind CSS
- Supabase (Postgres + Auth + Row Level Security). Schema em `supabase/schema.sql`.
- Mapbox GL JS via `react-map-gl`, com clustering nativo. Token em `NEXT_PUBLIC_MAPBOX_TOKEN`.
- Deploy na Vercel (plano Hobby enquanto o projeto for pessoal, sem receita). Domínio oficial: `www.dancemap.com.br` (`SITE_DOMAIN` em `lib/site.ts`; `dancemap.com.br` redireciona para ele na Vercel), usado em metadados, sitemap e compartilhamento.

Enquanto o Supabase não estiver configurado, a camada de dados lê `data/demo-events.json`. Todo acesso a dados passa por `lib/data.ts`, para que a troca para o Supabase mude só esse arquivo.

## Recursos em pausa

- **Estilos musicais (gêneros):** desligados em `lib/features.ts` (`FEATURES.GENRES = false`) até definirmos como classificar os eventos. Não aparecem filtro, linha de gêneros, nem páginas `/genero` (404, fora do sitemap). Os dados seguem no JSON.

## Estrutura de rotas

- Menu principal: só **Agenda** e **Mapa**.
- `/` Agenda (página inicial): topo "Nossas Escolhas" com 4 eventos em destaque sobre o verde, um grande e 3 na coluna da direita (sempre escolhidos à mão, campo `featured` 1–4; se um escolhido já passou, a vaga é coberta pela maior pontuação até nova escolha e a tarefa agendada avisa no Monday; o topo some quando há filtro) e, abaixo, a grade de eventos em ordem de data (formato do antigo modo lista: flyer em box 3:4 em cima (formato vertical atual do Instagram; preenche o box, e flyers 4:5 perdem um pouco das laterais), informações embaixo, sem títulos por dia; a data é a âncora do card: dia grande em verde, peso regular, "04 DEZ", com dia da semana e hora pequenos ao lado e régua pontilhada embaixo; nos destaques, o dia vai em sálvia sobre o verde; abaixo do título, até 3 artistas do line-up em caixa alta, negrito e sálvia, "e mais N") com a barra de filtros de data, cidade e gênero na URL. `/agenda` redireciona para `/` (mantendo a query).
- `/mapa` Mapa: o produto é só Brasil, então o mapa não é global. Visão geral: o Brasil em pixel (`components/pixel-brazil.tsx`, grade em `lib/brazil-grid.ts`) com divisas e tons alternados entre estados, estados com eventos em sálvia, cidades como blocos com a contagem e a lista "Estados com eventos". Ao escolher uma cidade (bloco ou filtro), um estado (lista) ou um evento, abre o mapa real travado no Brasil (`?foco=<cidade>` ou `?foco=estado-<uf>`), com "← Brasil" para voltar. Sem alternância mapa/lista.
- Barra lateral do desktop: logo, menu e um resumo vivo da agenda (número de eventos nos próximos 7 dias, que leva ao filtro, e os estados com eventos e a contagem, que levam ao mapa do estado; `components/sidebar-agenda.tsx`). O resumo não aparece na página do Mapa, onde essas informações já estão.
- Localização: o estado do visitante vem do cookie `dm_uf` (escolha dele) ou, na falta, do IP pelos cabeçalhos da Vercel (`lib/geo.ts`); a estimativa não é guardada. A Agenda mostra "Perto de você · <estado>" (3 eventos, "trocar" e "Perto de mim" por GPS só no navegador); o Mapa mostra o atalho para o estado.
- `/busca` busca do site: nome de evento, atração, local ou organizador, sem acento e sem diferenciar maiúsculas; resultados instantâneos agrupados (Eventos, Atrações, Locais, Organizadores), só eventos futuros, consulta na URL (`?q=`), `noindex`. Entrada pelo campo "Buscar" na barra lateral do desktop e pela lupa no topo do celular, fora do menu principal (`components/site-search.tsx`, `lib/search.ts`).
- `/participe` cadastro na lista (e-mail, estado, consentimento LGPD; dupla confirmação) ligado ao Brevo por variáveis de ambiente (`BREVO_API_KEY`, `BREVO_LIST_ID`, `BREVO_DOI_TEMPLATE_ID` opcional; rota `app/api/newsletter`); sem chave, o formulário aparece desativado ("As inscrições abrem em breve"). Botão do Canal do WhatsApp quando houver `NEXT_PUBLIC_WHATSAPP_CHANNEL_URL`. Chamadas para a página na Agenda e na página do evento (`components/signup-cta.tsx`).
- `/sobre` e `/privacidade`: textos institucionais em `lib/copy.ts`; links no rodapé (Participe · Sobre · Privacidade), fora do menu principal. E-mail de contato: sempre `dancemap@beatsnlights.com.br` (padrão em `lib/site-config.ts`; `NEXT_PUBLIC_CONTACT_EMAIL` só sobrescreve), no site e em todo material da marca.
- `/oportunidades` ofertas ativas (desconto, lote especial, código, tempo limitado, cortesia autorizada, campanha de parceiro).
- `/evento/[slug]` página do evento: no topo a data grande em verde (mesmo padrão dos cards), o título largo e a cidade; arte e bloco de ingresso juntos numa coluna que acompanha a rolagem no desktop; line-up na lista de informações (linha "Line-up", um nome por linha). Conteúdo: arte, data e horário, cidade, venue e endereço, mini mapa, descrição, line-up, gêneros, organizador, redes oficiais, link oficial de ingresso, ofertas com validade, eventos relacionados e próximos.
- `/cidade/[slug]`, `/genero/[slug]` landing pages dinâmicas (regra de indexação acima).
- `/organizador/[slug]` página do produtor: todos os eventos dele (próximos e anteriores) e redes oficiais. Cada evento tem `organizers` (lista com `slug`, `name`, `links`); eventos em parceria aparecem na página de cada produtor. Mesma regra de indexação (3+ eventos futuros).
- `/organizadores` apresentação + formulário simples de envio de evento (vai para a fila de validação).
- `/admin` área restrita (papel `admin`): eventos ativos, pendentes, atualizados e cancelados; criação e edição; fila de validação; distribuição geográfica.

## SEO e compartilhamento

- Ícone do site: `app/icon.svg` (símbolo de traço grosso, verde sobre branco) e `app/apple-icon.png` (180×180, gerado do SVG).
- `generateMetadata` em toda página de evento, cidade e gênero, com Open Graph e imagem gerada (`opengraph-image.tsx`).
- JSON-LD `MusicEvent` na página do evento.
- Story animado (MP4 1080×1920, 22 s): `/evento/[slug]/story/animado` (prévia em loop no navegador; mesma arte do story estático, com logo se desenhando, flyer revelado em blocos, line-up se revezando, cobra de pixels no contorno do flyer e CTA). O MP4 sai de `node scripts/story-video.mjs <slug> [--base URL] [--out arquivo.mp4]` (Playwright + ffmpeg, com o site rodando); não roda na Vercel.
- Story de divulgação por evento (PNG 1080×1920): `/evento/[slug]/story` (`lib/og-story.tsx`). Fundo verde, logo, flyer inteiro sem corte (proporção original; a coluna acompanha a largura dele), data, título, cidade e CTA "Garanta seu ingresso", com faixas de pixel sutis; conteúdo dentro das margens seguras do Instagram.
- Botão de compartilhar no WhatsApp (`https://wa.me/?text=`) com título, data, cidade e URL.
- `sitemap.ts` e `robots.ts` respeitando a regra de páginas vazias.

## Identidade visual

Referências: design editorial contemporâneo, plataformas culturais digitais, cartografia sofisticada. Minimalismo com personalidade, tipografia forte, cor usada com função.

Evitar: neon em excesso, clichês de balada futurista, cara de template de marketplace ou de site de ingressos, elementos decorativos sem função, estética de dashboard nas páginas públicas.

### Marca (obrigatória)

- **Logo:** `components/logo.tsx` (vetor, herda a cor do texto) e arquivos em `public/brand/`. Sobre o verde, a logo é sálvia. Versão vigente (02/12/2026): símbolo com traço grosso, o mesmo do ícone do site. Não redesenhar nem trocar a logo sem pedido.
- **Paleta:** verde `#3D493E`, sálvia `#B8C6A1`, preto `#000000` e branco `#FFFFFF`. Nenhuma outra cor; cinzas e linhas só como preto com transparência. Tokens em `app/globals.css` e `lib/brand.ts`.
- **Uso:** verde nas superfícies de marca (cabeçalho, rodapé, marcadores do mapa, blocos de data); sálvia para a logo sobre o verde e, no conteúdo, só para destacar ofertas (a cor de acento de ofertas).
- **Tipografia:** Nimbus Sans (`app/fonts/`) é a família única de todo o texto. Todo título (h1, h2, h3 e títulos de card) em caixa alta, negrito, entrelinha justa. Exceção: "BnL" mantém a grafia própria mesmo em títulos.
- **Layout (referência: thepowerplant.org):** fundo branco, barra lateral fixa no desktop com navegação e a logo no pé, réguas pontilhadas separando seções, metadados em caixa alta pequena, títulos grandes, cards sem caixa (arte em destaque, metadados, título), botões retos (sem cantos arredondados) em preto para a ação principal e cinza para ações secundárias. Nada na identidade é arredondado: botões, tags, chips e ícones têm cantos retos.
- **Grafismos do template:** módulo de pixel (`PixelField` em `components/brand-graphics.tsx`, quadrados em verde/sálvia) em rodapé, carregamentos, estados vazios e blocos de data. Réguas continuam pontilhadas e retas. Testados e descartados: linhas em degrau e fragmento ampliado do símbolo na barra lateral.
- **Grafismos regionais:** contornos em pixel das UFs (`RegionGlyph` em `components/region-glyph.tsx`, dados em `lib/region-glyphs.ts`), no estilo do símbolo da logo, usados como **ícone pequeno, verde, fundo transparente e sem texto** (ao lado da cidade/local). O bloco grande com rótulo "DANCE MAP / LUGAR" foi descartado por ficar desproporcional.

### Motion

Pouco e com função; nada de parallax, surgir ao rolar, brilho ou neon. Só CSS e recursos do navegador (sem bibliotecas), e tudo desligado com "reduzir movimento" (`prefers-reduced-motion`). Animações em `app/globals.css`.

- Pixels: `PixelField motion="flow"` (corrente diagonal que troca o tom dos módulos e alguns saltam uma casa; trocas secas, só cores da paleta) no rodapé, blocos de data, 404 e Participe; `PixelSnake` (rastro em degraus como o traço do símbolo) nos carregamentos e no módulo da chamada de cadastro. Módulos com leve sobreposição (1.06) para não abrir frestas.
- Logo: o traço do símbolo se desenha ao carregar (`<Logo draw="id-único" />`), o texto entra depois.
- Flyer do card da Agenda se desloca até a página do evento (React `ViewTransition`, nome `flyer-<slug>`; só uma lista por página com `morph`).
- Brasil em pixel: estados com eventos acendem de oeste para leste, cidades surgem, zoom em degraus até o ponto escolhido antes do mapa real; no desktop, uma bola de leve escurecimento (preto com transparência) segue o mouse devagar.
- Filtros: cards entram em sequência quando a lista muda (não na primeira exibição). Hover: régua da data vira linha cheia, setas dos botões se deslocam. Barra lateral: contagem animada. Carrossel de destaques no celular: indicador em quadradinhos.

O mapa é parte central da identidade: estilo de mapa customizado, discreto, nas cores da marca, que deixe os marcadores e a arte dos eventos em primeiro plano.

## Fases

Fase atual: **Fase 1 (MVP)**. Não implementar marketplace completo, contas de organizador, importação automática ou personalização antes da hora; apenas deixar o schema e a estrutura prontos para isso.

## Convenções

- Componentes em `components/`, sem bibliotecas de UI prontas que imponham estética de template.
- Textos da interface centralizados em `lib/copy.ts`, em PT-BR, sem hipérbole.
- Antes de concluir uma tarefa: `npm run build` sem erros e verificação visual em mobile e desktop.
