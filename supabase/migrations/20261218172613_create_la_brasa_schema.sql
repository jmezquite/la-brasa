-- La Brasa: esquema inicial para un negocio con miembros autenticados.
create extension if not exists unaccent with schema extensions;
create or replace function public.normalize_product_name(value text)
returns text language sql immutable strict parallel safe set search_path = ''
as $$ select lower(extensions.unaccent('extensions.unaccent', btrim(value))); $$;
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  currency text not null default 'MXN' check (currency = 'MXN'),
  created_at timestamptz not null default now(),
  next_sale_number bigint not null default 1 check (next_sale_number > 0)
);
create table public.business_members (
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'cashier')),
  created_at timestamptz not null default now(),
  primary key (business_id, user_id)
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  normalized_name text generated always as (public.normalize_product_name(name)) stored,
  price numeric(12,2) not null check (price > 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, normalized_name)
);
create table public.sales (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  sale_number bigint not null,
  sold_at timestamptz not null,
  customer text not null default 'Venta de mostrador' check (char_length(customer) <= 80),
  payment_method text not null check (payment_method in ('Efectivo', 'Tarjeta', 'Transferencia')),
  status text not null default 'completada' check (status = 'completada'),
  total numeric(12,2) not null check (total >= 0),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (business_id, sale_number)
);
create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete restrict,
  business_id uuid not null references public.businesses(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete restrict,
  product_name text not null,
  quantity integer not null check (quantity between 1 and 9999),
  unit_price numeric(12,2) not null check (unit_price > 0),
  subtotal numeric(12,2) generated always as (quantity * unit_price) stored
);
create index products_business_active_idx on public.products (business_id, active);
create index sales_business_date_idx on public.sales (business_id, sold_at desc);
create index sale_items_sale_idx on public.sale_items (sale_id);
create index sale_items_business_product_idx on public.sale_items (business_id, product_id);

create or replace function public.is_business_member(target_business uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.business_members where business_id = target_business and user_id = (select auth.uid())); $$;
create or replace function public.is_business_admin(target_business uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.business_members where business_id = target_business and user_id = (select auth.uid()) and role = 'admin'); $$;
revoke all on function public.is_business_member(uuid) from public;
revoke all on function public.is_business_admin(uuid) from public;
grant execute on function public.is_business_member(uuid) to authenticated;
grant execute on function public.is_business_admin(uuid) to authenticated;

alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.products enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
create policy "members read business" on public.businesses for select to authenticated using (public.is_business_member(id));
create policy "members read memberships" on public.business_members for select to authenticated using (public.is_business_member(business_id));
create policy "members read products" on public.products for select to authenticated using (public.is_business_member(business_id));
create policy "admins insert products" on public.products for insert to authenticated with check (public.is_business_admin(business_id));
create policy "admins update products" on public.products for update to authenticated using (public.is_business_admin(business_id)) with check (public.is_business_admin(business_id));
create policy "members read sales" on public.sales for select to authenticated using (public.is_business_member(business_id));
create policy "members read sale items" on public.sale_items for select to authenticated using (public.is_business_member(business_id));



-- Registro atómico: cabecera, partidas, folio y total se confirman juntos.
create or replace function public.register_sale(
  p_business_id uuid, p_sold_at timestamptz, p_customer text, p_payment_method text, p_items jsonb
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  new_sale_id uuid;
  next_number bigint;
  calculated_total numeric(12,2) := 0;
  item jsonb;
  selected_product public.products%rowtype;
begin
  if not public.is_business_member(p_business_id) then raise exception 'No tienes acceso a este negocio.'; end if;
  if p_sold_at is null or p_payment_method not in ('Efectivo', 'Tarjeta', 'Transferencia') then raise exception 'Fecha o método de pago inválido.'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'Agrega al menos un producto.'; end if;
  for item in select * from jsonb_array_elements(p_items) loop
    select * into selected_product from public.products where id = (item->>'productId')::uuid and business_id = p_business_id and active = true;
    if not found then raise exception 'Producto inexistente o inactivo.'; end if;
    if (item->>'quantity')::int < 1 or (item->>'quantity')::int > 9999 or (item->>'unitPrice')::numeric <= 0 or (item->>'unitPrice')::numeric > 999999 then raise exception 'Cantidad o precio inválido.'; end if;
    calculated_total := calculated_total + round((item->>'quantity')::int * (item->>'unitPrice')::numeric, 2);
  end loop;
  update public.businesses set next_sale_number = next_sale_number + 1 where id = p_business_id returning next_sale_number - 1 into next_number;
  insert into public.sales (business_id, sale_number, sold_at, customer, payment_method, total, created_by)
  values (p_business_id, next_number, p_sold_at, coalesce(nullif(btrim(p_customer), ''), 'Venta de mostrador'), p_payment_method, calculated_total, (select auth.uid())) returning id into new_sale_id;
  for item in select * from jsonb_array_elements(p_items) loop
    select * into selected_product from public.products where id = (item->>'productId')::uuid and business_id = p_business_id;
    insert into public.sale_items (sale_id, business_id, product_id, product_name, quantity, unit_price)
    values (new_sale_id, p_business_id, selected_product.id, selected_product.name, (item->>'quantity')::int, (item->>'unitPrice')::numeric);
  end loop;
  return new_sale_id;
end;
$$;
revoke all on function public.register_sale(uuid, timestamptz, text, text, jsonb) from public;
grant execute on function public.register_sale(uuid, timestamptz, text, text, jsonb) to authenticated;

-- Inicialización: crea el negocio y vincula al usuario autenticado como administrador.
create or replace function public.bootstrap_business(p_name text default 'La Brasa')
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_business_id uuid;
begin
  if (select auth.uid()) is null then raise exception 'Debes iniciar sesión.'; end if;
  if exists (select 1 from public.business_members where user_id = (select auth.uid())) then raise exception 'El usuario ya pertenece a un negocio.'; end if;
  insert into public.businesses (name) values (coalesce(nullif(btrim(p_name), ''), 'La Brasa')) returning id into new_business_id;
  insert into public.business_members (business_id, user_id, role) values (new_business_id, (select auth.uid()), 'admin');
  return new_business_id;
end;
$$;
revoke all on function public.bootstrap_business(text) from public;
grant execute on function public.bootstrap_business(text) to authenticated;

-- El negocio de una partida debe coincidir con su venta y su producto.
create or replace function public.validate_sale_item_business()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if not exists (select 1 from public.sales where id = new.sale_id and business_id = new.business_id)
    or not exists (select 1 from public.products where id = new.product_id and business_id = new.business_id) then
    raise exception 'La venta y el producto deben pertenecer al mismo negocio.';
  end if;
  return new;
end;
$$;
create trigger sale_items_same_business before insert or update on public.sale_items
for each row execute function public.validate_sale_item_business();

create or replace function public.prevent_sale_business_change()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.business_id <> old.business_id then raise exception 'No se puede cambiar el negocio del registro.'; end if;
  return new;
end;
$$;
create trigger products_keep_business before update on public.products for each row execute function public.prevent_sale_business_change();
create trigger sales_keep_business before update on public.sales for each row execute function public.prevent_sale_business_change();
create trigger sale_items_keep_business before update on public.sale_items for each row execute function public.prevent_sale_business_change();
