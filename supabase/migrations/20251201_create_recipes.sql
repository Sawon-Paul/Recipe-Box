-- For new projects only. Run this first, because the other files refer to this table.
-- The original project already has this table and bucket: don't run it there.
create table public.recipes (
    id uuid not null default gen_random_uuid() primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    title text not null,
    cooking_time text not null default '',
    servings text not null default '',
    category text not null default 'Dinner',
    ingredients jsonb not null default '[]',
    instructions text not null default '',
    image_url text,
    is_favorite boolean not null default false,
    created_at timestamp with time zone not null default now()
);
alter table public.recipes enable row level security;
create policy "Users manage their own recipes" on public.recipes for all
    using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public) values ('recipe', 'recipe', true);
create policy "Signed-in users can add recipe photos" on storage.objects for insert to authenticated
    with check (bucket_id = 'recipe');
