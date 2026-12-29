import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import heroArt from "../assets/venturecraft-dashboard/hero-art.png";
import bundleArt from "../assets/venturecraft-dashboard/bundle-art.png";
import cleaningImg from "../assets/venturecraft-dashboard/cleaning.webp";
import photographyImg from "../assets/venturecraft-dashboard/photography.webp";
import bakeryImg from "../assets/venturecraft-dashboard/bakery.webp";
import petImg from "../assets/venturecraft-dashboard/pet.webp";
import carImg from "../assets/venturecraft-dashboard/car.webp";
import eventImg from "../assets/venturecraft-dashboard/event.webp";
import tutoringImg from "../assets/venturecraft-dashboard/tutoring.webp";
import fitnessImg from "../assets/venturecraft-dashboard/fitness.webp";
import {
  BriefcaseBusiness,
  Layers3,
  Download,
  Users,
  Sparkles,
  Plus,
  PlayCircle,
  Check,
  CheckCircle2,
  Circle,
  Zap,
  Folder,
  ArrowRight,
  ChevronRight,
  Target,
  Lightbulb,
  Ellipsis,
} from "lucide-react";

// Existing routes from the supplied application. Change these when the new studios are wired.
const ROUTES = {
  create: "/business-kit-creator",
  niches: "/niche-explorer",
  projects: "/my-creations",
  templates: "/template-library",
  bundles: "/product-studio",
  demo: "/training",
};

const SERVER = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";
const NICHES = [
  ["Cleaning", cleaningImg, "#e9f5ff"],
  ["Photography", photographyImg, "#e9eaff"],
  ["Home Bakery", bakeryImg, "#f6e8fa"],
  ["Pet Sitting", petImg, "#e7f6e9"],
  ["Car Detailing", carImg, "#eee8fc"],
  ["Event Planning", eventImg, "#f8e9f4"],
  ["Tutoring", tutoringImg, "#fff0ed"],
  ["Fitness", fitnessImg, "#f0e3ff"],
];
const STEPS = [
  "Create your first business kit",
  "Generate branding assets",
  "Build a product bundle",
  "Create selling materials",
  "Export and publish",
];
const panel =
  "min-w-0 rounded-[18px] border border-[#e8e3f5] bg-white/70 shadow-[0_3px_12px_#3e246709]";
const linkStyle =
  "inline-flex shrink-0 items-center justify-center gap-1 rounded-full border border-[#eee9fa] bg-white/80 px-3 py-2 text-[12px] font-semibold text-[#6422c5] shadow-sm transition hover:bg-[#eee5ff]";
const imageUrl = (p) =>
  !p
    ? ""
    : /^(https?:|data:|blob:)/i.test(p)
      ? p
      : `${SERVER}${p.startsWith("/") ? "" : "/"}${p}`;
const number = (v) => (v == null ? "—" : Number(v).toLocaleString());
function Cover({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <div className={`relative overflow-hidden bg-[#eee7fc] ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="grid h-full place-items-center text-[#9065db]">
          <Folder size={32} />
        </div>
      )}
    </div>
  );
}
export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null),
    [projects, setProjects] = useState([]),
    [loading, setLoading] = useState(true),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    (async () => {
      const [s, p] = await Promise.allSettled([
        api.get("/business-kits/stats"),
        api.get("/business-kits"),
      ]);
      if (!active) return;
      const raw = p.status === "fulfilled" ? p.value.data?.data : null;
      const list = Array.isArray(raw) ? raw : [];
      const st = s.status === "fulfilled" ? s.value.data?.data : null;
      setProjects(list);
      setStats(st || null);
      setFailed(!Array.isArray(raw));
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);
  const go = (path) => navigate(path);
  const create = (niche) =>
    navigate(
      ROUTES.create,
      niche
        ? { state: { aiPrefill: { category: niche, businessType: niche } } }
        : undefined,
    );
  const completed = projects.filter((p) => (p.status === "completed" || Array.isArray(p.assets)));
  const active = projects.filter((p) =>
    [
      "draft",
      "pending",
      "in-progress",
      "in_progress",
      "processing",
      "generating",
      "active",
    ].includes(p.status),
  );
  // Unknown metrics remain unavailable rather than displaying invented numbers.
  const metrics = [
    {
      label: "Business Kits",
      value:
        stats?.totalBusinessKits ??
        stats?.totalProducts ??
        (!failed ? projects.length : null),
      icon: BriefcaseBusiness,
      color: "#7025cf",
      bg: "#eee0ff",
      card: "#f9f5ff",
      route: ROUTES.projects,
    },
    {
      label: "Assets Generated",
      value: stats?.assetsGenerated ?? stats?.totalAssets,
      icon: Layers3,
      color: "#0875ce",
      bg: "#dff2ff",
      card: "#f2fbff",
      route: ROUTES.projects,
    },
    {
      label: "Exports",
      value: stats?.totalExports ?? stats?.totalDownloads,
      icon: Download,
      color: "#009b73",
      bg: "#d9f9ed",
      card: "#f2fcf8",
      route: ROUTES.projects,
    },
    {
      label: "Active Projects",
      value: stats?.activeProjects ?? (!failed ? active.length : null),
      icon: Users,
      color: "#f18422",
      bg: "#ffecd9",
      card: "#fff7f2",
      route: ROUTES.projects,
    },
  ];
  const progress = [
    (metrics[0].value ?? 0) > 0,
    (stats?.brandingAssets ?? 0) > 0,
    (stats?.bundlesCreated ?? 0) > 0,
    (stats?.sellingMaterials ?? 0) > 0,
    (metrics[2].value ?? 0) > 0,
  ];
  const count = progress.filter(Boolean).length;
  const recent = [...projects]
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt || 0) -
        new Date(a.updatedAt || a.createdAt || 0),
    )
    .slice(0, 4);
  return (
    <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
      <Sidebar />
      <div className="min-w-0 md:ml-[18rem]">
        <Navbar />
        <main className="mx-auto max-w-[1800px] p-3 sm:p-4 lg:p-[18px]">
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(245px,24%)]">
            <div className="flex min-w-0 flex-col gap-4">
              <section className="relative isolate min-h-[270px] overflow-hidden rounded-[16px] border border-[#bca2ee] bg-[linear-gradient(125deg,#242477_0%,#25155d_48%,#a057ed_100%)] text-white shadow-sm">
                <img
                  src={heroArt}
                  alt="Cleaning business starter kit mockup"
                  className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden h-full w-[64%] object-cover object-center sm:block"
                />
                <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#201660]/95 via-[#251561]/85 to-transparent" />
                <div className="relative px-5 py-6 sm:w-[64%] lg:px-7">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#a45af3]/40 px-3 py-1.5 text-[13px] font-semibold">
                    <Sparkles size={18} /> AI Business Kit Creator
                  </span>
                  <h1 className="!mt-2 !mb-2 !text-[clamp(26px,2.2vw,38px)] !font-extrabold !leading-[1.15] !tracking-[-1px]">
                    Create. Package. Launch.{" "}
                    <span className="text-[#ffd637]">Sell.</span>
                  </h1>
                  <p className="max-w-[480px] text-[15px] leading-[1.45] text-white/95">
                    Turn any business idea into a complete, ready-to-sell
                    business kit with the power of AI.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() => create()}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#d69aff] bg-gradient-to-r from-[#a53cf5] to-[#7020e7] px-4 py-3 text-[13px] font-bold shadow-[0_0_12px_#b65aff80] hover:brightness-110"
                    >
                      <Plus size={19} /> Create New Business Kit
                    </button>
                    <button
                      onClick={() => go(ROUTES.demo)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#f3edff] px-4 py-3 text-[13px] font-bold text-[#211244] hover:bg-white"
                    >
                      <PlayCircle size={19} /> Watch Demo
                    </button>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[12px]">
                    {[
                      "Business Guides",
                      "Templates & Documents",
                      "Marketing Assets",
                    ].map((t) => (
                      <span key={t} className="flex items-center gap-1.5">
                        <CheckCircle2 size={17} className="text-[#d2a5ff]" />
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
              <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {metrics.map(
                  ({ label, value, icon: Icon, color, bg, card, route }) => (
                    <button
                      key={label}
                      onClick={() => go(route)}
                      className="flex min-w-0 items-center gap-3 rounded-[16px] border border-white px-3 py-3 text-left shadow-[0_3px_10px_#422b6b10] transition hover:-translate-y-0.5"
                      style={{ background: card }}
                    >
                      <span
                        className="grid h-12 w-12 shrink-0 place-items-center rounded-full"
                        style={{ background: bg, color }}
                      >
                        <Icon size={26} />
                      </span>
                      <span className="min-w-0">
                        <strong className="block text-[24px] font-extrabold leading-tight">
                          {loading ? "…" : number(value)}
                        </strong>
                        <span className="block text-[12px] leading-tight">
                          {label}
                        </span>
                      </span>
                    </button>
                  ),
                )}
              </section>
              <section className={`${panel} p-3 sm:p-4`}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <Zap
                      className="shrink-0 fill-[#8529ed] text-[#8529ed]"
                      size={26}
                    />
                    <div>
                      <h2 className="!m-0 !text-[20px] !font-extrabold !leading-tight">
                        Quick Create a Business Kit
                      </h2>
                      <p className="mt-1 text-[12px] text-[#625b80]">
                        Choose a popular business niche and generate a complete
                        kit in minutes.
                      </p>
                    </div>
                  </div>
                  <button
                    className={linkStyle}
                    onClick={() => go(ROUTES.niches)}
                  >
                    View All Niches <ArrowRight size={14} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 min-[1500px]:grid-cols-8">
                  {NICHES.map(([name, img, bg]) => (
                    <button
                      key={name}
                      onClick={() => create(name)}
                      className="group relative min-w-0 overflow-hidden rounded-xl border border-white text-left shadow-[0_2px_5px_#41236b18] transition hover:-translate-y-1 hover:shadow-md"
                      style={{ background: bg }}
                    >
                      <Cover
                        src={img}
                        alt={`${name} business`}
                        className="aspect-[1.5]"
                      />
                      <div className="relative min-h-[55px] px-2 py-2 pr-5 text-[12px] font-semibold leading-[1.3]">
                        {name}
                        <br />
                        Business
                        <span className="absolute bottom-2 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#9d69e4] text-white group-hover:bg-[#7020e7]">
                          <ChevronRight size={13} />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
              <section className={`${panel} p-3 sm:p-4`}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Folder size={28} className="text-[#6422c5]" />
                    <div>
                      <h2 className="!m-0 !text-[20px] !font-extrabold !leading-tight">
                        Recent Projects
                      </h2>
                      <p className="mt-1 text-[12px] text-[#625b80]">
                        Continue working on your business kits
                      </p>
                    </div>
                  </div>
                  <button
                    className={linkStyle}
                    onClick={() => go(ROUTES.projects)}
                  >
                    View All Projects <ArrowRight size={14} />
                  </button>
                </div>
                {loading ? (
                  <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-32 animate-pulse rounded-xl bg-[#eee8fa]"
                      />
                    ))}
                  </div>
                ) : recent.length ? (
                  <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                    {recent.map((p, i) => (
                      <article
                        key={p._id || i}
                        className="overflow-hidden rounded-xl border border-[#e8e3f5] bg-white shadow-sm"
                      >
                        <button
                          onClick={() => go(ROUTES.projects)}
                          className="relative block w-full text-left"
                        >
                          <Cover
                            src={imageUrl(
                              p.imageUrl || p.coverImage || p.thumbnail,
                            )}
                            alt={p.title || p.name || "Business kit"}
                            className="h-[78px]"
                          />
                          <span
                            className={`absolute right-2 top-2 rounded-full px-2 py-1 text-[10px] font-semibold ${(p.status === "completed" || Array.isArray(p.assets)) ? "bg-[#d5f8e9] text-[#126044]" : "bg-[#f1e4ff] text-[#6521a9]"}`}
                          >
                            {(p.status === "completed" || Array.isArray(p.assets))
                              ? "Completed"
                              : p.status || "Draft"}
                          </span>
                        </button>
                        <div className="flex items-center gap-1 p-2.5">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-bold">
                              {p.title || p.name || "Untitled project"}
                            </p>
                            <p className="mt-1 truncate text-[11px] text-[#625b80]">
                              {(p.assetCount ?? p.assets?.length) != null
                                ? `${p.assetCount ?? p.assets?.length} Assets · `
                                : ""}
                              {p.updatedAt || p.createdAt
                                ? new Date(
                                    p.updatedAt || p.createdAt,
                                  ).toLocaleDateString()
                                : ""}
                            </p>
                          </div>
                          <button
                            aria-label="View project"
                            onClick={() => go(ROUTES.projects)}
                            className="text-[#625b80]"
                          >
                            <Ellipsis size={18} />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#d9caef] py-7 text-center text-[#625b80]">
                    <Folder className="mx-auto mb-2 text-[#9664d7]" size={28} />
                    <p>
                      {failed
                        ? "Unable to load projects."
                        : "No projects yet. Create your first business kit."}
                    </p>
                    <button
                      onClick={() =>
                        failed ? window.location.reload() : create()
                      }
                      className="mt-3 font-semibold text-[#7620e8]"
                    >
                      {failed ? "Retry" : "Create Business Kit"} →
                    </button>
                  </div>
                )}
              </section>
            </div>
            <aside className="flex min-w-0 flex-col gap-4 sm:grid sm:grid-cols-2 xl:flex">
              <section className={`${panel} p-4`}>
                <h2 className="!m-0 flex items-center gap-2 !text-[18px] !font-extrabold">
                  <Target size={23} className="text-[#7020e7]" /> Your Progress
                </h2>
                <p className="mt-1 text-[13px]">
                  {loading
                    ? "Loading progress…"
                    : `${count} of 5 setup steps confirmed`}
                </p>
                <div className="my-3 flex items-center gap-2">
                  <div
                    role="progressbar"
                    aria-label="Setup progress"
                    aria-valuenow={count * 20}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-3 flex-1 overflow-hidden rounded-full bg-[#dfd9f3]"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#8f36ef] to-[#6b0bda]"
                      style={{ width: `${count * 20}%` }}
                    />
                  </div>
                  <span className="text-[12px]">{count * 20}%</span>
                </div>
                <div className="mt-4 flex flex-col gap-3">
                  {STEPS.map((t, i) => (
                    <div
                      key={t}
                      className="flex items-center gap-3 text-[13px]"
                    >
                      {progress[i] ? (
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#12ae61] text-white">
                          <Check size={15} />
                        </span>
                      ) : (
                        <Circle size={24} className="shrink-0 text-[#d4cbe7]" />
                      )}
                      {t}
                    </div>
                  ))}
                </div>
              </section>
              <section className={`${panel} p-4`}>
                <h2 className="!m-0 flex items-center gap-2 !text-[18px] !font-extrabold">
                  <Lightbulb size={24} className="text-[#e9a123]" /> Today’s Tip
                </h2>
                <div className="mt-2 flex items-center gap-3">
                  <p className="flex-1 text-[13px] leading-snug">
                    Try the Niche Explorer to find high-demand business ideas
                    and ready-to-sell kit opportunities.
                  </p>
                  <button
                    aria-label="Open Niche Explorer"
                    onClick={() => go(ROUTES.niches)}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#bba1ef] bg-[#eee5ff] text-[#6422c5] hover:bg-[#ddcbff]"
                  >
                    <ArrowRight size={18} />
                  </button>
                </div>
              </section>
              <section className="overflow-hidden rounded-[16px] border border-[#a981ef] bg-[linear-gradient(145deg,#281568,#6421b4_60%,#2c116b)] text-white shadow-sm">
                <img
                  src={bundleArt}
                  alt="Complete business kit bundle"
                  className="w-full object-cover h-[230px]"
                />
                <div className="space-y-3 p-4 text-[13px] font-medium">
                  {[
                    "Business Plan & Guides",
                    "Editable Templates",
                    "Branding & Marketing Assets",
                    "Commercial Use Rights",
                  ].map((t) => (
                    <div key={t} className="flex items-center gap-2">
                      <CheckCircle2
                        size={21}
                        className="shrink-0 text-[#ffe05a]"
                      />
                      {t}
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => go(ROUTES.bundles)}
                  className="mx-4 mb-4 flex w-[calc(100%-2rem)] items-center justify-center gap-2 rounded-lg bg-white/15 py-2 text-[12px] font-semibold hover:bg-white/25"
                >
                  Explore Business Bundles <ArrowRight size={14} />
                </button>
              </section>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
