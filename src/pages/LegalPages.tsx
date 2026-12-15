import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, FileText, ShieldCheck } from "lucide-react";
import { useConsent } from "@/context/ConsentContext";
import { updateSEO } from "@/lib/seo";

function LegalShell({
  badge,
  title,
  subtitle,
  updatedAt,
  activePath,
  children
}: {
  badge: string;
  title: string;
  subtitle: string;
  updatedAt: string;
  activePath: "/privacy" | "/terms" | "/disclaimer" | "/cookies";
  children: React.ReactNode;
}) {
  const navItems = [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/disclaimer", label: "Editorial Disclaimer" },
    { href: "/cookies", label: "Cookie Preferences" }
  ] as const;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <header className="pb-8 mb-10 border-b border-[#e7e5e0] dark:border-[#262c36]">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 font-semibold mb-3">
          <ShieldCheck className="w-4 h-4" />
          <span>{badge}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#141413] dark:text-[#f0f6fc] mb-4">
          {title}
        </h1>
        <p className="text-base sm:text-lg text-[#57534e] dark:text-[#8b949e] max-w-3xl leading-relaxed mb-4">
          {subtitle}
        </p>
        <p className="text-xs font-mono text-[#78716c] dark:text-[#8b949e]">
          Effective &amp; Last Updated: {updatedAt} &middot; Applies to DailySignal Web &amp; API Services
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-10 items-start">
        <aside className="lg:sticky lg:top-24 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-[#f3f1eb]/70 dark:bg-[#161b22] p-4">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider font-semibold text-[#57534e] dark:text-[#8b949e] mb-3 px-2">
            <FileText className="w-3.5 h-3.5" />
            <span>Legal &amp; Governance</span>
          </div>
          <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  activePath === item.href
                    ? "bg-teal-700 text-white"
                    : "text-[#57534e] dark:text-[#8b949e] hover:bg-white/70 dark:hover:bg-[#1c2128]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 pt-4 border-t border-[#e7e5e0] dark:border-[#262c36] px-2 text-[11px] text-[#57534e] dark:text-[#8b949e] leading-relaxed">
            Questions about privacy, rights, or editorial corrections?{" "}
            <Link to="/contact" className="text-teal-700 dark:text-teal-400 font-semibold hover:underline">
              Contact our newsroom
            </Link>
            .
          </div>
        </aside>

        <article className="space-y-8 text-sm sm:text-[15px] text-[#374151] dark:text-[#c9d1d9] leading-relaxed">
          {children}
        </article>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  useEffect(() => {
    updateSEO({
      title: "Privacy Policy",
      description:
        "How DailySignal collects, stores, secures, and protects reader accounts, newsletter subscriptions, analytics, and personal data."
    });
  }, []);

  return (
    <LegalShell
      badge="Legal & Privacy"
      title="Privacy Policy"
      subtitle="DailySignal is committed to transparent, minimal data collection. We never sell reader data, and we separate essential platform security from optional analytics and advertising."
      updatedAt="December 2026"
      activePath="/privacy"
    >
      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          1. Information We Collect
        </h2>
        <p>
          We collect only the information strictly necessary to operate an independent digital publication and deliver
          authenticated reader features:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Reader Account Data:</strong> When you register an account, we store your display name, email
            address, hashed password (using Argon2id), role, and optional profile biography or avatar URL.
          </li>
          <li>
            <strong>Reading Preferences &amp; Bookmarks:</strong> Saved bookmarks, reading progress, theme selection,
            and typography preferences are stored locally in your browser and synchronized to your account only when
            signed in.
          </li>
          <li>
            <strong>Newsletter Subscriptions:</strong> When you subscribe to DailySignal dispatches, we record your
            normalized email address, subscription source, consent flag, and a cryptographic unsubscribe token hash.
          </li>
          <li>
            <strong>Contact &amp; Editorial Submissions:</strong> Messages submitted via our{" "}
            <Link to="/contact" className="text-teal-700 dark:text-teal-400 underline">
              Contact page
            </Link>{" "}
            include your name, email, subject, message body, and a one-way hashed IP identifier for anti-spam rate
            limiting.
          </li>
          <li>
            <strong>Comments:</strong> Authenticated reader comments store your user reference, display name, comment
            text, and timestamps.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          2. How We Use Your Information
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>To authenticate your sessions, verify your email via one-time passcodes (OTP), and prevent account abuse.</li>
          <li>To deliver requested editorial newsletters and allow instant one-click unsubscription.</li>
          <li>To synchronize your saved bookmarks and reading preferences across devices.</li>
          <li>To respond to newsroom inquiries, partnership requests, and correction notices.</li>
          <li>To measure aggregate article readership and platform reliability without selling personal profiles.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          3. Authentication, Security &amp; Data Retention
        </h2>
        <p>
          Passwords are never stored in plaintext; DailySignal hashes credentials using <strong>Argon2id</strong>.
          Verification and password-reset OTPs are stored exclusively as HMAC-SHA256 hashes with automatic expiration
          and attempt limits. Active sessions use rotating refresh tokens and strict origin allowlists.
        </p>
        <p>
          We retain account data for as long as your account remains active. Newsletter records are marked
          unsubscribed immediately upon request, and audit logs are retained solely for security and administrative
          accountability.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          4. Third-Party Infrastructure &amp; Subprocessors
        </h2>
        <p>DailySignal relies on vetted infrastructure providers to deliver our publication:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Vercel &amp; Render:</strong> Application hosting and edge delivery for frontend and API services.</li>
          <li><strong>MongoDB Atlas:</strong> Encrypted-at-rest managed database storage for editorial content and user records.</li>
          <li><strong>Cloudinary:</strong> Media optimization and responsive image delivery.</li>
          <li><strong>Brevo / SMTP Relay:</strong> Transactional email delivery for OTP codes, welcomes, and contact receipts.</li>
          <li><strong>Google Analytics &amp; AdSense (Consent-Gated):</strong> Loaded only if explicitly enabled by you in{" "}
            <Link to="/cookies" className="text-teal-700 dark:text-teal-400 underline">Cookie Preferences</Link>.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          5. Your Privacy Rights
        </h2>
        <p>
          Regardless of your jurisdiction (including GDPR, CCPA/CPRA, and India&apos;s DPDP Act), you have the right to
          access, update, export, or permanently delete your personal account data. Signed-in readers can manage their
          profile, active sessions, and account deletion directly from{" "}
          <Link to="/account" className="text-teal-700 dark:text-teal-400 underline">
            Account Settings
          </Link>
          , or reach us at{" "}
          <Link to="/contact" className="text-teal-700 dark:text-teal-400 underline">
            our editorial contact desk
          </Link>
          .
        </p>
      </section>
    </LegalShell>
  );
}

export function TermsPage() {
  useEffect(() => {
    updateSEO({
      title: "Terms of Service",
      description: "Terms governing access to DailySignal publications, reader accounts, intellectual property, and acceptable use."
    });
  }, []);

  return (
    <LegalShell
      badge="Legal & Governance"
      title="Terms of Service"
      subtitle="By accessing or reading DailySignal, creating a reader account, or submitting content, you agree to the editorial and platform terms outlined below."
      updatedAt="December 2026"
      activePath="/terms"
    >
      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          1. Acceptance of Terms
        </h2>
        <p>
          DailySignal provides digital journalism, engineering analyses, cybersecurity advisories, and interactive
          reader tools. Accessing the website or API constitutes acceptance of these Terms of Service and our{" "}
          <Link to="/privacy" className="text-teal-700 dark:text-teal-400 underline">Privacy Policy</Link>.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          2. Intellectual Property &amp; Code Examples
        </h2>
        <p>
          All original articles, investigative reports, editorial graphics, branding, and site architecture published on
          DailySignal are protected by copyright and intellectual property laws. You may share links and brief
          attributed excerpts for commentary, education, or news reporting.
        </p>
        <p>
          Unless explicitly stated otherwise, inline technical code snippets published within engineering articles may be
          adapted for learning and internal software projects with attribution, but systematic scraping, republication
          of full articles, or automated mirroring of DailySignal&apos;s archive is prohibited.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          3. Reader Accounts &amp; Security Responsibilities
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>You must provide a valid email address when creating an account and keep your credentials confidential.</li>
          <li>You are responsible for activity occurring under your active sessions; you may revoke sessions anytime.</li>
          <li>We reserve the right to suspend or terminate accounts involved in automated abuse, credential stuffing, or harassment.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          4. Comments, Submissions &amp; Acceptable Use
        </h2>
        <p>
          Reader discussions and contact submissions must remain lawful, constructive, and free of spam, malware links,
          impersonation, or hate speech. You retain ownership of comments you author, while granting DailySignal a
          non-exclusive license to display and archive them alongside the relevant article.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          5. Sponsorships, External Links &amp; Limitation of Liability
        </h2>
        <p>
          DailySignal may feature clearly labeled sponsor placements, partner cards, or external references. We do not
          control third-party websites and are not responsible for their content or practices. To the maximum extent
          permitted by law, DailySignal is provided &ldquo;as is&rdquo; without warranties of uninterrupted availability.
        </p>
      </section>
    </LegalShell>
  );
}

export function DisclaimerPage() {
  useEffect(() => {
    updateSEO({
      title: "Editorial Disclaimer",
      description: "Technical, cybersecurity, financial, and editorial independence disclaimer for DailySignal readers."
    });
  }, []);

  return (
    <LegalShell
      badge="Editorial Standards"
      title="Editorial Disclaimer"
      subtitle="Understand the scope, methodology, and boundaries of our engineering, cybersecurity, policy, and market reporting."
      updatedAt="December 2026"
      activePath="/disclaimer"
    >
      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          1. Educational &amp; Journalistic Purpose
        </h2>
        <p>
          All dispatches, architectural breakdowns, tutorials, and investigative guides on DailySignal are published
          strictly for educational, informational, and journalistic purposes. While our editorial team verifies sources
          and tests technical examples prior to publication, software ecosystems, APIs, and regulatory frameworks evolve
          rapidly.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          2. No Professional Legal, Financial, or Medical Advice
        </h2>
        <p>
          Nothing published on DailySignal—including coverage of UPI/digital payment scams, fintech regulation, AI
          compliance, or technology markets—constitutes personalized legal, financial, tax, or investment advice. Always
          consult a qualified professional or official regulatory authority before making high-stakes decisions.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          3. Cybersecurity &amp; Responsible Disclosure
        </h2>
        <p>
          Security analyses and defensive guides are intended to help engineers, organizations, and everyday users
          recognize threats and harden systems. DailySignal does not endorse unauthorized testing or exploitation of
          third-party systems. Always validate configurations in isolated staging environments before production rollout.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          4. Editorial Independence &amp; Corrections
        </h2>
        <p>
          Sponsored cards and partner placements are always visually labeled as &ldquo;Sponsored&rdquo; or
          &ldquo;Partner&rdquo; and remain separate from editorial judgment. If you spot a factual inaccuracy, broken
          benchmark, or outdated guidance, please{" "}
          <Link to="/contact" className="text-teal-700 dark:text-teal-400 underline">
            notify our editorial desk
          </Link>{" "}
          so we can review and update the dispatch with a transparent timestamp.
        </p>
      </section>
    </LegalShell>
  );
}

export function CookiesPage() {
  const { consent, updateCustomConsent } = useConsent();
  const [analytics, setAnalytics] = useState(consent.analytics);
  const [advertising, setAdvertising] = useState(consent.advertising);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    updateSEO({
      title: "Cookie Preferences",
      description: "Manage essential, analytics, and advertising cookie preferences on DailySignal.",
      noIndex: true
    });
  }, []);

  const handleSave = () => {
    updateCustomConsent({ analytics, advertising });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <LegalShell
      badge="Consent & Controls"
      title="Cookie Preferences"
      subtitle="Control which optional cookies and browser storage categories DailySignal may activate. Essential security storage remains active so sign-in and reading preferences work reliably."
      updatedAt="December 2026"
      activePath="/cookies"
    >
      <div className="space-y-4 rounded-2xl border border-[#e7e5e0] dark:border-[#262c36] bg-white dark:bg-[#131820] p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e7e5e0] dark:border-[#262c36]">
          <div>
            <h2 className="font-semibold text-base text-[#141413] dark:text-[#f0f6fc]">Essential Cookies &amp; Storage</h2>
            <p className="text-xs text-[#57534e] dark:text-[#8b949e] mt-1 leading-relaxed">
              Required for authenticated sessions, CSRF protection, local bookmark persistence, and theme/typography settings.
            </p>
          </div>
          <span className="text-xs font-mono text-teal-700 dark:text-teal-400 font-semibold shrink-0">Always Active</span>
        </div>

        <label className="flex items-start justify-between gap-4 pb-4 border-b border-[#e7e5e0] dark:border-[#262c36] cursor-pointer">
          <div>
            <h2 className="font-semibold text-base text-[#141413] dark:text-[#f0f6fc]">Analytics Cookies</h2>
            <p className="text-xs text-[#57534e] dark:text-[#8b949e] mt-1 leading-relaxed">
              Allows anonymized page-view and search-quality measurement via Google Analytics when configured. Disabled by default until you opt in.
            </p>
          </div>
          <input
            type="checkbox"
            checked={analytics}
            onChange={(e) => setAnalytics(e.target.checked)}
            className="w-4 h-4 mt-1 accent-teal-700 shrink-0"
          />
        </label>

        <label className="flex items-start justify-between gap-4 cursor-pointer">
          <div>
            <h2 className="font-semibold text-base text-[#141413] dark:text-[#f0f6fc]">Advertising Cookies</h2>
            <p className="text-xs text-[#57534e] dark:text-[#8b949e] mt-1 leading-relaxed">
              Allows consent-gated Google AdSense scripts when enabled in site settings. First-party static sponsor cards do not use tracking cookies.
            </p>
          </div>
          <input
            type="checkbox"
            checked={advertising}
            onChange={(e) => setAdvertising(e.target.checked)}
            className="w-4 h-4 mt-1 accent-teal-700 shrink-0"
          />
        </label>

        <div className="pt-4 flex flex-wrap items-center gap-4">
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer"
          >
            Save Preferences
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs text-teal-700 dark:text-teal-400 font-medium">
              <CheckCircle2 className="w-4 h-4" /> Preferences saved
            </span>
          )}
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f0f6fc]">
          How Browser Storage Is Used
        </h2>
        <p>
          In addition to HTTP-only authentication cookies, DailySignal uses browser <code>localStorage</code> for
          non-sensitive reading conveniences such as your selected theme (light/dark), font size, guest bookmarks, and
          this consent choice. Clearing your browser data will reset these local preferences.
        </p>
      </section>
    </LegalShell>
  );
}

export function NotFoundPage() {
  useEffect(() => {
    updateSEO({ title: "Page Not Found", noIndex: true });
  }, []);
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center">
      <p className="text-xs font-mono uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-2">404</p>
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold mb-3">Dispatch Not Found</h1>
      <p className="text-sm text-[#57534e] dark:text-[#8b949e] mb-6">The article or page you requested could not be located.</p>
      <Link to="/" className="px-5 py-2.5 rounded-lg bg-teal-700 text-white text-xs font-semibold">
        Return Home
      </Link>
    </div>
  );
}
