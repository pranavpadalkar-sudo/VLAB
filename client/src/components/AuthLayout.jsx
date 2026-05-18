export default function AuthLayout({ children }) {
  return (
    <section className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-4">
      <section
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <span className="absolute -left-32 top-20 block h-64 w-64 rounded-full bg-blue-100/40 blur-3xl" />
        <span className="absolute -right-24 bottom-16 block h-72 w-72 rounded-full bg-slate-200/50 blur-3xl" />
      </section>
      <section className="relative w-full max-w-md">{children}</section>
    </section>
  );
}
