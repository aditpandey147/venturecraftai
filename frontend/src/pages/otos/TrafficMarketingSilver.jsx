import React, { useEffect, useRef, useState } from "react";
import {
  Megaphone,
  Image as ImageIcon,
  Mail,
  CalendarDays,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Copy,
  Download,
  Loader2,
  RefreshCw,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";
import hero from "../../assets/traffic-marketing-silver/hero.webp";

// Local brand icons avoid unsupported lucide-react brand exports.
function FacebookIcon({ size = 24, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M14 21v-8h2.7l.4-3H14V8.1c0-.9.3-1.5 1.6-1.5H17V4a19 19 0 0 0-2.3-.1C12.3 3.9 11 5.4 11 8v2H8v3h3v8z" />
    </svg>
  );
}
function InstagramIcon({ size = 24, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const channels = [
  {
    id: "facebook",
    label: "Facebook Posts",
    desc: "5 ready-to-use organic posts",
    Icon: FacebookIcon,
    color: "#1877f2",
  },
  {
    id: "instagram",
    label: "Instagram Captions",
    desc: "5 captions with hashtags",
    Icon: InstagramIcon,
    color: "#d62976",
  },
  {
    id: "pinterest",
    label: "Pinterest Content",
    desc: "5 pin titles & descriptions",
    Icon: ImageIcon,
    color: "#bd081c",
  },
  {
    id: "email",
    label: "Promotional Emails",
    desc: "3 complete email drafts",
    Icon: Mail,
    color: "#2563eb",
  },
  {
    id: "plan",
    label: "Organic Marketing Plan",
    desc: "7-day action calendar",
    Icon: CalendarDays,
    color: "#8620ed",
  },
];
const initial = {
  title: "",
  description: "",
  audience: "",
  goal: "Product Sales",
  tone: "Friendly",
  language: "English",
  link: "",
  offer: "",
};
const panel =
  "rounded-[20px] border border-[#e9e3f7] bg-white/90 p-4 shadow-[0_4px_12px_#4d2b7f0c] sm:p-6";
const input =
  "w-full rounded-xl border border-[#e1d7f0] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#9c51ed] focus:ring-2 focus:ring-purple-100";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#aa43f5] to-[#7114dd] px-5 py-3 text-sm font-bold text-white shadow-sm hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50";
const secondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#e1d7f5] bg-white px-3 py-2 text-sm font-semibold text-[#6421c4] hover:bg-[#f3eaff] disabled:opacity-50";
const labelFor = (k) => channels.find((c) => c.id === k)?.label || k;
function packText(pack, md = false) {
  const lines = [
    (md ? "# " : "") + "Organic Marketing Pack — " + pack.productTitle,
    "",
    "AI-generated drafts. Review claims and platform requirements before publishing. Send email only to opted-in recipients.",
  ];
  for (const [key, entries] of Object.entries(pack.results)) {
    lines.push("", (md ? "## " : "") + labelFor(key));
    entries.forEach((entry, i) =>
      lines.push(
        "",
        (md ? "### " : "") + `${i + 1}. ${entry.title}`,
        "",
        entry.content,
      ),
    );
  }
  if (pack.failed?.length)
    lines.push("", "Not generated: " + pack.failed.map(labelFor).join(", "));
  return lines.join("\n");
}
export default function TrafficMarketingSilver() {
  const [form, setForm] = useState(initial),
    [selected, setSelected] = useState(channels.map((c) => c.id)),
    [pack, setPack] = useState(null),
    [active, setActive] = useState("facebook"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [format, setFormat] = useState("txt");
  const resultRef = useRef(null),
    request = useRef(null),
    mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      request.current?.abort();
    };
  }, []);
  const update = (k, v) => setForm((old) => ({ ...old, [k]: v }));
  const toggle = (k) =>
    setSelected((old) =>
      old.includes(k) ? old.filter((x) => x !== k) : [...old, k],
    );
  async function generate(e) {
    e.preventDefault();
    if (request.current || !selected.length) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { data } = await api.post(
        "/traffic-marketing-silver/generate",
        { ...form, channels: selected },
        { signal: controller.signal, timeout: 600000 },
      );
      if (!data?.success || !Object.keys(data?.data?.results || {}).length)
        throw Error(data?.message || "No marketing content returned.");
      if (!mounted.current) return;
      setPack(data.data);
      setActive(Object.keys(data.data.results)[0]);
      requestAnimationFrame(() =>
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      );
    } catch (err) {
      if (mounted.current && !controller.signal.aborted)
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to generate. Try again.",
        );
    } finally {
      request.current = null;
      if (mounted.current) setBusy(false);
    }
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Copied to clipboard.");
    } catch {
      setNotice("Clipboard unavailable. Use the download option.");
    }
  }
  function download() {
    if (!pack) return;
    const md = format === "md";
    const url = URL.createObjectURL(
      new Blob([packText(pack, md)], {
        type: md ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download =
      (pack.productTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 80) || "product") +
      "-organic-marketing-pack." +
      format;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const field = (
    label,
    key,
    placeholder,
    max,
    required = false,
    type = "text",
  ) => (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold">
        {label}
        {required ? " *" : ""}
      </span>
      <input
        className={input}
        type={type}
        value={form[key]}
        onChange={(e) => update(key, e.target.value)}
        placeholder={placeholder}
        maxLength={max}
        required={required}
      />
    </label>
  );
  const select = (label, key, options) => (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <select
        className={input}
        value={form[key]}
        onChange={(e) => update(key, e.target.value)}
      >
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
      <Sidebar />
      <div className="min-w-0 md:ml-[18rem]">
        <Navbar />
        <main className="mx-auto max-w-[1800px] space-y-5 p-3 sm:p-4 lg:p-[18px]">
          <section className="relative isolate flex min-h-[280px] items-center overflow-hidden rounded-[20px] bg-[#281568] text-white shadow-sm lg:min-h-[320px]">
            <img
              src={hero}
              alt=""
              className="absolute inset-0 -z-20 h-full w-full object-cover object-right"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#150b58] via-[#281568]/90 to-[#281568]/15" />
            <div className="max-w-[740px] px-6 py-9 sm:px-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-sm font-semibold">
                <Megaphone size={19} /> Silver Marketing Suite
              </span>
              <h1 className="!my-3 !text-[clamp(30px,3.2vw,46px)] !font-extrabold !leading-[1.12] !text-white">
                AI Traffic & Marketing{" "}
                <span className="block text-[#ffda45]">Silver</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-white/90">
                Create promotional content for your business kits, digital
                products and services. Build a consistent organic marketing
                strategy with AI.
              </p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm">
                {[
                  "Social Media Content",
                  "Email Campaigns",
                  "Organic Growth Plan",
                ].map((t) => (
                  <span key={t} className="inline-flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-[#ffda45]" />
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </section>
          <form onSubmit={generate} className="space-y-5">
            <section className={panel}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="!m-0 !text-[22px] !font-extrabold flex items-center gap-2">
                    <Megaphone className="text-[#8620ed]" /> Choose Marketing
                    Content
                  </h2>
                  <p className="mt-1 text-sm text-[#625b80]">
                    Select one or more content types to generate.
                  </p>
                </div>
                <button
                  type="button"
                  className={secondary}
                  onClick={() => setSelected(channels.map((c) => c.id))}
                >
                  Select All
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {channels.map(({ id, label, desc, Icon, color }) => (
                  <button
                    type="button"
                    key={id}
                    onClick={() => toggle(id)}
                    aria-pressed={selected.includes(id)}
                    className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${selected.includes(id) ? "border-[#a56cf0] bg-[#f8f2ff] ring-1 ring-[#a56cf0]" : "border-[#e9e3f7] bg-white"}`}
                  >
                    <Icon size={24} style={{ color }} className="shrink-0" />
                    <span className="min-w-0 flex-1">
                      <strong className="block text-sm">{label}</strong>
                      <small className="text-[#625b80]">{desc}</small>
                    </span>
                    <CheckCircle2
                      size={19}
                      className={
                        selected.includes(id)
                          ? "shrink-0 text-[#8620ed]"
                          : "shrink-0 text-[#d8cce8]"
                      }
                    />
                  </button>
                ))}
              </div>
            </section>
            <section className={panel}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="!m-0 !text-[22px] !font-extrabold">
                  Campaign Details
                </h2>
                <button
                  type="button"
                  className={secondary}
                  onClick={() => {
                    setForm(initial);
                    setError("");
                  }}
                >
                  <RefreshCw size={15} /> Reset
                </button>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {field(
                  "Product / business name",
                  "title",
                  "e.g. Cleaning Business Starter Kit",
                  180,
                  true,
                )}
                {field(
                  "Target audience",
                  "audience",
                  "e.g. New cleaning business owners",
                  300,
                  true,
                )}
                <label className="block space-y-1.5 md:col-span-2">
                  <span className="text-sm font-semibold">
                    Product details *
                  </span>
                  <textarea
                    className={input + " min-h-[130px] resize-y"}
                    value={form.description}
                    onChange={(e) => update("description", e.target.value)}
                    maxLength={3000}
                    required
                    placeholder="Describe the actual product, included files, features and benefits."
                  />
                  <span className="block text-right text-xs text-[#625b80]">
                    {form.description.length}/3000
                  </span>
                </label>
                {select("Campaign goal", "goal", [
                  "Product Sales",
                  "Brand Awareness",
                  "Website Traffic",
                  "Audience Growth",
                  "Lead Generation",
                ])}
                {select("Writing tone", "tone", [
                  "Friendly",
                  "Professional",
                  "Persuasive",
                  "Luxury",
                  "Educational",
                ])}
                {field(
                  "Product link (optional)",
                  "link",
                  "https://your-product-page.com",
                  500,
                  false,
                  "url",
                )}
                {field(
                  "Offer / price (optional)",
                  "offer",
                  "e.g. $19, 20% off until Dec 31",
                  500,
                )}
                {select("Content language", "language", [
                  "English",
                  "Spanish",
                  "French",
                  "German",
                  "Portuguese",
                  "Hindi",
                  "Bengali",
                ])}
              </div>
              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#625b80]">
                  Results are not saved. Download before leaving this page.
                </p>
                <button
                  type="submit"
                  className={primary}
                  disabled={busy || !selected.length}
                >
                  <Sparkles size={19} /> Generate Marketing Pack{" "}
                  <ArrowRight size={17} />
                </button>
              </div>
            </section>
          </form>
          <section ref={resultRef} className={panel + " scroll-mt-24"}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="!m-0 !text-[22px] !font-extrabold">
                  Your Marketing Pack
                </h2>
                <p className="mt-1 text-sm text-[#625b80]">
                  Review, copy and export your AI-created content.
                </p>
              </div>
              {pack && (
                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="Download format"
                    className="rounded-xl border border-[#e1d7f5] p-2 text-sm"
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                  >
                    <option value="txt">TXT</option>
                    <option value="md">Markdown</option>
                  </select>
                  <button type="button" className={primary} onClick={download}>
                    <Download size={18} /> Download Full Pack
                  </button>
                </div>
              )}
            </div>
            {!pack ? (
              <div className="mt-5 rounded-2xl border border-dashed border-[#d9caef] bg-[#faf7ff] py-12 text-center text-[#625b80]">
                <Megaphone size={32} className="mx-auto mb-3 text-[#8620ed]" />
                Your marketing content will appear here.
              </div>
            ) : (
              <>
                <p className="mt-4 font-bold">{pack.productTitle}</p>
                {pack.failed?.length > 0 && (
                  <p
                    role="alert"
                    className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"
                  >
                    Not generated: {pack.failed.map(labelFor).join(", ")}. Your
                    download includes successful sections only.
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {Object.keys(pack.results).map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={active === k}
                      onClick={() => setActive(k)}
                      className={active === k ? primary : secondary}
                    >
                      {labelFor(k)}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={secondary}
                    onClick={() => copy(packText(pack))}
                  >
                    <Copy size={16} /> Copy All
                  </button>
                </div>
                {notice && (
                  <p role="status" className="mt-3 text-sm text-[#6421c4]">
                    {notice}
                  </p>
                )}
                <div className="mt-5 grid gap-4 xl:grid-cols-2">
                  {(pack.results[active] || []).map((entry, i) => (
                    <article
                      key={active + i}
                      className="rounded-2xl border border-[#e8dff5] bg-white p-4"
                    >
                      <div className="mb-3 flex items-start justify-between gap-2">
                        <h3 className="!m-0 !text-base !font-bold text-[#6421c4]">
                          {i + 1}. {entry.title}
                        </h3>
                        <button
                          type="button"
                          className={secondary}
                          onClick={() =>
                            copy(entry.title + "\n\n" + entry.content)
                          }
                        >
                          <Copy size={15} /> Copy
                        </button>
                      </div>
                      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[#514768]">
                        {entry.content}
                      </p>
                    </article>
                  ))}
                </div>
                <p className="mt-4 text-xs text-[#625b80]">
                  Review all copy before publishing. Email drafts are intended
                  for opted-in subscribers. No actual posting, email sending or
                  traffic guarantees.
                </p>
              </>
            )}
          </section>
        </main>
      </div>
      {busy && (
        <div
          role="status"
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#160b38]/65 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl">
            <Loader2
              size={48}
              className="mx-auto animate-spin text-[#8620ed]"
            />
            <h2 className="mt-4 text-xl font-extrabold">
              Creating your marketing pack
            </h2>
            <p className="mt-2 text-sm text-[#625b80]">
              Preparing your selected marketing content with AI.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
