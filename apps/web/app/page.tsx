import Link from "next/link";

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-content px-6 pb-16 pt-16 md:pt-24">
        <div className="max-w-2xl">
          <p className="text-[0.9375rem] uppercase tracking-[0.18em] text-stone-500">
            Bioclimatic pergolas
          </p>
          <h1 className="mt-4 text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.05]">
            Shade, light and air.
            <br />
            On your command.
          </h1>
          <p className="mt-6 text-[1.25rem] leading-[1.6] text-stone-700">
            A louvered roof that opens to the sky or closes against the rain.
            Design yours in real-time 3D, watch the price as you go, and request
            a tailored quote in minutes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/configure"
              className="inline-flex min-h-[44px] items-center rounded-[2px] bg-clay-500 px-6 text-white hover:bg-clay-600"
            >
              Start designing
            </Link>
            <Link
              href="/#how"
              className="inline-flex min-h-[44px] items-center rounded-[2px] border border-sand-200 bg-white px-6 text-ink-900 hover:border-stone-500"
            >
              How it works
            </Link>
          </div>
        </div>
      </section>

      {/* Visual band */}
      <section className="border-y border-sand-200 bg-sand-100">
        <div className="mx-auto grid max-w-content grid-cols-1 gap-8 px-6 py-16 md:grid-cols-3">
          {[
            {
              t: "Adjustable louvers",
              d: "Tilt the roof to let light in or keep the rain out, at the touch of a button.",
            },
            {
              t: "Built to your size",
              d: "From compact patios to wide terraces, configured to the millimetre.",
            },
            {
              t: "Made for all seasons",
              d: "Add LED lighting, heating, screens and glass to use it all year round.",
            },
          ].map((f) => (
            <div key={f.t}>
              <h3 className="text-[1.25rem]">{f.t}</h3>
              <p className="mt-2 text-stone-700">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-content px-6 py-20">
        <h2 className="text-[2.5rem]">How it works</h2>
        <ol className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          {[
            ["01", "Configure", "Set the size and choose louvers, finish and add-ons."],
            ["02", "See it live", "The 3D model and the price update as you decide."],
            ["03", "Request a quote", "Send your exact configuration to our team."],
          ].map(([n, t, d]) => (
            <li key={n}>
              <span className="font-serif text-[2rem] text-clay-500">{n}</span>
              <h3 className="mt-2 text-[1.25rem]">{t}</h3>
              <p className="mt-2 text-stone-700">{d}</p>
            </li>
          ))}
        </ol>
        <Link
          href="/configure"
          className="mt-10 inline-flex min-h-[44px] items-center rounded-[2px] bg-clay-500 px-6 text-white hover:bg-clay-600"
        >
          Design your pergola
        </Link>
      </section>

      <footer className="border-t border-sand-200">
        <div className="mx-auto max-w-content px-6 py-10 text-[0.875rem] text-stone-500">
          © {new Date().getFullYear()} Lumen Pergola. Indicative prices; a full
          quote confirms the final figure.
        </div>
      </footer>
    </div>
  );
}
