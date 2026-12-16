<!-- Gerado por profile/render.mjs. Edite só profile/config.json. -->

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/header-dark.svg"><img src="profile/cards/header-light.svg" width="100%" alt="Durval Filho (Heihachi), Engenheiro de Software Full Stack, Parnaíba, PI, Brasil"></picture>
</p>

Construo sistemas que substituem planilhas, retrabalho e controle manual: CRMs, plataformas SaaS e automações, com **TypeScript, React, Node.js, Python e PostgreSQL**.

Cuido do ciclo inteiro: entender o problema, modelar os dados, definir permissões, desenvolver, testar e publicar. Também administro empresas de óptica, educação e pagamentos, e boa parte do que construo nasce de gargalos que vejo na operação.

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/projects-dark.svg"><img src="profile/cards/projects-light.svg" width="100%" alt="Projetos"></picture>
</p>

### LabCRM
*gestão para laboratório óptico e óticas*

- **Problema:** pedidos, estoque de lentes, financeiro e produção controlados em lugares separados.
- **Solução:** um sistema único em que o estoque alimenta o serviço, que alimenta o pedido, com alerta de estoque baixo e dados isolados por empresa.
- **Engenharia:** testes E2E que verificam se um cliente enxerga dados de outro e auditoria automática das funções privilegiadas do banco a cada mudança.

`TypeScript` `React` `Supabase` `Playwright` `Vitest`

### Yulta
*CRM para equipes, em desenvolvimento*

- **Problema:** conversa, agenda, tarefas e funil comercial espalhados em quatro ferramentas.
- **Solução:** um só espaço de trabalho, com papéis, permissões e registro de auditoria de cada ação. Acesso, convites e contas já funcionam.
- **Engenharia:** API, web e worker separados em monorepo, filas para tarefas demoradas, tempo real por WebSocket, CI/CD e decisões de arquitetura documentadas.

`NestJS` `React` `Prisma` `Redis` `Docker`

### EcclesiaOS
*SaaS de gestão de igrejas, em desenvolvimento*

- **Problema:** administrar várias igrejas de uma congregação sem misturar dados nem acessos.
- **Solução:** hierarquia em três níveis (administração geral, congregação e igreja local), cada um com a própria visão.
- **Engenharia:** monorepo com design system próprio compartilhado e ambiente local completo, com banco e e-mails de teste.

`Next.js` `TypeScript` `Supabase` `Turborepo`

### Cockpit de prospecção
*operação comercial B2B do FIT LAB*

- **Problema:** acompanhar o contato com óticas de três estados sem perder o histórico.
- **Solução:** painel com 152 óticas do PI, CE e MA, situação de cada contato, ação direta no WhatsApp e exportação para Excel.

### Outros projetos

| Projeto | O que resolve | Tecnologias |
|---|---|---|
| [perfil-em-quadrados](https://github.com/durvalfilho/perfil-em-quadrados) | Código aberto: modelo e tutorial em português para montar um perfil como este. | Node.js, SVG, GitHub Actions |
| [Mentoria Presença Digital](https://projeto-mentoria-two.vercel.app/) | Site da mentoria, com diagnóstico gratuito da presença digital e inscrição online. | Astro, JavaScript |
| **Controle de folha e comissões** | Reúne colaboradores, comissões de venda, pagamentos PJ e fechamento mensal por unidade. | React, TypeScript, Supabase |
| **VantagPay** | Site com diagnóstico fiscal sobre split de pagamento e painel administrativo para a fintech. | React, TypeScript, Supabase |
| **Automação de atendimento** | Conecta CRM, webhooks e agentes de IA para agilizar atendimento e vendas. | n8n, APIs, IA |
| **Prevenção a fraude em boletos** | Projeto de solução que valida a linha digitável e confirma a autenticidade por QR Code. | n8n, APIs, CRM |
| **Plataforma de e-mail em massa** | Arquitetura projetada para mais de 100 mil envios por semana, com filas e domínios separados (DDD). | FastAPI, Celery, Redis, Amazon SES |
| **Plataforma de perícia digital** | Site institucional com modo de apresentação para audiências e glossário técnico pesquisável. | React, TanStack, TypeScript |
| [Portfólio e blog](https://durvaldevelop.vercel.app/) | Reúne notícias de tecnologia por RSS e publica resumos com crédito à fonte. | React, TypeScript, Vite |
| [Artools](https://projeto-caneta-gamma.vercel.app/) | Estudo de página de produto com catálogo e animação guiada pela rolagem. | Astro, JavaScript |

### git blame: o que é da comunidade, o que é meu

Uso open source onde ele já resolve bem e concentro meu tempo na regra de negócio.

| Necessidade | Da comunidade | Meu |
|---|---|---|
| **Interface** | shadcn/ui, Tailwind CSS | Design system próprio, com cores, componentes e telas desenhadas para cada fluxo. |
| **Dados de várias empresas** | PostgreSQL, Supabase | Modelo de dados, regras de acesso e os testes que tentam furar o isolamento. |
| **Filas e tempo real** | BullMQ, Redis, Socket.IO | Divisão entre API e worker e a decisão do que roda na hora e do que vai para a fila. |

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/stack-dark.svg"><img src="profile/cards/stack-light.svg" width="100%" alt="Stack: TypeScript, React, Next.js, Astro, Tailwind, Node.js, NestJS, Python, PostgreSQL, Supabase, Prisma, Redis, Docker, Vitest, Git, Vercel"></picture>
</p>

### Contato

Aberto a vagas e projetos de engenharia de software. Os repositórios dos sistemas são privados; apresento o código e as decisões técnicas em uma chamada.

<p align="center">
  <a href="https://www.linkedin.com/in/durvaldmf/"><picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/link-1-dark.svg"><img src="profile/cards/link-1-light.svg" width="23%" alt="LinkedIn"></picture></a>
  <a href="https://durvaldevelop.vercel.app/"><picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/link-2-dark.svg"><img src="profile/cards/link-2-light.svg" width="23%" alt="Portfólio"></picture></a>
  <a href="https://www.instagram.com/durvaldmf/"><picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/link-3-dark.svg"><img src="profile/cards/link-3-light.svg" width="23%" alt="Instagram"></picture></a>
</p>
