# Recipe Box

Save recipes, plan the week's meals and turn the plan into a shopping list.

Live app: https://recipe-box-ruddy.vercel.app (sign in with Google)

## Try it without any keys

```
npm install
npm run demo
```

Open http://localhost:3000 and press "Log in with Google". This uses sample data and a small stand-in for Supabase in `demo`. Nothing leaves your computer, and changes disappear when you stop it. AI Chef gives sample answers.

## Features

- **Recipes:** search by name or ingredient, filter, sort, favourite, print and copy. Paste a whole ingredient list at once.
- **Servings:** change the number of people and the amounts follow.
- **Cook mode:** one large step at a time, with a timer for steps that mention a time. The screen stays on where the browser allows it.
- **Planner:** drag recipes into the week, or tap + on a phone. Copy last week, or undo a removal.
- **Shopping list:** filled from the plan, grouped by aisle, with matching amounts added up.
- **AI Chef:** ask a cooking question, and save a suggested recipe to your box.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Supabase (database, sign-in and storage), dnd-kit, OpenRouter

## Run it with your own Supabase project

Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
OPENROUTER_API_KEY=
```

`OPENROUTER_API_KEY` is only for AI Chef. It stays on the server, so never give it a `NEXT_PUBLIC_` name. `OPENROUTER_MODEL` can pick a different model.

For a new, empty Supabase project, run the files in `supabase/migrations` in the order of their names. If your project already has recipes, put this version online and then run only `20261229000001_photo_limits.sql`.

Turn on Google sign-in in Supabase, then:

```
npm run dev
```

## Tests

- `npm test` checks the recipe maths.
- `npm run test:e2e` builds the app and tests it on desktop and phone sizes. It needs Google Chrome.
