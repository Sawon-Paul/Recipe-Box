-- Photos: at most 5 MB, only JPG, PNG or WebP, and only in a folder named after your own account.
-- Needed on every project, old or new. Put the new version of the site online first: the old version saves photos outside a folder.
-- It doesn't change or delete any photos that are already there. Safe to run twice.
begin;
update storage.buckets set file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'] where id = 'recipe';
-- Restrictive: this limits whatever older upload rules the project has, without replacing them.
drop policy if exists "Recipe photos: add only to your own folder" on storage.objects;
drop policy if exists "Recipe photos: change only your own folder" on storage.objects;
create policy "Recipe photos: add only to your own folder" on storage.objects as restrictive for insert to public
    with check (bucket_id <> 'recipe' or split_part(name, '/', 1) = (select auth.uid())::text);
create policy "Recipe photos: change only your own folder" on storage.objects as restrictive for update to public
    using (bucket_id <> 'recipe' or split_part(name, '/', 1) = (select auth.uid())::text);
commit;
