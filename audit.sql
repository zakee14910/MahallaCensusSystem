
-- 3. Audit Logs Table
create table audit_logs (
  id uuid primary key default uuid_generate_v4(),
  table_name text not null,
  record_id uuid not null,
  operation text not null, -- INSERT, UPDATE, DELETE
  old_data jsonb,
  new_data jsonb,
  changed_by text default 'system', -- In a real auth system, this would be user_id
  changed_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for Audit
alter table audit_logs enable row level security;
create policy "Allow read access to audit_logs" on audit_logs for select using (true);
create policy "Allow insert access to audit_logs" on audit_logs for insert with check (true);

-- 4. Audit Trigger Function
create or replace function log_changes()
returns trigger as $$
begin
  if (TG_OP = 'INSERT') then
    insert into audit_logs (table_name, record_id, operation, new_data)
    values (TG_TABLE_NAME, NEW.id, 'INSERT', row_to_json(NEW)::jsonb);
    return NEW;
  elsif (TG_OP = 'UPDATE') then
    insert into audit_logs (table_name, record_id, operation, old_data, new_data)
    values (TG_TABLE_NAME, NEW.id, 'UPDATE', row_to_json(OLD)::jsonb, row_to_json(NEW)::jsonb);
    return NEW;
  elsif (TG_OP = 'DELETE') then
    insert into audit_logs (table_name, record_id, operation, old_data)
    values (TG_TABLE_NAME, OLD.id, 'DELETE', row_to_json(OLD)::jsonb);
    return OLD;
  end if;
  return null;
end;
$$ language plpgsql security definer;

-- 5. Apply Triggers
drop trigger if exists audit_households on households;
create trigger audit_households
after insert or update or delete on households
for each row execute function log_changes();

drop trigger if exists audit_family_members on family_members;
create trigger audit_family_members
after insert or update or delete on family_members
for each row execute function log_changes();
