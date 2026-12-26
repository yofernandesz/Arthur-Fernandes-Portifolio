<p align="center">
  <img src="docs/assets/desktop.webp" width="900" alt="Portfólio em azul e branco no desktop, com o nome Arthur Fernandes ao lado do retrato" />
</p>

<h1 align="center">Arthur Fernandes · Portfólio</h1>

<p align="center">Portfólio profissional de desenvolvimento de software, com projetos web e mobile e uma experiência editorial em português.</p>

<p align="center">
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-0E1728?labelColor=293E65" alt="React 19" /></a>
  <a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-7-0E1728?labelColor=293E65" alt="Vite 7" /></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-24%20LTS-0E1728?labelColor=293E65" alt="Node.js 24 LTS" /></a>
  <a href="https://github.com/yofernandesz/Arthur-Fernandes-Portifolio/actions/workflows/ci.yml"><img src="https://github.com/yofernandesz/Arthur-Fernandes-Portifolio/actions/workflows/ci.yml/badge.svg?branch=main" alt="Status do GitHub Actions na main" /></a>
</p>

## Projetos do portfólio

| Projeto | O que faz | Tecnologias |
| --- | --- | --- |
| **BuscaGames** · [Demo](https://busca-games.vercel.app) · [Código](https://github.com/yofernandesz/BuscaGames) | Catálogo de jogos com avaliações, biblioteca pessoal e uma roleta para escolher o próximo jogo. | React, Vite, Node.js |
| **Luminus** · [Capturas](#luminus) | Mede a iluminação em lux, registra o histórico da sessão e sugere atividades adequadas à luminosidade. | Android, Java, XML |
| **SensoriAll** · [Capturas](#sensoriall) | Projeto acadêmico que monitora sensores do celular e explora a detecção de possíveis quedas. | Android, Kotlin, APIs REST |
| **Soares Açaí** · [Demo](https://yofernandesz.github.io/Soares-A-a-/) · [Código](https://github.com/yofernandesz/Soares-A-a-) | Cardápio digital em que o cliente monta o açaí por etapas e envia o pedido pelo WhatsApp da loja. | React, TypeScript, Vite, GitHub Actions |
| **For You** · [Demo](https://yofernandesz.github.io/For-You/) · [Código](https://github.com/yofernandesz/For-You) | Presente digital com fotos, carta e a história de um casal, embrulhado em cetim com um laço para puxar. | HTML, CSS, JavaScript, WebGL |

No portfólio, o controle de luz do Luminus alterna entre as capturas reais de cada nível de iluminação. No Soares Açaí, o visitante escolhe os ingredientes e o copo se monta. No For You, puxar o laço abre o cetim e revela a tela do projeto. Clique na capa ou abra a galeria e selecione uma miniatura para ampliar a captura. Para voltar ao projeto, use o botão de fechar ou pressione **Esc**. No README, as miniaturas abrem os arquivos de imagem.

### Luminus

<p align="center">
  <a href="public/images/projects/luminus/ambiente-escuro.webp"><img src="public/images/projects/luminus/ambiente-escuro.webp" width="160" alt="Luminus em ambiente escuro, com leitura de 25 lux" /></a>
  <a href="public/images/projects/luminus/iluminacao-baixa.webp"><img src="public/images/projects/luminus/iluminacao-baixa.webp" width="160" alt="Luminus com iluminação baixa, com leitura de 180 lux" /></a>
  <a href="public/images/projects/luminus/iluminacao-moderada.webp"><img src="public/images/projects/luminus/iluminacao-moderada.webp" width="160" alt="Luminus com iluminação moderada, com leitura de 450 lux" /></a>
  <a href="public/images/projects/luminus/iluminacao-intensa.webp"><img src="public/images/projects/luminus/iluminacao-intensa.webp" width="160" alt="Luminus com iluminação intensa, com leitura de 1.200 lux" /></a>
</p>

### SensoriAll

<p align="center">
  <a href="public/images/projects/sensorial/protecao.webp"><img src="public/images/projects/sensorial/protecao.webp" width="160" alt="Tela inicial do SensoriAll com o botão Ativar proteção" /></a>
  <a href="public/images/projects/sensorial/monitoramento-ativo.webp"><img src="public/images/projects/sensorial/monitoramento-ativo.webp" width="160" alt="Painel do SensoriAll durante o monitoramento" /></a>
  <a href="public/images/projects/sensorial/graficos-de-sensores.webp"><img src="public/images/projects/sensorial/graficos-de-sensores.webp" width="160" alt="Gráfico em tempo real do acelerômetro na aba Sensores" /></a>
  <a href="public/images/projects/sensorial/ajustes-de-protecao.webp"><img src="public/images/projects/sensorial/ajustes-de-protecao.webp" width="160" alt="Ajustes de proteção com opções da API Socorro" /></a>
</p>

## Portfólio no celular

<details>
<summary>Ver a versão mobile</summary>

<img src="docs/assets/mobile.webp" width="340" alt="Apresentação no celular, com o retrato acima do nome e botões para projetos e contato" />

</details>

## Tecnologias e arquitetura

A interface usa React, JavaScript, HTML semântico, CSS nativo e ícones Lucide. O Node.js executa as ferramentas, e o Vite gera os arquivos estáticos. A navegação usa âncoras, e a lógica de conteúdo e de rolagem é executada no navegador.

| Caminho | Responsabilidade |
| --- | --- |
| `src/components/` | Seções, menus e componentes visuais |
| `src/lib/` | Endereço das imagens, posição do cursor para os efeitos de luz, preferência de movimento e tecido em WebGL |
| `src/data/portfolio.js` | Perfil, tecnologias, projetos, contatos e metadados |
| `src/styles/` | Identidade visual, layout e movimento |
| `public/` | Imagens WebP, fontes locais, favicon e metadados de compartilhamento |
| `tests/` | Testes do build no Chromium com Playwright |
| `.github/workflows/` | Validação e etapa de publicação pelo GitHub Actions |

## Instalação e testes

Use Node.js 24 LTS (`nvm use`, se tiver nvm) e execute:

```bash
npm ci
npm run dev
```

Para validar o build de produção:

```bash
npm run lint
npm audit --audit-level=high
npm run build
npx playwright install chromium
npm test
```

O workflow está em [Qualidade e publicação](.github/workflows/ci.yml). Os testes verificam carregamento dos recursos, CSP, console, menu mobile, abertura por âncora, ausência de rolagem horizontal de 320 a 2560 px, navegação por teclado, controle de luz, montagem do copo, abertura do presente, links externos e detalhes dos projetos. A CI executa os testes com um prefixo de URL para verificar a compatibilidade com o GitHub Pages.

## Configuração e conteúdo

`PORTFOLIO_URL` é opcional no desenvolvimento. Defina-a no ambiente de build ou em um arquivo local baseado em [.env.example](.env.example). Use a URL pública HTTPS completa, incluindo o prefixo do repositório quando aplicável. Esse valor define o caminho dos recursos, a URL canônica e os metadados sociais do build.

- **Projetos e tecnologias.** Edite [portfolio.js](src/data/portfolio.js). Para incluir um projeto, copie uma entrada, use um `id` único e preencha dados verificados. `featured: true` dá mais espaço ao item na galeria. `stage` escolhe um palco interativo (`cup` para o copo, `gift` para o presente); sem ele, a capa é exibida normalmente. Uma tecnologia citada em um projeto vira, em Competências, um atalho para ele. Cada grupo de `skills` vira uma faixa em movimento, e os sentidos se alternam conforme a ordem.
- **Contatos.** Preencha `contact.email` com o endereço sem `mailto:` e os perfis com URLs HTTPS. Campos vazios ficam fora da interface.
- **Imagens.** Salve os arquivos em `public/images/` e informe `src`, `alt`, `width` e `height` em `hero.photo`, `about.photo` ou no campo `image` do projeto. Use imagens quase quadradas para a apresentação e Sobre mim, e no formato 3:2 para capas de projetos. O caminho do arquivo começa em `/images/`. `mobile` é o recorte para telas de até 899 px, ou até o valor de `mobileUntil`, e `small` é uma versão menor da mesma imagem. Inclua capturas complementares em `screenshots`, com legendas: `companion: true` mostra a captura ao lado da capa, e `lux` a inclui no controle de luz. O original do retrato está em `retrato-formal.jpg`. Para compartilhar, ajuste `seo.image` (1200 × 630). O favicon vem de `seo.favicon`.

## Segurança

Consulte a [política de segurança](SECURITY.md) para reportar problemas e conhecer os controles. A CI usa Gitleaks, auditoria npm, permissões restritas e Actions fixadas por SHA. Os builds de produção incluem uma política de conteúdo restritiva.

## Deploy e rollback

O diretório de saída é `dist/`. No **GitHub Pages**, selecione GitHub Actions como origem e configure as variáveis `PORTFOLIO_URL` e `PAGES_PUBLICATION_ENABLED=true` somente quando o plano e a visibilidade escolhida permitirem a publicação. Execute manualmente **Qualidade e publicação** na branch `main`. A etapa de publicação depende da validação e confere o endereço HTTPS retornado.

Para hospedar na **Vercel**, use o preset Vite, o comando `npm run build` e a saída `dist`. Configure `PORTFOLIO_URL` para o domínio selecionado.

Para reverter uma mudança em produção, reverta o commit por Pull Request, aguarde a CI e execute novamente o workflow na `main`. O histórico e as tags continuam disponíveis para inspeção.

## Autor

[Arthur Fernandes (@yofernandesz)](https://github.com/yofernandesz)
