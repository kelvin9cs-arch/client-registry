-- Create a table for user profiles to manage roles
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  role text check (role in ('admin', 'vendedor', 'sistemas')) default 'vendedor',
  created_at timestamptz default now()
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

-- Create policies for profiles
create policy "Public profiles are viewable by everyone"
  on profiles for select
  using ( true );

create policy "Users can insert their own profile"
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile"
  on profiles for update
  using ( auth.uid() = id );

-- Create clients table
create table public.clients (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  nombre text not null,
  apellido text not null,
  dni text not null,
  direccion text,
  nro_solicitud text,
  vendedor_id uuid references auth.users default auth.uid(),
  observacion text,
  foto_url text,
  estado text default 'pendiente',
  -- Add validation to ensure mandatory fields
  constraint nombre_length check (char_length(nombre) > 0),
  constraint apellido_length check (char_length(apellido) > 0)
);

-- Enable RLS for clients
alter table public.clients enable row level security;

-- Policies for Clients
-- 1. Vendedores can see only their own clients
create policy "Vendedores view own clients"
  on clients for select
  using ( auth.uid() = vendedor_id );

-- 2. Admins can see all clients
create policy "Admins view all clients"
  on clients for select
  using ( 
    exists (
      select 1 from profiles
      where profiles.id = auth.uid() and profiles.role in ('admin', 'sistemas')
    )
  );

-- 3. Vendedores can insert clients
create policy "Vendedores insert clients"
  on clients for insert
  with check ( auth.uid() = vendedor_id );

-- 4. Admins can update clients
create policy "Admins update clients"
  on clients for update
  using (
    exists (
      select 1 from profiles
      where profiles.id = auth.uid() and profiles.role in ('admin', 'sistemas')
    )
  );
