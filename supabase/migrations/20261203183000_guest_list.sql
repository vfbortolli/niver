-- Execute uma vez no SQL Editor de um banco que já tenha schema.sql.
create table public.guests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  guest_group text not null check (guest_group in ('Aniversário', 'Família Aniversário')),
  rsvp_id uuid unique references public.rsvps(id) on delete set null
);

alter table public.guests enable row level security;
revoke all on public.guests from anon, authenticated;
grant select, insert, update, delete on public.guests to authenticated;

create policy "Admins can manage guests"
  on public.guests for all to authenticated
  using (exists (select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

insert into public.guests (name, guest_group)
select name, 'Aniversário' from unnest(array[
  'Amanda', 'Leo', 'Mosca', 'Ana', 'Banha', 'Lizi', 'Baxo', 'Natalia',
  'Bia', 'Nut', 'Bide', 'Leticia', 'Boi', 'Raquel', 'Brunao', 'Livia',
  'Buda', 'Maira', 'Carol Della Rovere', 'Joao Pedro', 'Cidao',
  'Diego - Bimba', 'Douglas Pichinin', 'Ju Pxn', 'Du Primo', 'Ju',
  'Eduardo Gouvea', 'Ju', 'Fabio', 'Pri', 'Gabi', 'Gabriel', 'Mayara',
  'Girolli', 'Roberta', 'Guilherme Rached', 'Guizao', 'Laila', 'Joao Slater',
  'Kbca', 'Naiara', 'Kunha', 'Karina', 'Lucao', 'Magda', 'Lucio Linguiça',
  'Lidi', 'Flavinha', 'Danilo', 'Melck', 'Marilia', 'Mary', 'Mayara Laurindo',
  'Laura', 'Paula Nigro', 'Lilian', 'Raphael Moretti', 'Tatiana Sicchiroli',
  'Testa', 'Zu'
]) as name;

insert into public.guests (name, guest_group)
select name, 'Família Aniversário' from unnest(array[
  'Ana Carolina', 'Tia Lu', 'Carlos Augusto', 'Roseli', 'Carlos Rovere',
  'Rosangela', 'Carolina B', 'Guilan', 'Joao Carlos', 'Liliana', 'Joao Vitor',
  'Nicole', 'Jofre', 'Marta', 'Juliao', 'Gi', 'Lia Carolina', 'Rafael',
  'Katia', 'Claudino', 'Marcelo Nigro', 'Cristina', 'Olga', 'Jorge',
  'Claudio', 'Clarice'
]) as name;
