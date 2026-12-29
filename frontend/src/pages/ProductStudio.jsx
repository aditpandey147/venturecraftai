import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Layers3,
  Wand2,
  Box,
  Megaphone,
  Tag,
  Download,
  Plus,
  PlayCircle,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  Folder,
  Zap,
  Star,
  Rocket,
  Ellipsis,
  X,
  FileText, CalendarDays, Bot, LayoutTemplate,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { productTypes } from "./studioProductTypes";
import hero from "../assets/product-studio/hero.webp";
import bundle from "../assets/product-studio/bundle.svg";
import printable from "../assets/product-studio/printable.svg";
import plr from "../assets/product-studio/plr.svg";
import organizer from "../assets/product-studio/organizer.svg";
import kids from "../assets/product-studio/kids.svg";
import marketing from "../assets/product-studio/marketing.svg";
import coursePack from "../assets/product-studio/course-pack.svg";
import promo from "../assets/product-studio/promo.svg";

import creator0 from "../assets/product-studio/creator-ebook.webp";
import creator1 from "../assets/product-studio/creator-guide.webp";
import creator2 from "../assets/product-studio/creator-workbook.webp";
import creator3 from "../assets/product-studio/creator-planner.webp";
import creator4 from "../assets/product-studio/creator-checklists.webp";
import creator5 from "../assets/product-studio/creator-spreadsheets.webp";
import creator6 from "../assets/product-studio/creator-templates.webp";
import creator7 from "../assets/product-studio/creator-prompt-packs.webp";
import creator8 from "../assets/product-studio/creator-mini-courses.webp";
import creator9 from "../assets/product-studio/creator-challenges.webp";
import creator10 from "../assets/product-studio/creator-worksheets.webp";

const creatorImages = {
  "ebook": creator0,
  "guide": creator1,
  "workbook": creator2,
  "planner": creator3,
  "checklists": creator4,
  "spreadsheets": creator5,
  "templates": creator6,
  "prompt-packs": creator7,
  "mini-courses": creator8,
  "challenges": creator9,
  "worksheets": creator10,
};

const tools = [
  ...productTypes.map(([id, label, Icon], i) => [ `${label} Creator`, Icon, id, ["#8620ed", "#1689e9", "#e83e99", "#13ad70", "#f5a524"][i % 5] ]),
];
const shortcuts = [
  ["Digital Product Creator", Wand2, "#a02cf1", "ebook"],
  ["Workbooks", FileText, "#5021e4", "workbook"],
  ["Planners", CalendarDays, "#9223dc", "planner"],
  ["Prompt Packs", Bot, "#b623e7", "prompt-packs"],
  ["Templates", LayoutTemplate, "#b521e5", "templates"],
  ["Pack & Export", Download, "#13ad70", "export"],
];
const templates = [
  ["Printable Worksheet", printable, "worksheets"],
  ["PLR Ebook", plr, "ebook"],
  ["Planner & Organizer", organizer, "planner"],
  ["Learning Activity Workbook", kids, "workbook"],
];
const examples = [
  ["Business Planner", organizer, null, "planner"],
  ["Activity Workbook", kids, null, "workbook"],
  ["Ebook Template", plr, null, "ebook"],
  ["Marketing Prompt Pack", marketing, null, "prompt-packs"],
  ["Course Material", coursePack, null, "mini-courses"],
];
const panel =
  "min-w-0 rounded-[17px] border border-[#e8e1f5] bg-white/75 p-3.5 shadow-[0_3px_10px_#5133800d]";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#d59aff] bg-gradient-to-r from-[#a737f2] to-[#7015e4] px-5 py-2.5 text-[14px] font-bold text-white shadow-[0_3px_10px_#7720d640] transition hover:brightness-110 disabled:opacity-50";
const secondary =
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#e8e0f5] bg-white/80 px-3 py-2 text-[13px] font-semibold text-[#6620ce] shadow-sm transition hover:bg-[#eee4ff]";
const resolve = (p) => {
  if (!p || typeof p !== "string") return "";
  try {
    const base = new URL(api.defaults.baseURL || "/api", window.location.origin);
    const url = new URL(p, base.origin);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
};
const number = (v) => (v == null ? "—" : Number(v).toLocaleString());
function Heading({
  icon: Icon,
  title,
  description,
  children,
  color = "#8123e4",
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-3">
        <Icon size={28} style={{ color }} className="shrink-0" />
        <div>
          <h2 className="!m-0 !text-[21px] !font-extrabold !leading-tight !tracking-[-.35px]">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-[13px] leading-snug text-[#514768]">
              {description}
            </p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}
export default function ProductStudio() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [dialog, setDialog] = useState(null);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    api.get("/studio-products", { signal: controller.signal }).then(({data}) => {
      if (data?.success === false) throw Error(data.message);
      const rows = data?.data ?? data;
      if (!Array.isArray(rows)) throw Error("Unexpected product list response.");
      if (active) setProducts(rows);
    }).catch(() => { if (active) setLoadError("Unable to load saved products."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, []);
  useEffect(() => {
    if (!dialog) return;
    const close = (e) => { if (e.key === "Escape") setDialog(null); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [dialog]);
  function open(type) {
    if (productTypes.some(([id]) => id === type)) navigate(`/product-studio/create/${type}`);
  }
  function library(kind) {
    if (kind === "products") navigate("/my-projects");
    else setDialog({kind});
  }
  const recent = products.length
    ? products
        .slice(0, 5)
        .map((p) => [
          p.title || p.name || "Untitled product",
          resolve(p.coverImage || p.imageUrl || p.thumbnail) || bundle,
          p,
        ])
    : examples;
  const metrics = [
    [
      "Products",
      !loadError ? products.length : null,
      Layers3,
      "#9b23e9",
      "#f7edff",
    ],
    ["Completed", loadError ? null : products.filter(p => p.status === "completed").length, Box, "#1689e9", "#eef6ff"],
    ["Generating", loadError ? null : products.filter(p => p.status === "generating").length, Download, "#10b96d", "#eafbf3"],
  ];
  return (
    <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
      <Sidebar />
      <div className="min-w-0 md:ml-[18rem]">
        <Navbar />
        <main className="mx-auto max-w-[1800px] p-3 sm:p-4 lg:p-[16px]">
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(245px,24%)]">
            <div className="flex min-w-0 flex-col gap-3">
              <section className="relative isolate overflow-hidden rounded-[17px] bg-[#180c61] text-white shadow-sm">
                <img
                  src={hero}
                  alt="Digital product bundle, ebook, templates and worksheets"
                  className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-right"
                />
                <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#180b58]/95 via-[#180b58]/55 to-transparent sm:from-[#180b58]/35" />
                <div className="relative flex min-h-[265px] flex-col justify-center px-5 py-5 sm:max-w-[67%] lg:px-7">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#9450f0]/60 px-4 py-1.5 text-[14px] font-semibold">
                      <Layers3 size={21} /> Product Studio
                    </span>
                  </div>
                  <h1 className="!my-2 !text-[clamp(27px,2.1vw,38px)] !font-extrabold !leading-[1.15] !tracking-[-.6px] !text-white">
                    Create, Package &amp; Sell{" "}
                    <span className="text-[#ffdc39]">Digital Products</span>
                  </h1>
                  <p className="max-w-[560px] text-[15px] leading-relaxed">
                    Turn your ideas into high-value digital products, product
                    bundles, mockups and marketing assets with AI.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[13px]">
                    {[
                      "Create Products",
                      "Create Workbooks",
                      "Create Mockups",
                      "Marketing Ready",
                    ].map((t) => (
                      <span key={t} className="flex items-center gap-1.5">
                        <CheckCircle2 size={18} className="text-[#d7a8ff]" />
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      className={primary}
                      onClick={() => library("tools")}
                    >
                      <Plus size={20} /> Create New Product
                    </button>
                    <button
                      onClick={() => navigate("/training")}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#f3edff] px-5 py-2.5 text-[14px] font-bold text-[#211244] hover:bg-white"
                    >
                      <PlayCircle size={20} /> Watch Demo
                    </button>
                  </div>
                </div>
              </section>
              <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 min-[1500px]:grid-cols-6">
                {shortcuts.map(([label, Icon, color, type]) => (
                  <button
                    key={label}
                    onClick={() =>
                      type === "export" ? library("products") : open(type)
                    }
                    className="flex min-h-[57px] min-w-0 items-center gap-2 rounded-xl border border-[#e8e0f5] bg-white/75 p-2.5 text-left text-[13px] font-semibold leading-tight shadow-sm transition hover:bg-[#eee4ff]"
                  >
                    <Icon size={26} style={{ color }} className="shrink-0" />
                    <span className="flex-1">{label}</span>
                    <ChevronRight
                      size={17}
                      className="shrink-0 rounded-full bg-[#8e24e9] text-white"
                    />
                  </button>
                ))}
              </section>
              <section className={panel}>
                <Heading
                  icon={Zap}
                  title="Create a Digital Product"
                  description="Choose what you want to create and generate in minutes."
                >
                  <button
                    className={secondary}
                    onClick={() => library("tools")}
                  >
                    View All Tools <ArrowRight size={15} />
                  </button>
                </Heading>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 min-[1500px]:grid-cols-6">
                  {tools.map(([label, Icon, id, color]) => (
                    <button
                      key={label}
                      onClick={() => open(id)}
                      className="group min-w-0 overflow-hidden rounded-xl border border-[#e8e1f5] bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="aspect-[2.1] w-full grid place-items-center overflow-hidden bg-[#f5f1fd]">
                        {creatorImages[id] ? (
                          <img src={creatorImages[id]} alt={label} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        ) : (
                          <Icon size={39} strokeWidth={1.7} style={{ color }} />
                        )}
                      </div>
                      <div className="flex min-h-[48px] items-center gap-1 px-2.5 py-2">
                        <strong className="flex-1 text-[13px] leading-tight">
                          {label}
                        </strong>
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#8a18e5] text-white group-hover:bg-[#6211bd]">
                          <ArrowRight size={13} />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
              <section className={panel}>
                <Heading
                  icon={Folder}
                  title="Recent Products"
                  description={
                    products.length
                      ? "Your latest created products and bundles."
                      : loadError ||
                        "Sample products — create your own to get started."
                  }
                >
                  <button
                    className={secondary}
                    onClick={() => library("products")}
                  >
                    View All Products <ArrowRight size={15} />
                  </button>
                </Heading>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 min-[1500px]:grid-cols-5">
                  {loading
                    ? Array.from({ length: 5 }, (_, i) => (
                        <div
                          key={i}
                          className="h-28 animate-pulse rounded-xl bg-purple-100"
                        />
                      ))
                    : recent.map(([label, src, p, type], i) => (
                        <button
                          key={p?._id || i}
                          onClick={() => p ? navigate("/my-projects") : open(type)}
                          className="min-w-0 overflow-hidden rounded-xl border border-[#e7e0f4] bg-white text-left shadow-sm transition hover:shadow-md"
                        >
                          <img
                            src={src}
                            alt={label}
                            className="aspect-[2.2] w-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = bundle;
                            }}
                          />
                          <div className="flex items-center gap-1 p-2.5">
                            <div className="min-w-0 flex-1">
                              <strong className="block truncate text-[13px]">
                                {label}
                              </strong>
                              <p className="mt-1 truncate text-[12px] text-[#625b80]">
                                {p
                                  ? (p.itemCount != null
                                      ? `${p.itemCount} items · `
                                      : "") +
                                    (p.createdAt
                                      ? new Date(
                                          p.createdAt,
                                        ).toLocaleDateString()
                                      : "Saved product")
                                  : "Sample product"}
                              </p>
                            </div>
                            <Ellipsis size={17} className="shrink-0" />
                          </div>
                        </button>
                      ))}
                </div>
              </section>
            </div>
            <aside className="flex min-w-0 flex-col gap-3">
              <section className={panel}>
                <Heading
                  icon={Layers3}
                  title="Product Studio Overview"
                  description="Your product creation activity"
                />
                <div className="grid grid-cols-3 gap-2">
                  {metrics.map(([label, value, Icon, color, bg]) => (
                    <div
                      key={label}
                      className="flex min-w-0 flex-wrap items-center justify-center gap-2 rounded-xl border border-white px-1 py-3 shadow-sm"
                      style={{ background: bg }}
                    >
                      <Icon size={27} style={{ color }} />
                      <div>
                        <strong className="block text-[23px] font-extrabold leading-none">
                          {loading ? "…" : number(value)}
                        </strong>
                        <span className="text-[11px]">{label}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <section className={panel}>
                <Heading
                  icon={Star}
                  color="#f5ac22"
                  title="Popular Product Templates"
                  description="Product ideas you can customize."
                />
                <div className="space-y-2">
                  {templates.map(([label, src, type]) => (
                    <button
                      key={label}
                      onClick={() => open(type)}
                      className="flex w-full items-center gap-3 overflow-hidden rounded-xl border border-[#e9e3f5] bg-white/80 text-left shadow-sm hover:bg-[#f0e6ff]"
                    >
                      <img
                        src={src}
                        alt=""
                        className="h-[47px] w-[84px] shrink-0 object-cover"
                      />
                      <strong className="flex-1 text-[13px] leading-tight">
                        {label}
                      </strong>
                      <span className="mr-2 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#eee4fc] text-[#6422c5]">
                        <ChevronRight size={17} />
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  className={`${secondary} mt-3 w-full !rounded-xl`}
                  onClick={() => library("bundles")}
                >
                  Browse All Templates <ArrowRight size={16} />
                </button>
              </section>
              <section className="overflow-hidden rounded-[17px] bg-[linear-gradient(145deg,#301080,#7117ca_62%,#3c087e)] p-4 text-white shadow-sm">
                <div className="flex items-center gap-3">
                  <Rocket size={37} className="shrink-0 text-[#ffcf32]" />
                  <h2 className="!m-0 !text-[21px] !font-bold !leading-tight !text-white">
                    Turn Your Ideas Into Sellable Products
                  </h2>
                </div>
                <div className="mt-4 border-t border-white/15 pt-4 flex items-center gap-2">
                  <div className="flex-1 space-y-3 text-[13px]">
                    {[
                      "Create hot digital products",
                      "Create high-value digital resources",
                      "Generate stunning mockups",
                      "Get marketing materials",
                      "Export & start selling",
                    ].map((t) => (
                      <div key={t} className="flex items-center gap-2">
                        <CheckCircle2
                          size={20}
                          className="shrink-0 text-[#ffdf42]"
                        />
                        {t}
                      </div>
                    ))}
                  </div>
                  <img
                    src={promo}
                    alt="Digital Product Bundle"
                    className="w-[35%] object-contain"
                  />
                </div>
              </section>
            </aside>
          </div>
        </main>
      </div>
      {dialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#130a31]/65 p-4 backdrop-blur-sm"
          onClick={() => setDialog(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={dialog.type || "Product library"}
            className="max-h-[90dvh] w-full max-w-[650px] overflow-y-auto rounded-2xl border border-[#e5ddf5] bg-[#faf9ff] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="!m-0 !text-[23px] !font-bold">
                {dialog.type ||
                  {
                    tools: "Choose a Product Creator",
                    bundles: "Product Templates",
                    products: "Product Library",
                  }[dialog.kind]}
              </h2>
              <button
                aria-label="Close"
                onClick={() => setDialog(null)}
                className="rounded-lg p-2 hover:bg-purple-100"
              >
                <X size={22} />
              </button>
            </div>
            {(dialog.kind === "tools" || dialog.kind === "bundles") && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {dialog.kind === "tools" ? tools.map(([label, Icon, id, color]) => (
                  <button key={id} onClick={() => open(id)} className="overflow-hidden rounded-xl border border-purple-100 bg-white text-left hover:shadow-md">
                    <div className="grid aspect-[2.1] w-full place-items-center overflow-hidden bg-[#f5f1fd]">
                      {creatorImages[id] ? <img src={creatorImages[id]} alt={label} loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <Icon size={36} style={{color}} />}
                    </div>
                    <p className="p-2.5 text-[14px] font-semibold">{label}</p>
                  </button>
                )) : templates.map(([label, src, type]) => (
                  <button key={label} onClick={() => open(type)} className="overflow-hidden rounded-xl border border-purple-100 bg-white text-left hover:shadow-md">
                    <img src={src} alt="" className="aspect-[1.6] w-full object-contain" />
                    <p className="p-2.5 text-[14px] font-semibold">{label}</p>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
