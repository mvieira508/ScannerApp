create table if not exists scan_runs (
  id bigserial primary key,
  started_at timestamptz not null,
  completed_at timestamptz not null,
  duration_ms integer,
  total_totes integer not null,
  large_totes integer not null,
  small_totes integer not null,
  scanned_count integer not null,
  unique_barcode_count integer not null,
  error_count integer not null default 0,
  accuracy numeric(5,2),
  user_agent text,
  raw_payload jsonb,
  created_at timestamptz not null default now()
);

create table if not exists scan_totes (
  id bigserial primary key,
  run_id bigint not null references scan_runs(id) on delete cascade,
  tote_position_id text not null,
  tier integer not null,
  slot integer not null,
  size text,
  barcode text,
  scanned boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists scan_runs_completed_at_idx on scan_runs (completed_at desc);
create index if not exists scan_totes_run_id_idx on scan_totes (run_id);
