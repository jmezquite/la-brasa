-- Permite a los miembros registrar ventas mediante la función transaccional.
-- No se conceden políticas UPDATE o DELETE sobre el historial.
create policy "members insert sales" on public.sales for insert to authenticated
  with check (public.is_business_member(business_id) and created_by = (select auth.uid()));

create policy "members insert sale items" on public.sale_items for insert to authenticated
  with check (public.is_business_member(business_id));

-- El contador solo puede avanzar; no se permite cambiar nombre, moneda ni folio actual.
create or replace function public.advance_sale_number()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.next_sale_number <> old.next_sale_number + 1 then
    raise exception 'El folio interno solo puede avanzar de uno en uno.';
  end if;
  if new.name <> old.name or new.currency <> old.currency or new.created_at <> old.created_at then
    raise exception 'Solo se permite avanzar el folio interno.';
  end if;
  return new;
end;
$$;
create trigger businesses_advance_sale_number before update on public.businesses
for each row execute function public.advance_sale_number();

create policy "members advance sale number" on public.businesses for update to authenticated
  using (public.is_business_member(id)) with check (public.is_business_member(id));
