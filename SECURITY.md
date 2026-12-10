# Segurança

A versão 1.x do portfólio recebe correções de segurança. Para comunicar uma vulnerabilidade, use **Security → Report a vulnerability** no repositório, quando o recurso estiver habilitado. Como alternativa, contate [Arthur Fernandes](https://github.com/yofernandesz) e solicite um canal privado. Inclua o impacto, o ambiente e a versão. Remova tokens, dados pessoais e credenciais de toda evidência.

## Superfície e controles

- O build é estático. A aplicação não mantém contas, cookies, banco de dados, sessões, formulários nem APIs próprias. CSRF, SQL injection, controle de acesso de aplicação, CORS e rate limiting de endpoints próprios não se aplicam.
- React renderiza o conteúdo como texto. A geração de metadados escapa atributos HTML. Os links externos configurados usam HTTPS e, ao abrir outra aba, incluem `noopener noreferrer`.
- A CSP de produção restringe scripts, estilos, fontes e imagens à própria origem. A configuração do domínio aceita uma URL HTTPS sem credenciais. O GitHub Pages não permite configurar cabeçalhos arbitrários por repositório. Diretivas que exigem cabeçalho HTTP, como `frame-ancestors`, dependem do provedor de hospedagem.
- O build incorpora conteúdo e ativos públicos. Trate todas as variáveis `VITE_*` como públicas. `PORTFOLIO_URL` também é pública. Use GitHub Secrets somente para credenciais de serviços que venham a ser integrados.
- A CI usa Gitleaks com saída mascarada, `npm audit` com bloqueio para severidade alta ou crítica e testes de navegador sobre o build. Os arquivos de workflow restringem permissões e fixam Actions por SHA completo.

Se uma credencial aparecer em um commit, revogue-a e substitua-a antes de qualquer publicação. Combine com os mantenedores a remoção dos dados do histórico e demais cópias quando necessário.

## Configuração no GitHub

Quando disponível no plano do repositório, habilite Dependabot Alerts e Security Updates, Secret Scanning, Push Protection e CodeQL. Em `main`, exija Pull Request e a verificação **Validar portfólio**, e bloqueie force push e exclusão. As atualizações de versões do Dependabot estão em [.github/dependabot.yml](.github/dependabot.yml). O Gitleaks e a auditoria npm da CI complementam esses recursos.
