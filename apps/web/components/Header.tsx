import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-sand-200">
      <div className="mx-auto flex max-w-content items-center justify-between px-6 py-4">
        <Link href="/" className="font-serif text-[1.25rem] tracking-tight text-ink-900">
          Lumen<span className="text-clay-500">·</span>Pergola
        </Link>
        <nav className="flex items-center gap-6 text-[0.9375rem] text-stone-700">
          <Link href="/#how" className="hover:text-ink-900">
            How it works
          </Link>
          <Link
            href="/configure"
            className="rounded-[2px] bg-clay-500 px-4 py-2 text-white hover:bg-clay-600"
          >
            Design yours
          </Link>
        </nav>
      </div>
    </header>
  );
}
