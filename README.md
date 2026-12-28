# Recipe Box

Save recipes, plan the week's meals and turn the plan into a shopping list.

Live app: https://recipe-box-ruddy.vercel.app (sign in with Google)

## Features

- Add, edit, delete and favourite recipes, with photos
- Plan meals on a calendar by dragging recipes into place
- Build a shopping list from the meal plan, or add items by hand
- Ask the AI Chef for a recipe idea
- Row-level security, so each user reads and changes only their own meal plans and shopping list

## Built with

Next.js, React, TypeScript, Tailwind CSS, Supabase (database, sign-in and storage), dnd-kit, OpenRouter

## Run it

Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_URL=
SUPABASE_ANON_KEY=
NEXT_PUBLIC_OPENROUTER_API_KEY=
```

The two Supabase pairs take the same values. The OpenRouter key is only for the AI Chef. It is sent to the browser, so use a key with a low spending limit.

```
npm install
npm run dev
```

Then open http://localhost:3000.

The SQL for meal plans and shopping lists is in `supabase/migrations`. The `recipes` table is not included there and has to exist first.

## Where things are

| Folder | What it holds |
|---|---|
| `src/app/dashboard` | Recipes, meal planner, shopping list and AI Chef screens |
| `src/services` | Database and AI calls |
| `supabase/migrations` | Database tables and access rules |
