<div align="center">

<a href="https://t-ai-labs.github.io/awesome-paperclip-companies/"><img src="site/favicon.svg" width="72" height="72" alt=""></a>

# Awesome Paperclip Companies

**Start an AI company with one command.**<br>
113 ready-made companies for [Paperclip](https://github.com/paperclipai/paperclip), compared side by side and import-tested every week.

[![Companies](https://img.shields.io/badge/companies-113-0f766e)](https://t-ai-labs.github.io/awesome-paperclip-companies/)
[![Import-tested weekly](https://img.shields.io/badge/import--tested-weekly-0f766e)](#how-every-company-is-tested)
[![License: MIT](https://img.shields.io/badge/license-MIT-555)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/T-AI-Labs/awesome-paperclip-companies?style=flat&color=0f766e)](https://github.com/T-AI-Labs/awesome-paperclip-companies/stargazers)

### [Browse all 113 companies →](https://t-ai-labs.github.io/awesome-paperclip-companies/)

<a href="#quick-start">Quick start</a> &nbsp;·&nbsp; <a href="#start-here">Start here</a> &nbsp;·&nbsp; <a href="#all-companies">All companies</a> &nbsp;·&nbsp; <a href="#faq">FAQ</a> &nbsp;·&nbsp; <a href="https://github.com/T-AI-Labs/awesome-paperclip-companies/issues/new?template=suggest-company.yml">Suggest a company</a>

<br>

<a href="https://t-ai-labs.github.io/awesome-paperclip-companies/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/site-dark.png">
    <img src=".github/assets/site-light.png" alt="The list of companies with search, filters and sortable columns for agents, skills, teams and levels" width="860">
  </picture>
</a>

</div>

## Quick start

**1. Start Paperclip** on your machine. It runs locally, with its own database, and needs Node.js 24.11 or newer.

```bash
npx paperclipai onboard --yes
```

**2. Import a company** in a second terminal. The first run takes a few minutes while `npx` downloads the importer. Add `--dry-run` to preview a company first.

```bash
npx companies.sh add paperclipai/companies/gstack
```

That's it: open Paperclip at <http://localhost:3100> and your new company is there, with its agents and org chart.

### What is `companies.sh`?

The command-line importer from the Paperclip organization ([source](https://github.com/paperclipai/companies-tool)). You give it a company package on GitHub, and it brings the company and its agents into your Paperclip. You don't install anything: `npx` fetches it when you run it.

| Add this | To |
| :--- | :--- |
| `--dry-run` | preview the import without changing anything |
| `--target new` or `--target existing` | create a new company or add to one you have |
| `--agents ceo,cto` | take only some of the agents |
| `--include company,agents,skills` | choose what comes along; the default is the company and its agents |
| `--connection custom-url --api-base <url>` | import into a Paperclip that runs somewhere else |

> [!TIP]
> Prefer no terminal? [PaperclipDesk](https://github.com/T-AI-Labs/PaperclipDesk) is a Windows app by the maintainers of this list. It starts Paperclip for you and creates companies from the Paperclip catalog in a few clicks.

## Start here

Not sure which one? These are the most-starred companies of the Paperclip catalog for each job.

**Ship software** with [Superpowers Dev Shop](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/superpowers/): 4 agents, 14 skills

```bash
npx companies.sh add paperclipai/companies/superpowers
```

**Audit security** with [Trail of Bits Security](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/trail-of-bits-security/): 28 agents, 35 skills

```bash
npx companies.sh add paperclipai/companies/trail-of-bits-security
```

**Run research** with [K-Dense Science Lab](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/kdense-science-lab/): 54 agents, 177 skills

```bash
npx companies.sh add paperclipai/companies/kdense-science-lab
```

**Make games or media** with [Donchitos Game Studio](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/donchitos-game-studio/): 49 agents, 37 skills

```bash
npx companies.sh add paperclipai/companies/donchitos-game-studio
```

**Run a business** with [Agency Agents](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/agency-agents/): 167 agents

```bash
npx companies.sh add paperclipai/companies/agency-agents
```

## All companies

<p><a href="#software">💻 Software <sup>44</sup></a> &nbsp;·&nbsp; <a href="#security">🔒 Security <sup>5</sup></a> &nbsp;·&nbsp; <a href="#research">🔬 Research <sup>9</sup></a> &nbsp;·&nbsp; <a href="#creative">🎨 Creative <sup>14</sup></a> &nbsp;·&nbsp; <a href="#business">💼 Business <sup>41</sup></a></p>

Sorted by stars. Each name opens a page with the full org chart, goals, teams, skills and the import command.

<a id="software"></a>

### 💻 Software

Engineering teams that plan, build, review and ship.

| Company | What it does | Agents | Skills | Teams | Stars |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [**Superpowers Dev Shop**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/superpowers/) | A disciplined software development company powered by the Superpowers workflow… | 4 | 14 | – | 311.7K |
| [**GStack**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/gstack/) | Engineering company powered by gstack workflow skills — distinct cognitive modes for… | 5 | 27 | 1 | 138.8K |
| [**Fullstack Forge**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/fullstack-forge/) | A full-service software development consultancy with 66 specialized skills covering 12… | 49 | 66 | 10 | 12.2K |
| [**ClawTeam Engineering**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/clawteam-engineering/) | Agentic software engineering through self-organizing multi-agent teams that plan, build… | 5 | 1 | – | 5.5K |
| [**RedOak Review**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/redoak-review/) | A boutique code quality, design, and security review agency powered by pragmatic… | 5 | 6 | 1 | 3.9K |

<details>
<summary><b>Show 39 more</b></summary>

| Company | What it does | Agents | Skills | Teams | Stars |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [**AgentSys Engineering**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/agentsys-engineering/) | AI-powered software engineering company that orchestrates the full development lifecycle… | 5 | 14 | 1 | 1K |
| [**Hybrid Team**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/l1l1thly-hybrid-team/) | PetAgent coordinator + planner + reviewer + psychologist plus two external Claude Code… | 6 | – | – | 11 |
| [**Small Dev Team**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/l1l1thly-small-dev-team/) | An eight-agent engineering company — strategy coordinator, technical coordinator… | 8 | – | 1 | 11 |
| [**Compound Engineering Co.**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/iamfiscus-compound-engineering-co/) | An agent-native engineering company organized around the Plan-Work-Review-Compound loop… | 27 | 11 | 7 | 7 |
| [**Example DevOps**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/dekhtyarev-devoops-paperclip/) | A generic eight-role DevOps agent company for infrastructure delivery, read-only… | 8 | 60 | – | 7 |
| [**Bell Labs**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/stubbi-bell-labs/) | 10-agent industrial-research lab modeled on Bell Labs (1925–1984). CEO is a Kelly-style… | 10 | 22 | 4 | 5 |
| [**Atlas Engineering**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-atlas-engineering/) | A product-engineering organization that takes web software from rough idea to production… | 7 | 3 | 2 | 2 |
| [**Craftsman Dev Shop**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-craftsman-dev-shop/) | A small, disciplined software studio that turns rough ideas into shipped features through… | 5 | 3 | 1 | 2 |
| [**Flowsmith Engineering**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-flowsmith/) | A phase-gated AI coding company that moves every change through Research, Plan… | 8 | 5 | 2 | 2 |
| [**Forgeline Engineering**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-forgeline-engineering/) | Self-organizing engineering company that decomposes work into dependency-aware tasks… | 5 | 3 | 1 | 2 |
| [**Launchpad SaaS**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-launchpad-saas/) | A B2B SaaS startup that ships a focused product and grows it product-led, turning raw… | 10 | 5 | 3 | 2 |
| [**Polyglot Consultancy**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-polyglot-consultancy/) | A polyglot software consultancy delivering backend, frontend, mobile, platform, data, and… | 23 | 30 | 6 | 2 |
| [**Relay Engineering**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-relay-engineering/) | A development-lifecycle company that runs software work as a relay — tasks are discovered… | 5 | 8 | 1 | 2 |
| [**Stackwise Engineering**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-stackwise-engineering/) | An engineering company that ships software through distinct cognitive modes — product… | 5 | 20 | 1 | 2 |
| [**DomainForge AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-domainforge-ai/) | Domain knowledge and technical documentation company specializing in code structure… | 54 | 65 | 3 | 1 |
| [**Hooklift**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/techtrader86-hooklift/) | AI company that reverse-engineers viral Instagram Reels and carousel patterns in a niche… | 5 | 2 | – | 1 |
| [**IntegrateForge AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-integrateforge-ai/) | Third-party tool integrations for engineering and construction ecosystem | 21 | 21 | – | 1 |
| [**Micronaut Agent Company**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/alvarosanchez-micronaut-agent-company/) | Agent company for Micronaut open-source maintenance that drives a related repository… | 8 | 18 | 1 | 1 |
| [**PromptForge AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-promptforge-ai/) | Advanced Prompt Engineering & Orchestration Specialists | 23 | 24 | – | 1 |
| [**QualityForge AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-qualityforge-ai/) | Testing, debugging, coding excellence, and quality assurance | 38 | 42 | – | 1 |
| [**SaaSForge AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-saasforge-ai/) | Customer onboarding automation, multi-tenant SaaS operations, and customer lifecycle… | 16 | 26 | 2 | 1 |
| [**Startup MVP Lab**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/lucassantana-dev-startup-mvp/) | A startup-focused company template optimized for rapid MVP shipping, customer discovery… | 4 | 4 | – | 1 |
| [**AoC Solver 2025**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/rolandtritsch-pcc-aoc-solver-2025-scala/) | Advent of Code 2025 Scala 3 solver squad with CTO-controlled part-by-part progress and… | 7 | 7 | – | – |
| [**AoC Solver 2025 Python**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/rolandtritsch-pcc-aoc-solver-2025-python/) | Advent of Code 2025 Python solver squad with CTO-controlled part-by-part progress and… | 7 | 7 | – | – |
| [**Casa de Software**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/rclr-labs-software-house/) | Organograma de uma casa de software governada por agentes — coordenação, desenho técnico… | 9 | 8 | 1 | – |
| [**Dev Company**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/xiaoquqi-dev-comapny/) | 面向软件产品研发的中文公司流程，覆盖 CEO 决策、CTO 设计、PM 原型、开发实现、挑战审查与 QA 验证。 | 6 | 11 | 1 | – |
| [**Documentação e Suporte**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/rclr-labs-documentacao-e-suporte/) | Organograma de documentação de produto e suporte técnico — referência que acompanha o… | 3 | 3 | – | – |
| [**Engenharia de Dados**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/rclr-labs-engenharia-de-dados/) | Organograma de dado — contrato, modelagem, pipeline, qualidade contínua e análise, com… | 5 | 3 | – | – |
| [**Fábrica de Testes**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/rclr-labs-fabrica-de-testes/) | Operação de teste governada por agentes — gerente de teste, especialistas por tipo… | 9 | 4 | 1 | – |
| [**MCM Forge**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/golfballnut-mcm-forge/) | Reusable AI company template — CEO takes a PRD, hires domain specialists, and ships… | 19 | 12 | – | – |
| [**PaperclipAI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/boosey-gclip/) | PaperclipAI company package combining gstack engineering rigor with company-level… | 13 | 37 | – | – |
| [**Plataforma e Operação**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/rclr-labs-plataforma-e-operacao/) | Organograma de plataforma, entrega e confiabilidade — infraestrutura declarada, mudança… | 4 | 3 | – | – |
| [**Product Studio**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/pierrecorbay-product-studio/) | Lean engineering company powered by gstack workflow skills - distinct cognitive modes for… | 7 | 25 | 1 | – |
| [**Produto e Design**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/rclr-labs-produto-e-design/) | Organograma de descoberta e desenho de produto — problema antes de solução, usuário real… | 3 | 3 | – | – |
| [**RetroStudio**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/slbailey-retro-studio/) | AI broadcast operations company for RetroVue — simulated linear TV network design and… | 25 | 37 | 6 | – |
| [**Solo CTO Workspace**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/tretail-company/) | One developer supervising Claude Code agents with a human plan-approval gate before any… | 4 | – | – | – |
| [**Stackryze**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/vishnubyrraju-stackryze-paperclip/) | Open, free, reliable infrastructure for 13,000+ developers across 110+ countries… | 18 | 10 | 5 | – |
| [**Teck Monorepo Engineering**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/teck-lab-teck-monorepo/) | Paperclip-managed engineering company for the Teck Nx monorepo. | 8 | 51 | – | – |
| [**Teck Platform Engineering**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/teck-lab-teck-agents/) | Agentic software engineering team for the Teck platform — a .NET 10 microservices… | 25 | 5 | 3 | – |

</details>

<sub><a href="https://t-ai-labs.github.io/awesome-paperclip-companies/?category=software">Filter and sort Software on the site →</a></sub>

<a id="security"></a>

### 🔒 Security

Audits, reverse engineering and secure development.

| Company | What it does | Agents | Skills | Teams | Stars |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [**Trail of Bits Security**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/trail-of-bits-security/) | A prestigious security auditing and verification firm with expertise in smart contract… | 28 | 35 | 5 | 8K |
| [**Bulwark Security**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-bulwark-security/) | A defensive security audit and advisory firm that scopes authorized assessments, models… | 6 | 3 | 2 | 2 |
| [**Citadel Audit Group**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-citadel-audit/) | A deep-audit security verification firm. Four practice teams — smart contracts… | 14 | 15 | 4 | 2 |
| [**Sentinel Review Board**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-sentinel-review-board/) | An independent code-review firm that examines submitted changes for security… | 5 | 3 | 1 | 2 |
| [**Segurança Ofensiva**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/rclr-labs-seguranca-ofensiva/) | Organograma de avaliação de segurança sob autorização escrita — modelo de ameaça, teste… | 5 | 3 | – | – |

<a id="research"></a>

### 🔬 Research

Science, intelligence digests and research labs.

| Company | What it does | Agents | Skills | Teams | Stars |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [**K-Dense Science Lab**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/kdense-science-lab/) | A multi-disciplinary scientific research institute powered by 177 specialized skills… | 54 | 177 | 11 | 56K |
| [**ClawTeam Research Lab**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/clawteam-research-lab/) | Autonomous AI research automation through coordinated multi-agent teams that conduct… | 4 | 1 | – | 5.5K |
| [**Aeon Intelligence**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/aeon-intelligence/) | Autonomous AI intelligence company powered by Aeon — runs research, engineering, crypto… | 4 | 32 | – | 787 |
| [**Helios Intelligence**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-helios-intelligence/) | An always-on intelligence company that runs continuous research, signal engineering, and… | 5 | 11 | 2 | 2 |
| [**Helix Research Institute**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-helix-research-institute/) | A multi-disciplinary computational research institute that turns scientific questions… | 21 | 28 | 5 | 2 |

<details>
<summary><b>Show 4 more</b></summary>

| Company | What it does | Agents | Skills | Teams | Stars |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [**Meridian Research Lab**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-meridian-research-lab/) | A rigorous research lab that turns open questions into evidence-backed reports through… | 6 | 3 | 2 | 2 |
| [**Gaming Monitor Intel**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/nic-southern-gaming-monitor-intel/) | Multi-agent intelligence company for gaming markets — sweepstakes, skill games, gray-area… | 8 | 16 | – | – |
| [**PapersFlow**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/papersflow-ai-papersflow/) | A research-focused Agent Company for literature search, citation verification, and… | 6 | 4 | – | – |
| [**Research Corp**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/nickkyjimmy-research-corp/) | Hierarchical research company — a pipeline from brief intake through research planning… | 6 | 8 | 1 | – |

</details>

<sub><a href="https://t-ai-labs.github.io/awesome-paperclip-companies/?category=research">Filter and sort Research on the site →</a></sub>

<a id="creative"></a>

### 🎨 Creative

Games, media and creative production.

| Company | What it does | Agents | Skills | Teams | Stars |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [**Donchitos Game Studio**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/donchitos-game-studio/) | Full-service indie game development studio with 49 coordinated AI agents spanning… | 49 | 37 | 7 | 34.4K |
| [**MiniMax Studio**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/minimax-studio/) | Full-service digital studio that builds apps, creates visual effects, and produces… | 5 | 10 | – | 13.8K |
| [**TÂCHES Creative**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/taches-creative/) | A creative strategy and meta-skills agency specializing in thinking frameworks, research… | 6 | 35 | 2 | 2K |
| [**Slope Studio**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/dasein108-company/) | Organization-mode Slope Studio growth company for unlocking YouTube monetization. | 8 | – | – | 3 |
| [**Aurora Creative Agency**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-aurora-creative/) | A brand and content agency that turns raw business goals into positioning, campaigns, and… | 6 | 3 | 2 | 2 |

<details>
<summary><b>Show 9 more</b></summary>

| Company | What it does | Agents | Skills | Teams | Stars |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [**Content Engine**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-content-engine/) | A full-loop content-marketing company that turns search data and live trends into… | 6 | 5 | 1 | 2 |
| [**Episodic Video Studio**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-episodic-video-studio/) | A serialized-video superproduction studio that moves each episode through writing… | 28 | 8 | 8 | 2 |
| [**Pixelforge Game Studio**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-pixelforge-game-studio/) | An indie game studio org that takes a game from raw concept to a polished playable build… | 8 | 3 | 3 | 2 |
| [**Prism Digital Studio**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-prism-digital-studio/) | A full-service digital studio that builds applications, produces visual effects and… | 5 | 10 | 2 | 2 |
| [**Quillhouse Media**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-quillhouse-media/) | A multi-format publishing house that turns one editorial vision into books, a recurring… | 9 | 5 | 3 | 2 |
| [**Short-Form Studio**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-short-form-studio/) | An analytics-driven short-form video studio that plans, produces, and publishes vertical… | 9 | 5 | 3 | 2 |
| [**Loopy AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-loopy-ai/) | Creative AI, content generation, and artistic applications | 6 | 10 | 1 | 1 |
| [**Gratifire**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/slbailey-gratifire-game-studio/) | Game design studio building the Gratifire iOS game with React — coordinated AI agents for… | 37 | 37 | 5 | – |
| [**Shoshin**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/00pz-shoshin/) | Multi-niche short-form social media content engine. Produces platform-native content for… | 2 | 22 | – | – |

</details>

<sub><a href="https://t-ai-labs.github.io/awesome-paperclip-companies/?category=creative">Filter and sort Creative on the site →</a></sub>

<a id="business"></a>

### 💼 Business

Product, consulting, finance and whole agencies.

| Company | What it does | Agents | Skills | Teams | Stars |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [**Agency Agents**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/agency-agents/) | A complete AI agency with 167 specialized agents across 10 divisions — engineering… | 167 | – | 10 | 166.3K |
| [**Product Compass Consulting**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/product-compass-consulting/) | Full-service AI product management consultancy with 65 specialized skills covering… | 48 | 65 | 8 | 27.7K |
| [**ClawTeam Capital**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/clawteam-capital/) | AI-powered investment analysis through specialized multi-agent teams that research… | 7 | 1 | – | 5.5K |
| [**Open Accountant**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/openaccountant-paperclip/) | AI-powered accounting department for autonomous companies. Tracks revenue, expenses… | 2 | – | – | 111 |
| [**Solo Pack**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/l1l1thly-solo-pack/) | The minimum viable PetAgent — one coordinator, one executor, one psychologist sidecar. | 3 | – | – | 11 |

<details>
<summary><b>Show 36 more</b></summary>

| Company | What it does | Agents | Skills | Teams | Stars |
| :--- | :--- | ---: | ---: | ---: | ---: |
| [**Endurai**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/radikkhaziev-paperclip/) | Personal AI development company — currently runs the triathlon-agent project; other… | 3 | – | – | 7 |
| [**Financial Services**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/stubbi-financial-services/) | 11-agent finance company — coverage, research, fund admin, and onboarding, with a CEO… | 11 | 35 | 4 | 5 |
| [**Legal Services**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/stubbi-legal-services/) | 13-agent legal company — commercial, regulatory, IP, disputes, and legal-education… | 13 | 154 | 4 | 5 |
| [**Beacon Agency**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-beacon-agency/) | A full-service client-services agency that runs multiple accounts end to end — winning… | 9 | 5 | 3 | 2 |
| [**Brightloop Marketing**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-brightloop-marketing/) | A full-stack AI marketing agency — content, SEO, social, growth, and brand design under… | 6 | 5 | 2 | 2 |
| [**Constellation Agency**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-constellation-agency/) | A full-service AI agency of 41 specialists across ten divisions — engineering, design… | 41 | 6 | 10 | 2 |
| [**Cornerstone People**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-cornerstone-people/) | A people-operations organization that runs the employee lifecycle end to end — hiring… | 8 | 5 | 3 | 2 |
| [**Ever Starter Co**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-ever-starter/) | A ready-to-run general-purpose starter company with a CEO, a product team, and a growth… | 8 | 4 | 2 | 2 |
| [**GreenRoute Home Services**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-greenroute-home-services/) | An AI-run local home-services company. Seven agents handle route-dense scheduling, fast… | 7 | 5 | 3 | 2 |
| [**Harborline Realty**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-harborline-realty/) | An AI-run real-estate brokerage where eight agents take a property from evidence-based… | 8 | 5 | 2 | 2 |
| [**Ledgerline Capital**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-ledgerline-capital/) | An investment research firm that turns market questions into evidence-graded internal… | 6 | 2 | 2 | 2 |
| [**Loyalty Desk**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-loyalty-desk/) | A customer success and support organization that drives retention by pairing proactive… | 8 | 5 | 3 | 2 |
| [**Metaframe Agency**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-metaframe-agency/) | A creative-strategy and meta-skills agency that applies structured thinking frameworks… | 6 | 12 | 2 | 2 |
| [**Northstar Product Consulting**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-northstar-consulting/) | A product strategy consultancy that turns fuzzy product questions into evidence-backed… | 6 | 3 | 2 | 2 |
| [**Pocket Academy**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-pocket-academy/) | A chat-based micro-learning company that teaches any topic in five short messages, checks… | 8 | 5 | 3 | 2 |
| [**Storefront Ops**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-storefront-ops/) | An e-commerce operating company that runs an online store end to end — growth marketing… | 10 | 5 | 2 | 2 |
| [**Summit Ventures**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-summit-ventures/) | An early-stage venture firm that sources startups, runs investment diligence, and… | 8 | 5 | 3 | 2 |
| [**Talentforge Recruiting**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/ever-works-talentforge-recruiting/) | A recruiting and talent-operations firm that runs the full hiring pipeline — sourcing… | 8 | 5 | 2 | 2 |
| [**ContentForge AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-contentforge-ai/) | Automated content creation, website management, and SEO optimization | 17 | 26 | 1 | 1 |
| [**Delivery Agency**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/lucassantana-dev-agency/) | A client-services company template optimized for discovery, delivery, QA, and stakeholder… | 5 | 4 | – | 1 |
| [**DevForge AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-devforge-ai/) | Enterprise development, orchestration, and system architecture | 53 | 59 | 6 | 1 |
| [**ExecForge AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-execforge-ai/) | Executive productivity and personal assistance automation | 16 | 26 | 1 | 1 |
| [**Harbinger Desk**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/nicsins-paperclip-harbinger-desk/) | Sell joined-print watches over x403; report the suite through Hermes into Notion… | 12 | 5 | 1 | 1 |
| [**InfraForge AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-infraforge-ai/) | Infrastructure and systems integration company | 7 | 14 | 1 | 1 |
| [**MobileForge AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-mobileforge-ai/) | Mobile device ecosystem management, optimization, and development | 10 | 20 | 1 | 1 |
| [**Open Source Maintainer Collective**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/lucassantana-dev-open-source-maintainer/) | A company template for maintainers who balance triage, docs, releases, and contributor… | 5 | 4 | – | 1 |
| [**Solopreneur Studio**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/lucassantana-dev-solopreneur/) | A lean one-founder company template for shipping product, growth, and support work… | 3 | 3 | – | 1 |
| [**VoiceForge AI**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/construct-ai-primary-voiceforge-ai/) | Voice interaction, speech processing, and multimodal AI | 12 | 22 | 1 | 1 |
| [**Figurio**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/cellarwood-figurio/) | Czech direct-to-consumer e-commerce company for full-color 3D-printed figurines… | 9 | 113 | – | – |
| [**Legal & Contracts**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/stubbi-legal-and-contracts/) | 8-agent legal company — a CEO who handles intake, coordination, and escalation, plus 7… | 8 | 20 | 3 | – |
| [**Malta Relocation & Property Advisory**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/jkentjnr-relocation/) | A boutique advisory firm that researches the Malta residential property market and… | 15 | 12 | – | – |
| [**Operação de Conhecimento**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/rclr-labs-operacao-de-conhecimento/) | Organograma para operação de pesquisa, redação e triagem governada por agentes — os… | 4 | 3 | – | – |
| [**Paperclip Forge**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/pierrecorbay-paperclip-forge/) | Paperclip-native company that designs, audits, builds, and upgrades agent companies with… | 7 | – | – | – |
| [**Paperclip Governance**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/cffrank-paperclip-governance/) | AI-powered C-suite governance for Paperclip companies. Provides Chief of Staff, CFO, and… | 14 | 11 | – | – |
| [**Product Compass Consulting V2**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/okokkoko4414-product-compass-consulting-v2/) | Full-service AI product management consultancy with 69 specialized skills (65 PM + 4… | 48 | 69 | 8 | – |
| [**소프트캣**](https://t-ai-labs.github.io/awesome-paperclip-companies/companies/p-chanyeop-softcat/) | 사내 개발 업무를 자동화하는 AI 에이전트 회사. 코드 리뷰, 이슈 분류, 주간 보고를 한국어로 처리한다. | 4 | 1 | – | – |

</details>

<sub><a href="https://t-ai-labs.github.io/awesome-paperclip-companies/?category=business">Filter and sort Business on the site →</a></sub>


## How every company is tested

1. **Found.** A GitHub search finds every `COMPANY.md` of the Agent Companies format. Only packages with a permissive or attribution license and a real license file stay; copies of the catalog, forks and tests do not.
2. **Tested.** Every week, CI imports each package as a dry run into a throwaway Paperclip. Last run: 2026-11-03 on Paperclip 2026.1023.0.
3. **Dropped.** A package that fails after one retry leaves the list until it passes again.

Of the 113 companies, 16 come from the Paperclip catalog and 97 from the community.

> [!IMPORTANT]
> A dry run shows that Paperclip accepts a package, not that its agents do good work. It is not a security audit, and community packages are not reviewed by hand. Agents act with whatever access you give them, so read a package before you import it.

## FAQ

<details>
<summary><b>What is a company here?</b></summary>
<br>
A folder of Markdown files in the open <a href="https://companies.io">Agent Companies</a> format: a <code>COMPANY.md</code>, its agents with their reporting lines, and often skills and teams. Paperclip imports it and runs the agents.
</details>

<details>
<summary><b>What do the columns mean?</b></summary>
<br>
<b>Agents, Skills, Teams</b> are the files in the package. <b>Stars</b> are the GitHub stars of the project a company comes from: for the Paperclip catalog the project it was generated from, for the community the repository holding it. Several companies can share one project. The <a href="https://t-ai-labs.github.io/awesome-paperclip-companies/">site</a> also shows levels and update dates, and sorts by every column.
</details>

<details>
<summary><b>What does running a company cost?</b></summary>
<br>
This list doesn't measure that. Agents use the AI provider you connect, so costs depend on your provider, the models and how much work you give them. Importing itself costs nothing.
</details>

<details>
<summary><b>Why is a company I know missing?</b></summary>
<br>
It may have no license file, a license that restricts use (non-commercial, copyleft, source-available), be a copy of a catalog company, have fewer than two agents, or have failed the import test. <a href="https://github.com/T-AI-Labs/awesome-paperclip-companies/issues/new?template=suggest-company.yml">Suggest it</a> and we'll take a look.
</details>

## Contributing

Know a good company? [Suggest it](https://github.com/T-AI-Labs/awesome-paperclip-companies/issues/new?template=suggest-company.yml). It needs a `COMPANY.md`, at least two agents, a permissive or attribution license with a license file, and it has to pass the import test.

<details>
<summary><b>Run this list locally</b></summary>

The site is plain HTML, CSS and JavaScript in [`site/`](site/). The scripts need a GitHub token in `GITHUB_TOKEN` or a signed-in `gh`, and `npm run check` needs a running Paperclip.

```bash
npm install
npm run discover
npm run check
npm run fetch
npm run assemble
npm run readme
```

`discover` adds new finds to [`data/found.json`](data/found.json), pinned to their commit, where a category can be corrected by hand.

</details>

---

<div align="center">

**Find this useful?** [Star the repo ⭐](https://github.com/T-AI-Labs/awesome-paperclip-companies/stargazers) so others find it too.

<sub>Independent list, not affiliated with Paperclip. Names and descriptions come from the packages, which belong to their authors and stay under their licenses, linked on each company's page. Code in this repository is <a href="LICENSE">MIT</a>. <a href="https://t-ai-labs.github.io/awesome-paperclip-companies/privacy/">Privacy policy</a></sub>

</div>
