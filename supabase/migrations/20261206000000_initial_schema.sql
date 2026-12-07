-- Exported from the linked staff-ledger database. RLS is enabled; the source has no public policies.

CREATE OR REPLACE FUNCTION public.record_employee_history()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SET search_path TO ''
  AS $function$
BEGIN
    IF OLD.position IS DISTINCT FROM NEW.position
       OR OLD.salary IS DISTINCT FROM NEW.salary THEN

        INSERT INTO public.employee_history (
            employee_id,
            old_position,
            new_position,
            old_salary,
            new_salary,
            changed_by
        )
        VALUES (
            OLD.id,
            OLD.position,
            NEW.position,
            OLD.salary,
            NEW.salary,
            NEW.updated_by
        );

    END IF;

    RETURN NEW;
END;
$function$;

GRANT EXECUTE ON FUNCTION "public"."record_employee_history"() TO PUBLIC, "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."record_employee_history"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."record_employee_history"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."record_employee_history"() TO "postgres";

CREATE OR REPLACE FUNCTION public.update_timestamp()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  AS $function$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$function$;

GRANT EXECUTE ON FUNCTION "public"."update_timestamp"() TO PUBLIC, "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."update_timestamp"() TO "service_role";

REVOKE ALL ON FUNCTION "public"."update_timestamp"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."update_timestamp"() TO "postgres";

CREATE TABLE "public"."departments" (
  "id"          uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "name"        text                     NOT NULL,
  "description" text,
  "created_at"  timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "departments_name_key" UNIQUE (name),
  CONSTRAINT "departments_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."departments"
  ENABLE ROW LEVEL SECURITY;

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."departments" TO "service_role";

REVOKE ALL ON TABLE "public"."departments" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."departments" TO "postgres";

REVOKE ALL ON TABLE "public"."departments" FROM "anon", "authenticated";

CREATE TABLE "public"."profiles" (
  "id"         uuid                     NOT NULL,
  "full_name"  text                     NOT NULL,
  "role"       text                     NOT NULL DEFAULT 'hr_staff'::text,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "profiles_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT "profiles_pkey" PRIMARY KEY (id),
  CONSTRAINT "profiles_role_check" CHECK ((role = ANY (ARRAY['admin'::text, 'hr_staff'::text])))
);

ALTER TABLE "public"."profiles"
  ENABLE ROW LEVEL SECURITY;

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."profiles" TO "service_role";

REVOKE ALL ON TABLE "public"."profiles" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."profiles" TO "postgres";

REVOKE ALL ON TABLE "public"."profiles" FROM "anon", "authenticated";

CREATE TABLE "public"."employees" (
  "id"              uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "employee_number" text                     NOT NULL,
  "first_name"      text                     NOT NULL,
  "last_name"       text                     NOT NULL,
  "email"           text                     NOT NULL,
  "position"        text                     NOT NULL,
  "salary"          numeric(12,2)            NOT NULL,
  "hire_date"       date                     NOT NULL,
  "status"          text                     NOT NULL DEFAULT 'active'::text,
  "department_id"   uuid                     NOT NULL,
  "created_at"      timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at"      timestamp with time zone NOT NULL DEFAULT now(),
  "updated_by"      uuid,
  CONSTRAINT "employees_department_id_fkey" FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE RESTRICT,
  CONSTRAINT "employees_email_key" UNIQUE (email),
  CONSTRAINT "employees_employee_number_key" UNIQUE (employee_number),
  CONSTRAINT "employees_pkey" PRIMARY KEY (id),
  CONSTRAINT "employees_salary_check" CHECK ((salary >= (0)::numeric)),
  CONSTRAINT "employees_status_check" CHECK ((status = ANY (ARRAY['active'::text, 'inactive'::text]))),
  CONSTRAINT "employees_updated_by_fkey" FOREIGN KEY (updated_by) REFERENCES public.profiles(id) ON DELETE RESTRICT
);

ALTER TABLE "public"."employees"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_employees_department ON public.employees USING btree (department_id);

CREATE INDEX idx_employees_first_name ON public.employees USING btree (first_name);

CREATE INDEX idx_employees_last_name ON public.employees USING btree (last_name);

CREATE INDEX idx_employees_position ON public.employees USING btree ("position");

CREATE INDEX idx_employees_status ON public.employees USING btree (status);

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."employees" TO "service_role";

REVOKE ALL ON TABLE "public"."employees" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."employees" TO "postgres";

REVOKE ALL ON TABLE "public"."employees" FROM "anon", "authenticated";

CREATE TABLE "public"."employee_history" (
  "id"           uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "employee_id"  uuid                     NOT NULL,
  "old_position" text                     NOT NULL,
  "new_position" text                     NOT NULL,
  "old_salary"   numeric(12,2)            NOT NULL,
  "new_salary"   numeric(12,2)            NOT NULL,
  "changed_by"   uuid                     NOT NULL,
  "changed_at"   timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "employee_history_check" CHECK (((old_position <> new_position) OR (old_salary <> new_salary))),
  CONSTRAINT "employee_history_new_salary_check" CHECK ((new_salary >= (0)::numeric)),
  CONSTRAINT "employee_history_old_salary_check" CHECK ((old_salary >= (0)::numeric)),
  CONSTRAINT "employee_history_pkey" PRIMARY KEY (id),
  CONSTRAINT "employee_history_employee_id_fkey" FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE RESTRICT,
  CONSTRAINT "employee_history_changed_by_fkey" FOREIGN KEY (changed_by) REFERENCES public.profiles(id) ON DELETE RESTRICT
);

ALTER TABLE "public"."employee_history"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_history_changed_by ON public.employee_history USING btree (changed_by);

CREATE INDEX idx_history_employee_date ON public.employee_history USING btree (employee_id, changed_at DESC);

REVOKE ALL ON TABLE "public"."employee_history" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."employee_history" TO "postgres";

REVOKE ALL ON TABLE "public"."employee_history" FROM "service_role";

GRANT INSERT, SELECT ON TABLE "public"."employee_history" TO "service_role";

REVOKE ALL ON TABLE "public"."employee_history" FROM "anon", "authenticated";

CREATE TRIGGER employees_record_history
  AFTER UPDATE ON public.employees
  FOR EACH ROW
  EXECUTE FUNCTION public.record_employee_history();

CREATE TRIGGER employees_update_timestamp
  BEFORE UPDATE ON public.employees
  FOR EACH ROW
  EXECUTE FUNCTION public.update_timestamp();
