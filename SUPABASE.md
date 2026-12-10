# Глобальный рейтинг (Supabase)

Клиент использует публичный publishable key из `js/config.js`. Запись
разрешена только в свой профиль через RLS; читать рейтинг может любой.

## 1. Включить анонимный вход

Supabase Dashboard → **Authentication → Sign In / Providers → Anonymous
sign-ins → Enable**.

## 2. Создать таблицу

SQL Editor → New query:

```sql
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 3 and 24),
  avatar text,
  bio text not null default '',
  country text not null default '',
  opening text not null default '',
  achievements jsonb not null default '[]'::jsonb,
  elo int not null default 1200,
  wins int not null default 0,
  losses int not null default 0,
  draws int not null default 0,
  games int not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists visible boolean not null default true;
alter table public.profiles
  add column if not exists bio text not null default '',
  add column if not exists country text not null default '',
  add column if not exists opening text not null default '';
alter table public.profiles
  add column if not exists achievements jsonb not null default '[]'::jsonb;

alter table public.profiles enable row level security;

drop policy if exists "profiles_read" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_delete_own" on public.profiles;

create policy "profiles_read"
  on public.profiles for select
  using (visible = true or auth.uid() = user_id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = user_id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "profiles_delete_own"
  on public.profiles for delete
  using (auth.uid() = user_id);
```

## 3. Таблица друзей

Список друзей хранится в Supabase и синхронизируется между устройствами.
SQL Editor → New query:

```sql
create table if not exists public.friends (
  user_id uuid not null references auth.users(id) on delete cascade,
  friend_id uuid not null references auth.users(id) on delete cascade,
  name text not null default '',
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id)
);

alter table public.friends enable row level security;

drop policy if exists "friends_read_own" on public.friends;
drop policy if exists "friends_insert_own" on public.friends;
drop policy if exists "friends_delete_own" on public.friends;

create policy "friends_read_own"
  on public.friends for select
  using (auth.uid() = user_id);

create policy "friends_insert_own"
  on public.friends for insert
  with check (auth.uid() = user_id);

create policy "friends_delete_own"
  on public.friends for delete
  using (auth.uid() = user_id);
```

Друзья добавляются из поиска игроков или из карточки профиля кнопкой
«В друзья». Список открывается кнопкой «Друзья» в шапке; у друга видны
аватар, имя, онлайн-статус, Elo и кнопка «Вызвать». Если профиль друга
скрыт, показывается сохранённое имя.

## 4. Как работает

- В профиле аккаунта включается «Показывать в глобальном рейтинге».
- Клиент анонимно входит в Supabase; сессия хранится внутри зашифрованной
  статистики локального аккаунта.
- Публикуются имя, аватар, Elo, W/L/D, число игр, а также био, страна,
  любимый дебют — если игрок их заполнил и не скрыл в настройках профиля.
- Открытые достижения публикуются как массив id в `achievements` и видны
  в публичной карточке игрока.
- Присутствие и вызовы идут через публичный Realtime-канал `chessrz-online`.
  В нём участвуют только аккаунты с включённым публичным профилем; гость
  или скрытый профиль в поиске онлайн не появляется.
- Opt-out обновляет `visible = false`; строка остаётся у владельца, но
  пропадает из `/leaderboard`.
- Удаление аккаунта убирает строку профиля (политика `profiles_delete_own`).
  Если политика ещё не применена, клиент скрывает строку и очищает
  публичные поля — карточка исчезает из рейтинга и поиска.
- Пароль, история партий и закрытая статистика в Supabase не передаются.

## Ограничения

- Аккаунты по-прежнему локальные для браузера. На другом устройстве это
  будет новый профиль.
- Elo считается клиентом по результатам; это не античит. Для проверяемых
  партий нужен серверный игровой backend.
- Публикация данных в глобальный рейтинг — по согласию пользователя.
