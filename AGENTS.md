# Instruções para agentes — repositório de publicação

Este repositório publica o site Faro de Viagem via GitHub Pages. A **fonte de verdade** do app, da web e do gerador do site é `juliannelborges/curiosidades-de-viagem`; consulte o `AGENTS.md` e o `CLAUDE.md` de lá antes de mudanças relacionadas ao produto.

- **Não edite à mão** páginas geradas da raiz nem `jogar/`. Modifique os arquivos-fonte no repositório do app, execute o gerador/build documentado e traga o resultado para cá por PR.
- Preserve `/`, `/privacidade.html`, `/suporte.html` e `/jogar/`, além de sitemap, robots, SEO, CSP e caminhos dos assets.
- Mantenha a identidade visual oficial (logo, Faísca, tokens e paleta); prefira telas leves, com hierarquia clara e sem excesso de cartões ou divisórias.
- Use branch e PR para qualquer alteração. Informe a origem dos arquivos gerados, checks realizados, URLs verificadas, riscos e plano de reversão.
- O ambiente de preview na Netlify e o Supabase de testes **não devem ser considerados ativos** até serem configurados e validados. Nunca conecte um preview a credenciais ou dados de produção sem análise e autorização explícitas.
- **Aprovação não é merge.** Não faça merge nem publique no GitHub Pages sem autorização específica; não altere banco, secrets ou Edge Functions de produção.
- Quando a mudança afetar código ou regras, revise e teste na origem antes de sincronizar os artefatos aqui.
