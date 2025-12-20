-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Households Table
create table households (
  id uuid primary key default uuid_generate_v4(),
  
  -- Section 1: Head of Household
  head_full_name text not null,
  address text not null,
  gs_division text not null,
  gender text check (gender in ('Male', 'Female')),
  continent text,
  nic_number text not null,
  date_of_birth date,
  age integer, -- Calculated from DOB
  phone_primary text not null,
  phone_secondary text,
  education_level text, -- O/L, A/L, etc or Other
  main_occupation text,
  workplace_address text,
  monthly_income_range text check (monthly_income_range in ('Less than 15,000', '15,000 - 30,000', '30,000 - 45,000', '45,000 - 60,000', 'Above 60,000')),
  
  -- Section 3: Special Categories (Family wide or Head specific context)
  help_needed_description text, -- "If help is needed... specify"
  
  -- Section 4: Socio-Economic
  marital_status text check (marital_status in ('Married', 'Divorced', 'Widow/Widower', 'Single')),
  former_spouse_name text, -- If Divorced/Widowed
  housing_status text check (housing_status in ('Own House', 'Rented House', 'Joined/Shared House', 'Relative''s House')),
  house_structure text check (house_structure in ('Stone/Brick House', 'Tin Sheet/Temporary', 'Hut')),
  
  -- Bank Account for Emergency Relief
  bank_account_name text,
  bank_account_number text,
  bank_name text,
  bank_branch text,
  land_details text, -- "Size of land... if paddy fields specify"
  
  is_pensioner boolean default false,
  is_samurdhi_beneficiary boolean default false,
  
  -- Section 5: Assets & Facilities
  has_bicycle boolean default false,
  has_motorbike boolean default false,
  has_tuk_tuk boolean default false,
  has_car_van boolean default false,
  has_landmaster boolean default false, -- New
  has_tractor_4wd boolean default false, -- Renamed from just tractor to be specific
  has_boat boolean default false, -- New
  
  count_goats integer default 0,
  count_cows integer default 0,
  count_chickens integer default 0,
  
  has_toilet boolean default false,
  has_electricity boolean default false,
  water_source text, -- "Well", "Pipe Borne", "Joint Well", "None"
  
  -- Section 6: Religious & General
  muslim_since_birth boolean default true,
  previous_religion text, -- If reverted
  perform_qurban_through_mosque boolean default false, -- specific q question
  suggestions_needs text,
  
  -- Section 7: Declaration
  declaration_confirmed boolean default false,
  submission_date date default CURRENT_DATE,
  
  admin_remarks text, -- Kept for internal use
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Family Members Table
create table family_members (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid references households(id) on delete cascade not null,
  
  -- Section 2 Details
  full_name text not null,
  relationship text not null, -- Spouse first, then Children
  gender text check (gender in ('Male', 'Female')),
  date_of_birth date,
  age integer,
  nic_number text,
  education_level text,
  occupation_or_school text,
  health_issues text[],
  workplace_or_school_address text,
  mahalla_prayer_location text, -- "Mahalla for 5 time Prayer"
  
  -- Section 3 Specifics
  special_needs_categories text[], -- Array: Mental, Physical, Hearing, Visual, Speech, Chronic, Other
  
  is_university_student boolean default false,
  university_institute_name text,
  university_course text,
  university_year text,
  
  is_foreign_employee boolean default false,
  foreign_country text,
  foreign_contact_number text,
  
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS
alter table households enable row level security;
alter table family_members enable row level security;

create policy "Allow all access to households" on households for all using (true) with check (true);
create policy "Allow all access to family_members" on family_members for all using (true) with check (true);

-- 3. Emergency Response Module

create table disaster_events (
  id uuid primary key default uuid_generate_v4(),
  name text not null, -- e.g. "Flood Dec 2025"
  event_date date default CURRENT_DATE,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table disaster_impacts (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid references disaster_events(id) on delete cascade not null,
  household_id uuid references households(id) on delete cascade not null,
  
  is_affected boolean default false,
  needs_food_water boolean default false,
  needs_medical boolean default false,
  needs_shelter boolean default false,
  
  -- Detailed Damage Tracking
  damage_agriculture boolean default false,
  damage_agriculture_details text,
  damage_livestock boolean default false,
  damage_livestock_details text,
  damage_buildings boolean default false,
  damage_buildings_details text,
  damage_household_items boolean default false,
  damage_household_items_details text,
  damage_vehicles boolean default false,
  damage_vehicles_details text,
  damage_documents boolean default false,
  damage_documents_details text,
  damage_other boolean default false,
  damage_other_details text,
  
  damage_description text,
  
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(event_id, household_id) -- One record per family per event
);

-- RLS for Emergency Tables
alter table disaster_events enable row level security;
alter table disaster_impacts enable row level security;

create policy "Allow all access to disaster_events" on disaster_events for all using (true) with check (true);
create policy "Allow all access to disaster_impacts" on disaster_impacts for all using (true) with check (true);
