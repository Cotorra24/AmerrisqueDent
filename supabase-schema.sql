-- ============================================================
-- AMERRISQUE DENTAL - Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text not null,
  role text not null check (role in ('admin', 'receptionist', 'dentist', 'patient')),
  phone text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Admin full access to profiles" on public.profiles
  for all using (
    exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'
    )
  );

create policy "Staff can view all profiles" on public.profiles
  for select using (
    exists (
      select 1 from public.profiles where id = auth.uid() and role in ('admin', 'receptionist', 'dentist')
    )
  );

-- ============================================================
-- DENTISTS
-- ============================================================
create table public.dentists (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles(id) on delete cascade unique,
  specialty text,
  license_number text,
  bio text,
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table public.dentists enable row level security;

create policy "Anyone authenticated can view active dentists" on public.dentists
  for select using (auth.role() = 'authenticated');

create policy "Admin manage dentists" on public.dentists
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ============================================================
-- PATIENTS
-- ============================================================
create table public.patients (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references public.profiles(id) on delete set null,
  cedula text unique,
  date_of_birth date,
  gender text check (gender in ('M', 'F', 'Otro')),
  address text,
  emergency_contact text,
  emergency_phone text,
  blood_type text,
  allergies text,
  medical_notes text,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.patients enable row level security;

create policy "Staff can view all patients" on public.patients
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'receptionist', 'dentist'))
  );

create policy "Patient can view own record" on public.patients
  for select using (profile_id = auth.uid());

create policy "Staff can manage patients" on public.patients
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'receptionist'))
  );

-- ============================================================
-- TREATMENTS CATALOG
-- ============================================================
create table public.treatments_catalog (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  price decimal(10,2) not null default 0,
  duration_minutes integer default 60,
  category text,
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table public.treatments_catalog enable row level security;

create policy "Authenticated users can view treatments" on public.treatments_catalog
  for select using (auth.role() = 'authenticated');

create policy "Admin can manage treatments" on public.treatments_catalog
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ============================================================
-- APPOINTMENTS
-- ============================================================
create table public.appointments (
  id uuid default uuid_generate_v4() primary key,
  patient_id uuid references public.patients(id) on delete cascade,
  dentist_id uuid references public.dentists(id) on delete cascade,
  treatment_catalog_id uuid references public.treatments_catalog(id),
  scheduled_at timestamptz not null,
  duration_minutes integer default 60,
  status text default 'scheduled' check (status in ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show')),
  reason text,
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.appointments enable row level security;

create policy "Staff can view all appointments" on public.appointments
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'receptionist', 'dentist'))
  );

create policy "Dentist can view own appointments" on public.appointments
  for select using (
    exists (select 1 from public.dentists where profile_id = auth.uid() and id = dentist_id)
  );

create policy "Patient can view own appointments" on public.appointments
  for select using (
    exists (select 1 from public.patients where profile_id = auth.uid() and id = patient_id)
  );

create policy "Staff can manage appointments" on public.appointments
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'receptionist'))
  );

create policy "Dentist can update own appointments" on public.appointments
  for update using (
    exists (select 1 from public.dentists where profile_id = auth.uid() and id = dentist_id)
  );

create policy "Patient can create appointment" on public.appointments
  for insert with check (
    exists (select 1 from public.patients where profile_id = auth.uid() and id = patient_id)
  );

-- ============================================================
-- CLINICAL RECORDS (Historial Clínico)
-- ============================================================
create table public.clinical_records (
  id uuid default uuid_generate_v4() primary key,
  patient_id uuid references public.patients(id) on delete cascade,
  dentist_id uuid references public.dentists(id),
  appointment_id uuid references public.appointments(id),
  diagnosis text,
  treatment_given text,
  treatment_catalog_id uuid references public.treatments_catalog(id),
  notes text,
  next_visit_notes text,
  cost decimal(10,2) default 0,
  record_date date default current_date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.clinical_records enable row level security;

create policy "Dentist can manage own clinical records" on public.clinical_records
  for all using (
    exists (select 1 from public.dentists where profile_id = auth.uid() and id = dentist_id)
  );

create policy "Admin can view all clinical records" on public.clinical_records
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Patient can view own clinical records" on public.clinical_records
  for select using (
    exists (select 1 from public.patients where profile_id = auth.uid() and id = patient_id)
  );

create policy "Receptionist can view clinical records" on public.clinical_records
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'receptionist')
  );

-- ============================================================
-- PAYMENTS
-- ============================================================
create table public.payments (
  id uuid default uuid_generate_v4() primary key,
  patient_id uuid references public.patients(id) on delete cascade,
  appointment_id uuid references public.appointments(id),
  clinical_record_id uuid references public.clinical_records(id),
  amount decimal(10,2) not null,
  payment_method text check (payment_method in ('cash', 'card', 'transfer', 'other')),
  status text default 'paid' check (status in ('paid', 'pending', 'overdue', 'cancelled')),
  due_date date,
  paid_at timestamptz,
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

alter table public.payments enable row level security;

create policy "Staff can manage payments" on public.payments
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'receptionist'))
  );

create policy "Patient can view own payments" on public.payments
  for select using (
    exists (select 1 from public.patients where profile_id = auth.uid() and id = patient_id)
  );

create policy "Dentist can view payments for own patients" on public.payments
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'dentist')
  );

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger patients_updated_at before update on public.patients
  for each row execute function update_updated_at();

create trigger appointments_updated_at before update on public.appointments
  for each row execute function update_updated_at();

create trigger clinical_records_updated_at before update on public.clinical_records
  for each row execute function update_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email), coalesce(new.raw_user_meta_data->>'role', 'patient'));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- SEED DATA (optional demo data)
-- ============================================================

-- Insert demo treatments catalog
insert into public.treatments_catalog (name, description, price, duration_minutes, category) values
('Consulta General', 'Evaluación y diagnóstico dental general', 500, 30, 'General'),
('Limpieza Dental', 'Profilaxis y limpieza profesional', 800, 60, 'Preventivo'),
('Extracción Simple', 'Extracción de pieza dental', 1200, 45, 'Cirugía'),
('Extracción de Muela del Juicio', 'Extracción de tercer molar', 3500, 90, 'Cirugía'),
('Obturación (Empaste)', 'Restauración con composite', 900, 60, 'Restaurativo'),
('Endodoncia', 'Tratamiento de conducto', 4500, 120, 'Endodoncia'),
('Corona Dental', 'Corona de porcelana o zirconio', 8000, 90, 'Prostodoncia'),
('Ortodoncia - Consulta', 'Evaluación ortodóntica inicial', 600, 45, 'Ortodoncia'),
('Ortodoncia - Mensualidad', 'Ajuste mensual de brackets', 1200, 30, 'Ortodoncia'),
('Blanqueamiento Dental', 'Blanqueamiento profesional en consultorio', 3000, 90, 'Estética'),
('Carilla de Porcelana', 'Carilla estética de porcelana', 7000, 120, 'Estética'),
('Implante Dental', 'Implante de titanio con corona', 25000, 120, 'Implantología');
