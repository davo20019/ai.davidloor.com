# ai.davidloor.com

A free, hands-on mini-course on how AI and large language models actually work, written in plain language with live interactive demos.

Built with **Astro 6** + **React** + **MDX** + **Tailwind v4**. Deployed to **Cloudflare Workers** with the Workers AI binding for the live LLM and embeddings demos.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:4321`. The dev server is wired to real Cloudflare Workers AI (remote), that's required for `/api/chat` and `/api/embed` to actually respond. It will consume your free Workers AI quota.

## Deploy

```bash
npm run build
npx wrangler deploy
```

The worker is named `ai-davidloor`. After the first deploy, bind the custom domain in the Cloudflare dashboard:

1. **Workers & Pages → `ai-davidloor` → Settings → Domains & Routes → Add → Custom Domain.**
2. Enter `ai.davidloor.com`. Cloudflare creates the CNAME automatically because the `davidloor.com` zone already lives in your account.
3. SSL provisions in ~30 seconds.

## Project map

```
src/
├── content/lessons/             10 MDX lessons (frontmatter: title, summary, module, order, minutes)
├── components/interactive/      React islands: Tokenizer, Playground, TemperatureDemo, EmbeddingMap, Quiz
├── layouts/                     BaseLayout, LessonLayout
├── lib/progress.ts              localStorage progress helpers
├── pages/
│   ├── index.astro              course outline
│   ├── about.astro
│   ├── lessons/[...slug].astro  prerendered lesson pages
│   └── api/{chat,embed}.ts      Workers AI proxy endpoints
└── styles/global.css            Tailwind v4 theme tokens
```

## Adding a lesson

Drop a new `src/content/lessons/NN-slug.mdx` with frontmatter:

```mdx
---
title: My new lesson
summary: One-line summary.
module: 2
order: 5
minutes: 4
---

import Quiz from "../../components/interactive/Quiz.tsx";

Lesson body here.

<Quiz client:visible slug="NN-slug" questions={[ ... ]} />
```

The course outline and prev/next nav update automatically.
