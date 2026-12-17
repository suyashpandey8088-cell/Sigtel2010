import Link from "next/link";
import { clients, company } from "@/lib/content/site";

const routes = [
  { href: "/signalling", label: "Signalling" },
  { href: "/telecommunications", label: "Telecommunications" },
  { href: "/projects", label: "Projects" },
  { href: "/infrastructure", label: "Infrastructure" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
];

export function Closing() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-void">
      <div className="pointer-events-none absolute inset-0 exp-grid-lines opacity-25" aria-hidden />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%]"
        aria-hidden
        style={{
          background:
            "radial-gradient(70% 90% at 50% 110%, rgba(124,255,178,0.14), transparent 65%)",
        }}
      />

      <div className="exp-edge relative pt-[clamp(4.5rem,8vw,8rem)]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-edge pb-4">
          <p className="exp-kicker">08 / Contact</p>
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-2 exp-label">
              <span className="exp-signal-led exp-led-green" /> Systems operational
            </span>
            <span className="exp-label hidden sm:block">Mon–Sat · 10:00–19:00 IST</span>
          </div>
        </div>

        <div className="py-[clamp(3rem,6vw,6rem)]">
          <p className="exp-label mb-6">Start a conversation</p>
          <h2 className="exp-display text-[clamp(2.8rem,9.4vw,9.6rem)] leading-[0.82]">
            Let&rsquo;s build
            <br />
            what keeps
            <br />
            <span className="exp-serif text-glow">moving.</span>
          </h2>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${company.email}`}
              className="group flex items-center gap-4"
              data-cursor="Email"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-glow/50 bg-glow/10 transition-colors duration-300 group-hover:bg-glow group-hover:text-carbon">
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                  <path d="M1.5 13.5 13.5 1.5M4.5 1.5h9v9" stroke="currentColor" strokeWidth="1.3" />
                </svg>
              </span>
              <span>
                <span className="block font-plex text-[8.5px] uppercase tracking-[0.16em] text-fog">
                  Write to us
                </span>
                <span className="mt-1 block border-b border-bone/30 pb-1 text-[clamp(1.05rem,2.6vw,1.9rem)] tracking-[-0.02em] text-bone transition-colors duration-300 group-hover:text-glow">
                  {company.email}
                </span>
              </span>
            </a>

            <Link href="/contact" className="exp-btn exp-btn--solid ml-0 sm:ml-6" data-cursor="Enquire">
              Start an enquiry
            </Link>
          </div>
        </div>

        <div className="grid gap-8 border-t border-edge py-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="exp-label mb-3">{company.address.officeLabel}</p>
            <p className="max-w-[17rem] text-[12.5px] leading-[1.7] text-bone/60">
              {company.address.office}
            </p>
          </div>
          <div>
            <p className="exp-label mb-3">{company.address.regdLabel}</p>
            <p className="max-w-[15rem] text-[12.5px] leading-[1.7] text-bone/60">
              {company.address.regd}
            </p>
            <p className="mt-3 font-plex text-[9px] uppercase tracking-[0.1em] text-dim">
              GSTIN {company.gstin}
            </p>
          </div>
          <div>
            <p className="exp-label mb-3">Direct</p>
            <a
              href={company.phone.primaryHref}
              className="block text-[13px] text-bone/75 transition-colors hover:text-glow"
            >
              {company.phone.primary}
            </a>
            <a
              href={company.phone.landlineHref}
              className="mt-1 block text-[13px] text-bone/75 transition-colors hover:text-glow"
            >
              {company.phone.landline}
            </a>
            <a
              href={company.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 font-plex text-[9px] uppercase tracking-[0.12em] text-fog transition-colors hover:text-glow"
            >
              WhatsApp
              <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden>
                <path d="M1 8 8 1M3 1h5v5" stroke="currentColor" />
              </svg>
            </a>
          </div>
          <div>
            <p className="exp-label mb-3">Index</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {routes.map((route) => (
                <Link
                  key={route.href}
                  href={route.href}
                  className="text-[12.5px] text-bone/55 transition-colors hover:text-glow"
                >
                  {route.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* client marquee */}
      <div className="relative border-y border-edge py-4">
        <p className="exp-edge exp-label mb-3">Worked with</p>
        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <div className="exp-marquee gap-10">
            {[...clients, ...clients].map((client, index) => (
              <span
                key={`${client}-${index}`}
                className="flex shrink-0 items-center gap-10 font-plex text-[10px] uppercase tracking-[0.14em] text-bone/45"
              >
                {client}
                <span className="h-[3px] w-[3px] rounded-full bg-glow/50" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* oversized wordmark */}
      <div className="exp-edge relative pt-10">
        <div className="overflow-hidden">
          <p className="exp-display select-none whitespace-nowrap text-[clamp(4rem,17vw,18rem)] leading-[0.78] text-bone/[0.06]">
            SIG-TEL
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-edge py-5">
          <p className="exp-label">
            © {new Date().getFullYear()} {company.legalName}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <p className="exp-label hidden sm:block">Navi Mumbai · Maharashtra · India</p>
            <a
              href="#top"
              className="group flex items-center gap-2 font-plex text-[9px] uppercase tracking-[0.14em] text-fog transition-colors hover:text-glow"
            >
              Back to top
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-edge transition-colors group-hover:border-glow/60">
                <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden>
                  <path d="M4.5 8V1M1.5 4l3-3 3 3" stroke="currentColor" />
                </svg>
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
