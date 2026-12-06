/* eslint-disable @typescript-eslint/no-require-imports -- The test loader runs in CommonJS. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const typescript = require("typescript");

// Load the actual route with a fake identity and database service, so these
// checks never modify Supabase data.
function loadRoute(authorize, services) {
  const filename = path.resolve(
    "src/app/api/departments/[departmentId]/route.ts",
  );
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
  const aliases = {
    "@/server/auth/authorize": { authorize },
    "@/server/services/departments": services,
    "@/server/validation/department": {
      departmentUpdateSchema: require("zod").z.strictObject({
        name: require("zod").z.string(),
      }),
    },
  };
  loaded.require = (name) => aliases[name] ?? originalRequire(name);
  loaded._compile(compiled.outputText, filename);
  return loaded.exports;
}

const params = {
  params: Promise.resolve({
    departmentId: "123e4567-e89b-42d3-a456-426614174000",
  }),
};
const request = () =>
  new Request("http://localhost/api/departments/test", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });

test("HR cannot delete a department or reach the privileged service", async () => {
  let called = false;
  const route = loadRoute(
    async () => ({ ok: true, profile: { role: "hr_staff" } }),
    {
      deleteDepartment: async () => {
        called = true;
      },
    },
  );
  const response = await route.DELETE(request(), params);
  assert.equal(response.status, 403);
  assert.equal(called, false);
});

test("admin receives a conflict when employees reference the department", async () => {
  const route = loadRoute(
    async () => ({ ok: true, profile: { role: "admin" } }),
    {
      deleteDepartment: async () => ({ data: null, error: { code: "23503" } }),
    },
  );
  const response = await route.DELETE(request(), params);
  assert.equal(response.status, 409);
  assert.equal((await response.json()).code, "DEPARTMENT_IN_USE");
});

test("signed-out callers cannot reach the department delete service", async () => {
  let called = false;
  const route = loadRoute(
    async () => ({
      ok: false,
      status: 401,
      code: "UNAUTHENTICATED",
      message: "Sign in.",
    }),
    {
      deleteDepartment: async () => {
        called = true;
      },
    },
  );
  const response = await route.DELETE(request(), params);
  assert.equal(response.status, 401);
  assert.equal(called, false);
});
