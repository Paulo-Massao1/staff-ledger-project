/* eslint-disable @typescript-eslint/no-require-imports -- The test loader runs in CommonJS. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const typescript = require("typescript");

// Load the TypeScript schemas using the project's own TypeScript dependency.
function loadSchema(relativePath, aliases = {}) {
  const filename = path.resolve(relativePath);
  const compiled = typescript.transpileModule(
    fs.readFileSync(filename, "utf8"),
    {
      compilerOptions: { module: typescript.ModuleKind.CommonJS },
    },
  );
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  const originalRequire = loaded.require.bind(loaded);
  loaded.require = (name) => aliases[name] ?? originalRequire(name);
  loaded._compile(compiled.outputText, filename);
  return loaded.exports;
}

const create = loadSchema("src/server/validation/employee-create.ts");
const { employeeUpdateSchema } = loadSchema(
  "src/server/validation/employee-update.ts",
  { "@/server/validation/employee-create": create },
);
const { employeeCreateSchema } = create;

const validEmployee = {
  employee_number: "EMP-TEST-1",
  first_name: "Test",
  last_name: "Employee",
  email: "test@example.com",
  position: "Analyst",
  salary: 50000.25,
  hire_date: "2026-01-15",
  department_id: "123e4567-e89b-42d3-a456-426614174000",
};

test("creation defaults status to active and validates salary precision", () => {
  const valid = employeeCreateSchema.parse(validEmployee);
  assert.equal(valid.status, "active");
  assert.equal(
    employeeCreateSchema.safeParse({ ...validEmployee, salary: -1 }).success,
    false,
  );
  assert.equal(
    employeeCreateSchema.safeParse({ ...validEmployee, salary: 1.001 }).success,
    false,
  );
});

test("partial updates do not add a status or allow an empty update", () => {
  const result = employeeUpdateSchema.parse({ position: "Senior Analyst" });
  assert.deepEqual(result, { position: "Senior Analyst" });
  assert.equal(employeeUpdateSchema.safeParse({}).success, false);
  assert.equal(
    employeeUpdateSchema.safeParse({ status: "inactive" }).success,
    true,
  );
});

test("clients cannot provide audit fields or invalid department IDs", () => {
  assert.equal(
    employeeUpdateSchema.safeParse({ updated_by: validEmployee.department_id })
      .success,
    false,
  );
  assert.equal(
    employeeCreateSchema.safeParse({
      ...validEmployee,
      department_id: "invalid",
    }).success,
    false,
  );
});
