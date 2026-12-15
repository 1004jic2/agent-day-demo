CREATE TABLE batch_quality (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  batch_no text GENERATED ALWAYS AS ('B-' || lpad(id::text, 4, '0')) STORED,
  production_volume integer NOT NULL,
  production_cost double precision NOT NULL,
  supplier_quality double precision NOT NULL,
  delivery_delay integer NOT NULL,
  defect_rate double precision NOT NULL,
  quality_score double precision NOT NULL,
  maintenance_hours integer NOT NULL,
  downtime_percentage double precision NOT NULL,
  inventory_turnover double precision NOT NULL,
  stockout_rate double precision NOT NULL,
  worker_productivity double precision NOT NULL,
  safety_incidents integer NOT NULL,
  energy_consumption double precision NOT NULL,
  energy_efficiency double precision NOT NULL,
  additive_process_time double precision NOT NULL,
  additive_material_cost double precision NOT NULL,
  defect_status integer NOT NULL
);

CREATE TABLE capa (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  batch_id integer NOT NULL REFERENCES batch_quality (id),
  cause text NOT NULL,
  action text NOT NULL,
  owner text NOT NULL,
  due_date date NOT NULL,
  status text NOT NULL DEFAULT '등록' CHECK (status IN ('등록', '진행', '완료')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX capa_batch_idx ON capa (batch_id);
