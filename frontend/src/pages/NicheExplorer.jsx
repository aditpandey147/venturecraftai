import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  Layers3,
  Box,
  Package,
  Store,
  Search,
  ArrowRight,
  PlayCircle,
  ShieldCheck,
  Scan,
  Tag,
  Target,
  Check,
  Lightbulb,
  Rocket,
  Loader2,
  X,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import heroArt from "../assets/niche-explorer/hero-art.png";
import cleaning from "../assets/niche-explorer/cleaning.webp";
import photography from "../assets/niche-explorer/photography.webp";
import bakery from "../assets/niche-explorer/bakery.webp";
import pet from "../assets/niche-explorer/pet.webp";
import car from "../assets/niche-explorer/car.webp";
import event from "../assets/niche-explorer/event.webp";
import tutoring from "../assets/niche-explorer/tutoring.webp";
import fitness from "../assets/niche-explorer/fitness.webp";
import beauty from "../assets/niche-explorer/beauty.webp";
import landscaping from "../assets/niche-explorer/landscaping.webp";
import foodTruck from "../assets/niche-explorer/food-truck.webp";
import marketing from "../assets/niche-explorer/marketing.webp";

const ROUTES = { create: "/business-kit-creator", demo: "/training" };
const NICHES = [
  ["Cleaning Business", cleaning, "Service", true],
  ["Photography Business", photography, "Service", true],
  ["Home Bakery Business", bakery, "Retail", true],
  ["Pet Sitting Business", pet, "Service", true],
  ["Car Detailing Business", car, "Service", true],
  ["Event Planning Business", event, "Service", true],
  ["Tutoring Business", tutoring, "Service", false],
  ["Fitness Business", fitness, "Service", false],
  ["Beauty Salon Business", beauty, "Service", false],
  ["Landscaping Business", landscaping, "Service", false],
  ["Food Truck Business", foodTruck, "Retail", false],
  ["Digital Marketing Agency", marketing, "Online", false],
];
const FILTERS = ["All Niches", "Popular", "Service", "Retail", "Online"];
const FEATURES = [
  [
    Sparkles,
    "AI Niche Idea Generator",
    "Get fresh and unique business niche ideas in seconds.",
    "#9333ea",
    "#faf6ff",
  ],
  [
    Layers3,
    "Business Niche Library",
    "Browse ready-to-use business niche categories.",
    "#087bd4",
    "#f3faff",
  ],
  [
    Box,
    "Kit Recommendations",
    "See what resources to create for each niche.",
    "#7620e8",
    "#f8f5ff",
  ],
  [
    Package,
    "Product Bundle Ideas",
    "Get complete bundle ideas with selling opportunities.",
    "#e91e86",
    "#fff6fc",
  ],
];
const INSIGHTS = [
  "Target Customer Suggestions",
  "Business Resource Suggestions",
  "Business Kit Recommendations",
  "Suggested Selling Angles",
  "Illustrative Pricing Suggestions",
  "Seasonal Business Ideas",
];
const panel =
  "min-w-0 rounded-[17px] border border-[#e8e3f5] bg-white/75 shadow-[0_4px_12px_#3e24670d]";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-[12px] border border-[#cf9aff] bg-[linear-gradient(110deg,#a53cf5,#7620e8_55%,#5b0bcf)] px-4 py-3 text-[14px] font-semibold text-white shadow-[0_3px_10px_#7620e840] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60";
const heading =
  "!m-0 !text-[19px] !font-extrabold !leading-tight !tracking-[-0.5px]";

export default function NicheExplorer() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("All Niches");
  const [search, setSearch] = useState("");
  const [prompt, setPrompt] = useState("");
  const [ideas, setIdeas] = useState([]);
  const [showGenerated, setShowGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const customRef = useRef(null);
  const libraryRef = useRef(null);
  const visible = useMemo(
    () =>
      NICHES.filter(
        ([name, , category, popular]) =>
          (filter === "All Niches" ||
            (filter === "Popular" ? popular : category === filter)) &&
          name.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [filter, search],
  );
  const create = (name) =>
    navigate(ROUTES.create, {
      state: { aiPrefill: { category: name, businessType: name } },
    });
  const focusGenerator = () => {
    customRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    inputRef.current?.focus({ preventScroll: true });
  };
  async function generate(e) {
    e.preventDefault();
    if (loading || !prompt.trim()) return;
    setError("");
    setIdeas([]);
    setShowGenerated(true);
    setLoading(true);
    requestAnimationFrame(() => {
      libraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    try {
      const { data } = await api.post("/niches/generate", {
        prompt: prompt.trim(),
      });
      const list = data?.data?.ideas ?? data?.ideas ?? data?.data;
      if (!Array.isArray(list))
        throw new Error("Unexpected response from niche generator.");
      const normalized = list
        .map((item) =>
          typeof item === "string"
            ? { title: item }
            : {
                title: item?.title || item?.name,
                description: item?.description,
              },
        )
        .filter((item) => typeof item.title === "string" && item.title.trim());
      setIdeas(normalized);
      if (!normalized.length)
        setError("No ideas returned. Try another keyword.");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err.message ||
          "Unable to generate ideas. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
      <Sidebar />
      <div className="min-w-0 md:ml-[18rem]">
        <Navbar />
        <main className="mx-auto max-w-[1800px] p-3 sm:p-4 lg:p-[18px]">
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(245px,24%)]">
            <div className="flex min-w-0 flex-col gap-4">
              <section className="relative isolate min-h-[270px] overflow-hidden rounded-[16px] border border-[#bca2ee] bg-[linear-gradient(120deg,#242477_0%,#25155d_48%,#a057ed_100%)] text-white shadow-sm">
                <img
                  src={heroArt}
                  alt="Business niche discovery illustration"
                  className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden h-full w-[83%] object-cover object-right sm:block"
                />
                <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#22176d_0%,#25155d_42%,#25155d99_59%,transparent_78%)]" />
                <div className="relative px-5 py-6 lg:px-7">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#a45af3]/40 px-3 py-1.5 text-[13px] font-semibold">
                    <Sparkles size={18} /> Niche Explorer
                  </span>
                  <h1 className="!mt-2 !mb-2 max-w-[78%] !text-[clamp(24px,2.15vw,36px)] !font-extrabold !leading-[1.18] !tracking-[-0.9px]">
                    Discover Profitable{" "}
                    <span className="text-[#ffd637]">Business Niches</span>
                  </h1>
                  <p className="max-w-[58%] text-[15px] leading-[1.45] text-white/95 max-sm:max-w-full">
                    Find business ideas, resource ideas and digital product
                    opportunities for your next winning business kit.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={focusGenerator}
                      className={primary}
                    >
                      <Sparkles size={18} /> Generate Niche Ideas
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(ROUTES.demo)}
                      className="inline-flex items-center gap-2 rounded-[12px] bg-[#f3edff] px-4 py-3 text-[14px] font-bold text-[#211244] hover:bg-white"
                    >
                      <PlayCircle size={20} /> Watch Demo
                    </button>
                  </div>
                  <div className="mt-5 flex max-w-[75%] flex-wrap gap-x-4 gap-y-2 text-[12px]">
                    {[
                      [ShieldCheck, "Business Ideas"],
                      [Scan, "Kit Recommendations"],
                      [Target, "Resource Suggestions"],
                      [Tag, "Selling Angles"],
                    ].map(([Icon, label]) => (
                      <span key={label} className="flex items-center gap-1.5">
                        <Icon size={17} />
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
              <section className="grid grid-cols-2 gap-3 min-[1500px]:grid-cols-4">
                {FEATURES.map(([Icon, title, desc, color, bg]) => (
                  <button
                    type="button"
                    key={title}
                    onClick={
                      title === FEATURES[0][1]
                        ? focusGenerator
                        : () =>
                            libraryRef.current?.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            })
                    }
                    className="flex min-w-0 items-center gap-3 rounded-[16px] border border-white p-3 text-left shadow-[0_3px_10px_#422b6b12] transition hover:-translate-y-0.5"
                    style={{ background: bg }}
                  >
                    <Icon
                      size={32}
                      strokeWidth={1.8}
                      className="shrink-0"
                      style={{ color }}
                    />
                    <span>
                      <strong className="block text-[13px] font-bold leading-tight">
                        {title}
                      </strong>
                      <span className="mt-1 block text-[12px] leading-snug text-[#625b80]">
                        {desc}
                      </span>
                    </span>
                  </button>
                ))}
              </section>
              <section
                ref={libraryRef}
                className={`${panel} scroll-mt-20 p-3 sm:p-4`}
              >
                {showGenerated ? (
                  <>
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <Sparkles size={30} className="shrink-0 text-[#8620ed]" />
                        <div>
                          <h2 className={heading}>AI Generated Niche Ideas</h2>
                          <p className="mt-1 text-[13px] text-[#625b80]">
                            {loading ? "Finding business ideas for your keyword..." : `${ideas.length} niche ideas generated`}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => { setShowGenerated(false); setIdeas([]); setError(""); }}
                        className="inline-flex items-center gap-2 rounded-full border border-[#e2d7f5] bg-white px-4 py-2 text-[13px] font-semibold text-[#7620e8] transition hover:bg-[#f0e6ff] disabled:opacity-50"
                      >
                        <X size={16} /> Browse All Niches
                      </button>
                    </div>
                    <div aria-busy={loading} aria-live="polite">
                      {loading ? (
                        <div role="status" className="flex min-h-[320px] flex-col items-center justify-center rounded-[15px] border border-[#e9dff8] bg-gradient-to-b from-[#faf7ff] to-[#f1eaff] px-4 py-10 text-center">
                          <div className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-white shadow-[0_5px_25px_#7620e822]">
                            <Loader2 size={42} className="animate-spin text-[#8620ed]" />
                          </div>
                          <h3 className="!m-0 !text-[20px] !font-bold">Generating Niche Ideas...</h3>
                          <p className="mt-2 max-w-[370px] text-[14px] leading-relaxed text-[#625b80]">AI is preparing business niche suggestions based on your input.</p>
                          <div aria-hidden="true" className="mt-5 flex gap-2">
                            {[0, 1, 2].map((i) => <span key={i} style={{ animationDelay: `${i * 150}ms` }} className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#a65af0]" />)}
                          </div>
                        </div>
                      ) : error ? (
                        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-[14px] text-red-700">
                          <p>{error}</p>
                          <button type="button" onClick={focusGenerator} className="mt-3 font-semibold text-[#7620e8]">Try Again</button>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3">
                          {ideas.map((idea, i) => (
                            <article key={`${idea.title}-${i}`} className="flex flex-col gap-3 rounded-[14px] border border-[#e8e3f5] bg-white p-4 shadow-sm transition hover:border-[#c7a4f1] sm:flex-row sm:items-center">
                              <div className="flex min-w-0 flex-1 items-start gap-3">
                                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#eee4ff] text-[15px] font-bold text-[#7620e8]">{String(i + 1).padStart(2, "0")}</span>
                                <div className="min-w-0 flex-1">
                                  <h3 className="!m-0 !text-[16px] !font-bold !leading-snug break-words">{idea.title}</h3>
                                  {typeof idea.description === "string" && <p className="mt-1.5 whitespace-pre-wrap break-words text-[14px] leading-relaxed text-[#625b80]">{idea.description}</p>}
                                </div>
                              </div>
                              <button type="button" onClick={() => create(idea.title)} className={`${primary} shrink-0 self-start !rounded-xl !px-3 !py-2.5 !text-[13px] sm:self-center`}>
                                Create Business Kit <ArrowRight size={16} />
                              </button>
                            </article>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Store size={30} className="shrink-0 text-[#7620e8]" />
                    <div>
                      <h2 className={heading}>Explore Business Niches</h2>
                      <p className="mt-1 max-w-[340px] text-[13px] leading-snug text-[#625b80]">
                        Choose a niche to create a complete business kit, or get
                        ideas with AI.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {FILTERS.map((item) => (
                        <button
                          type="button"
                          key={item}
                          onClick={() => setFilter(item)}
                          aria-pressed={filter === item}
                          className={`rounded-full border px-3 py-2 text-[12px] font-medium transition ${filter === item ? "border-[#b36afa] bg-gradient-to-r from-[#a23dec] to-[#7620e8] text-white shadow-sm" : "border-[#e8e3f5] bg-[#f7f5ff] hover:bg-[#eee5ff]"}`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                    <label className="flex min-w-0 items-center gap-2 rounded-full border border-[#e0daef] bg-white/60 px-3 py-2">
                      <Search size={16} className="shrink-0" />
                      <input
                        aria-label="Search niches"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search niches..."
                        className="w-[115px] bg-transparent text-[12px] outline-none"
                      />
                      {search && (
                        <button
                          type="button"
                          aria-label="Clear search"
                          onClick={() => setSearch("")}
                        >
                          <X size={14} />
                        </button>
                      )}
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 min-[1500px]:grid-cols-6">
                  {visible.map(([name, img]) => (
                    <button
                      type="button"
                      key={name}
                      onClick={() => create(name)}
                      className="group min-w-0 overflow-hidden rounded-[13px] border border-white bg-[#f9f7ff] text-left shadow-[0_3px_7px_#41236b19] transition hover:-translate-y-1 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7620e8]"
                    >
                      <img
                        src={img}
                        alt={name}
                        loading="lazy"
                        className="aspect-[1.65] w-full object-cover"
                      />
                      <div className="flex min-h-[55px] items-center gap-1 px-2.5 py-2">
                        <span className="flex-1 text-[13px] font-bold leading-[1.25]">
                          {name}
                        </span>
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#9839e9] text-white group-hover:bg-[#7020e7]">
                          <ArrowRight size={15} />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
                {!visible.length && (
                  <p className="rounded-xl border border-dashed border-[#ded3f1] py-10 text-center text-[#625b80]">
                    No matching niches. Try another search or category.
                  </p>
                )}
                  </>
                )}
              </section>
            </div>
            <aside className="flex min-w-0 flex-col gap-4 sm:grid sm:grid-cols-2 xl:flex">
              <section ref={customRef} className={`${panel} scroll-mt-20 p-4`}>
                <h2
                  className={`${heading} flex items-center gap-2 !text-[17px]`}
                >
                  <Sparkles size={26} className="shrink-0 text-[#9333ea]" />{" "}
                  Generate Custom Niche Idea
                </h2>
                <form onSubmit={generate} className="mt-4">
                  <textarea
                    ref={inputRef}
                    aria-label="Business idea or keyword"
                    required
                    maxLength={1000}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Enter a business idea, keyword or interest (e.g. eco friendly, home service)..."
                    className="h-[90px] w-full resize-y rounded-xl border border-[#e8e3f5] bg-white/80 p-3 text-[13px] leading-relaxed outline-none placeholder:text-[#625b80] focus:border-[#a65af0] focus:ring-2 focus:ring-purple-200"
                  />
                  <button
                    type="submit"
                    disabled={loading || !prompt.trim()}
                    className={`${primary} mt-3 w-full`}
                  >
                    {loading ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Sparkles size={18} />
                    )}{" "}
                    {loading ? "Generating..." : "Generate Ideas"}
                  </button>
                </form>
              </section>
              <section className={`${panel} p-4`}>
                <h2
                  className={`${heading} flex items-center gap-2 !text-[17px]`}
                >
                  <Target size={26} className="shrink-0 text-[#7620e8]" /> Niche
                  Insights for You
                </h2>
                <div className="mt-5 space-y-3">
                  {INSIGHTS.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 text-[13px]"
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#12b96c] text-white shadow-sm">
                        <Check size={15} />
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </section>
              <section className="relative overflow-hidden rounded-[17px] border border-white bg-[linear-gradient(135deg,#e8d9ff,#f3edff)] p-4 shadow-sm">
                <h2
                  className={`${heading} flex items-center gap-2 !text-[18px]`}
                >
                  <Lightbulb size={25} className="text-[#e9a123]" /> Tip
                </h2>
                <p className="relative z-10 mt-2 pr-6 text-[13px] leading-[1.5]">
                  Start with a niche you're interested in or one that solves a
                  common problem. Then create a complete business kit and
                  package it as a digital product.
                </p>
                <Rocket
                  size={48}
                  className="absolute -bottom-1 -right-1 rotate-12 fill-purple-100 text-[#913de5]"
                />
              </section>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
