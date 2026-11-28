import { AppShell } from "@/components/layout/app-shell";

export default function HomePage() {
  return (
    <AppShell>
      <section aria-labelledby="workspace-title">
        <p className="text-sm font-semibold text-emerald-700">Workspace overview</p>
        <h1
          id="workspace-title"
          className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-slate-950 sm:text-4xl"
        >
          Good morning, Jordan.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          Your StaffLedger workspace is ready for the employee management tools.
        </p>

        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm sm:px-10">
          <p className="text-base font-semibold text-slate-900">Dashboard content coming next</p>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
            This area will contain workforce summaries, recent changes, and the most common HR actions.
          </p>
        </div>
      </section>
    </AppShell>
  );
}
