import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Palette,
  Plus,
  PlayCircle,
  CheckCircle2,
  Gem,
  Contact,
  Image as ImageIcon,
  BookOpen,
  Megaphone,
  Layers3,
  Sparkles,
  Wand2,
  FileText,
  Box,
  List,
  Share2,
  Pencil,
  Folder,
  ArrowRight,
  ChevronRight,
  BriefcaseBusiness,
  RefreshCw,
  X,
  Download,
  Loader2,
  Settings2,
} from "lucide-react";
import toast from "react-hot-toast";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import hero from "../assets/design-studio/hero.webp";
import logo from "../assets/design-studio/logo.webp";
import card from "../assets/design-studio/card.webp";
import flyer from "../assets/design-studio/flyer.webp";
import brochure from "../assets/design-studio/brochure.webp";
import cover from "../assets/design-studio/cover.webp";
import price from "../assets/design-studio/price.webp";
import social from "../assets/design-studio/social.webp";
import template from "../assets/design-studio/template.webp";
import promo from "../assets/design-studio/promo.webp";

const panel =
  "min-w-0 rounded-[18px] border border-[#e5e0f5] bg-white/75 p-4 shadow-[0_4px_12px_#51338010]";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#a83cf4] to-[#6810d9] px-5 py-3 text-[14px] font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-50";
const secondary =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[#e4daf5] bg-white/80 px-4 py-2 text-[13px] font-semibold text-[#6422c5] shadow-sm hover:bg-[#f0e5ff]";
const input =
  "w-full rounded-xl border border-[#ddd4ef] bg-white px-3 py-2.5 text-[14px] outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200";
const shortcuts = [
  ["Logo Generator", Gem, "#8123eb", "AI Logo Studio"],
  ["Business Card Designer", Contact, "#ed249d", "Business Stationery"],
  ["Flyer / Poster", ImageIcon, "#1879e6", "Marketing Designs"],
  ["Brochure Designer", BookOpen, "#9426e8", "Marketing Designs"],
  ["Social Media Designs", Megaphone, "#c126e8", "Social Media Kit"],
  ["Business Kit Cover", Layers3, "#8620ed", "Product Covers"],
];
const tools = [
  ["AI Logo Studio", "Create unique logos", Wand2, "#8520ed"],
  ["Brand Identity Kit", "Complete branding assets", Layers3, "#6321e8"],
  ["Marketing Designs", "Flyers, posters, banners", Megaphone, "#f28a17"],
  ["Business Stationery", "Cards, letterhead, invoices", FileText, "#b124df"],
  ["Product Covers", "Ebook & bundle covers", Box, "#8123eb"],
  ["Service Menu", "Service list & price menus", List, "#f28a17"],
  ["Social Media Kit", "Posts, banners & ads", Share2, "#8123eb"],
  ["Custom Design", "Design from scratch", Pencil, "#1779e9"],
];
const examples = [
  ["Cleaning Logo", logo, "AI Logo Studio"],
  ["Business Card", card, "Business Stationery"],
  ["Flyer Design", flyer, "Marketing Designs"],
  ["Brochure", brochure, "Marketing Designs"],
  ["Kit Cover", cover, "Product Covers"],
];
const templates = [
  ["Cleaning Services", template, "Marketing Designs"],
  ["Service Price List", price, "Service Menu"],
  ["Social Media Poster", social, "Social Media Kit"],
];
const imageSettings = [
  {
    key: "style",
    label: "Design Style",
    options: [
      "Auto",
      "Modern & Professional",
      "Minimalist",
      "Luxury",
      "Creative & Colorful",
      "Photorealistic",
      "Flat Vector",
      "3D Illustration",
      "Vintage",
    ],
  },
  {
    key: "quality",
    label: "Visual Finish",
    options: ["Standard", "Premium", "Ultra Polished"],
  },
  {
    key: "lighting",
    label: "Lighting",
    options: [
      "Auto",
      "Soft Studio",
      "Natural Daylight",
      "Cinematic",
      "High Contrast",
    ],
  },
  {
    key: "detail",
    label: "Detail Level",
    options: ["Balanced", "Clean & Simple", "Highly Detailed"],
  },
  {
    key: "background",
    label: "Background",
    options: [
      "Auto",
      "Solid White",
      "Solid Color",
      "Gradient",
      "Studio Backdrop",
    ],
  },
  {
    key: "composition",
    label: "Composition",
    options: ["Auto", "Centered", "Symmetrical", "Editorial", "Minimal Layout"],
  },
];
const defaultImageSettings = Object.fromEntries(
  imageSettings.map((s) => [s.key, s.options[0]]),
);
const defaults = ["#8620ed", "#2389ee", "#ffcb27", "#36ba70"];
const server = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";
const resolve = (p) =>
  !p
    ? ""
    : /^(https?:|data:|blob:)/i.test(p)
      ? p
      : `${server.replace(/\/$/, "")}/${p.replace(/^\//, "")}`;
function Heading({ icon: Icon, title, description, children }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-3">
        <Icon size={28} className="shrink-0 text-[#7922dd]" />
        <div>
          <h2 className="!m-0 !text-[20px] !font-extrabold !leading-tight !tracking-[-0.3px]">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-[14px] leading-snug text-[#514768]">
              {description}
            </p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}
export default function AIDesignStudio() {
  const navigate = useNavigate();
  const prefill = useLocation().state?.aiPrefill || {};
  const [projects, setProjects] = useState([]),
    [projectId, setProjectId] = useState(""),
    [projectPicker, setProjectPicker] = useState(false),
    [projectError, setProjectError] = useState(false);
  const [designs, setDesigns] = useState([]),
    [modal, setModal] = useState(()=>tools.some(t=>t[0]===prefill.designType)?prefill.designType:null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [prompt, setPrompt] = useState(prefill.prompt || ""),
    [format, setFormat] = useState(prefill.aspectRatio || "1:1"),
    [brand, setBrand] = useState(""),
    [colors, setColors] = useState(defaults),
    [preview, setPreview] = useState(null),
    [library, setLibrary] = useState(false);
  const [settings, setSettings] = useState(defaultImageSettings);
  const [negativePrompt, setNegativePrompt] = useState("");
  const [success, setSuccess] = useState(false);
  const generationLock = useRef(false);
  const mounted = useRef(false);
  const toolRef = useRef(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => navigate("/my-projects"), 1600);
    return () => clearTimeout(timer);
  }, [success, navigate]);
  useEffect(() => {
    if (!busy && !success) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [busy, success]);
  const selectedProject = projects.find(
    (p) => String(p._id || p.id) === projectId,
  );
  useEffect(() => {
    let active = true;
    api
      .get("/business-kits")
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.data;
        if (Array.isArray(list)) setProjects(list);
        else setProjectError(true);
      })
      .catch(() => {
        if (active) setProjectError(true);
      });
    api
      .get("/designs")
      .then(({ data }) => {
        if (active) {
          const list = data?.data ?? data;
          if (Array.isArray(list)) setDesigns(list);
        }
      })
      .catch(() => toast.error("Unable to load saved designs."));
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!modal && !preview && !projectPicker && !library) return;
    const close = (e) => {
      if (e.key === "Escape" && !busy && !success) {
        setModal(null);
        setPreview(null);
        setProjectPicker(false);
        setLibrary(false);
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [modal, preview, projectPicker, library, busy, success]);
  function openTool(type, sample = "") {
    setModal(type);
    setPrompt(sample);
    setError("");
    setPreview(null);
    setLibrary(false);
    setBrand(selectedProject?.title || selectedProject?.name || "");
  }
  function selectProject(id) {
    setProjectId(id);
    const p = projects.find((x) => String(x._id || x.id) === id);
    setBrand(p?.title || p?.name || "");
    setColors(
      Array.isArray(p?.colors) && p.colors.length ? p.colors : defaults,
    );
    setProjectPicker(false);
  }
  async function generate(e) {
    e.preventDefault();
    if (generationLock.current || success) return;
    generationLock.current = true;
    setBusy(true);
    setError("");
    try {
      const preferences = imageSettings
        .filter(({ key, options }) => settings[key] !== options[0])
        .map(({ key, label }) => `${label}: ${settings[key]}`);
      const enrichedPrompt = [
        prompt.trim(),
        preferences.length
          ? `Visual preferences: ${preferences.join("; ")}.`
          : "",
        negativePrompt.trim()
          ? `Avoid these visual elements: ${negativePrompt.trim()}.`
          : "",
      ]
        .filter(Boolean)
        .join("\n\n");
      const { data } = await api.post(
        "/designs/generate",
        {
          type: modal,
          prompt: enrichedPrompt,
          brandName: brand,
          aspectRatio: format,
          colors,
          projectId: projectId || null,
        },
        { timeout: 300000 },
      );
      if (data?.success === false)
        throw Error(data.message || "Generation failed");
      const item = data?.data ?? data;
      const url = item?.imageUrl || item?.url;
      if (!url || !(item?._id || item?.id))
        throw Error("The server did not return a saved design.");
      if (!mounted.current) return;
      const design = {
        ...item,
        title: item.title || modal,
        imageUrl: url,
        createdAt: item.createdAt || new Date().toISOString(),
      };
      setDesigns((old) => [design, ...old]);
      setModal(null);
      setPreview(null);
      setSuccess(true);
    } catch (e) {
      if (!mounted.current) return;
      setError(
        e.response?.data?.message || e.message || "Unable to generate design.",
      );
    } finally {
      generationLock.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  return (
    <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
      <Sidebar />
      <div className="min-w-0 md:ml-[18rem]">
        <Navbar />
        <main className="mx-auto max-w-[1800px] p-3 sm:p-4 lg:p-[18px]">
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(245px,24%)]">
            <div className="flex min-w-0 flex-col gap-3">
              <section className="relative isolate overflow-hidden rounded-[18px] bg-[#1b0d65] text-white shadow-sm">
                <img
                  src={hero}
                  alt="Cleaning service branding mockups"
                  className="absolute inset-0 -z-10 h-full w-full object-cover object-right"
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#180b58]/95 via-[#180b58]/60 to-transparent sm:from-[#180b58]/65" />
                <div className="relative min-h-[260px] px-5 py-5 sm:max-w-[66%] lg:px-7">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#9a54ed]/60 px-4 py-1.5 text-[14px] font-semibold">
                    <Palette size={20} /> AI Design Studio
                  </span>
                  <h1 className="!my-2 !text-[clamp(27px,2.2vw,38px)] !font-extrabold !leading-[1.15] !tracking-[-.5px] !text-white">
                    Create Stunning
                    <span className="block text-[#ffda45]">
                      Business Designs
                    </span>
                  </h1>
                  <p className="max-w-[550px] text-[16px] leading-relaxed text-white/95">
                    Generate professional branding assets, marketing designs,
                    print materials and business kit graphics with AI.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[13px]">
                    {[
                      "AI-Powered Designs",
                      "Editable Templates",
                      "Business Ready",
                    ].map((t) => (
                      <span key={t} className="flex items-center gap-1.5">
                        <CheckCircle2 size={18} className="text-[#d6aaff]" />
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      className={primary}
                      onClick={() => openTool("Custom Design")}
                    >
                      <Plus size={20} /> Create New Design
                    </button>
                    <button
                      className="inline-flex items-center gap-2 rounded-xl bg-[#f3edff] px-4 py-3 text-[14px] font-semibold text-[#211244] hover:bg-white"
                      onClick={() => navigate("/training")}
                    >
                      <PlayCircle size={20} /> Watch Demo
                    </button>
                  </div>
                </div>
              </section>
              <section className="grid grid-cols-2 gap-2 rounded-[18px] border border-[#e5e0f5] bg-white/75 p-2 shadow-sm sm:grid-cols-3 min-[1500px]:grid-cols-6">
                {shortcuts.map(([name, Icon, color, type]) => (
                  <button
                    key={name}
                    onClick={() => openTool(type, name)}
                    className="flex min-w-0 items-center gap-2 rounded-xl border border-[#eee8f8] bg-white/80 p-2 text-left text-[13px] font-semibold leading-tight transition hover:bg-[#efe4ff]"
                  >
                    <Icon size={25} style={{ color }} className="shrink-0" />
                    <span className="flex-1">{name}</span>
                    <ChevronRight
                      size={16}
                      className="shrink-0 rounded-full bg-[#a245ed] text-white"
                    />
                  </button>
                ))}
              </section>
              <section ref={toolRef} className={panel}>
                <Heading
                  icon={Sparkles}
                  title="Design Tools"
                  description="Choose a design tool to create professional business assets for your brand."
                />
                <div className="grid grid-cols-2 gap-2 min-[1450px]:grid-cols-4">
                  {tools.map(([name, desc, Icon, color], i) => (
                    <button
                      key={name}
                      onClick={() => openTool(name)}
                      className={`flex min-h-[68px] min-w-0 items-center gap-3 rounded-xl border p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${i === 0 ? "border-[#a966ee] bg-gradient-to-br from-[#aa39f5] to-[#5610c4] text-white" : "border-[#e5dff4] bg-white/80 hover:bg-[#f0e6ff]"}`}
                    >
                      <Icon
                        size={29}
                        className="shrink-0"
                        style={{ color: i === 0 ? "#ffdc53" : color }}
                      />
                      <span className="min-w-0">
                        <strong className="block text-[14px] leading-tight">
                          {name}
                        </strong>
                        <span className="mt-1 block text-[12px] leading-tight opacity-90">
                          {desc}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
              <section className={panel}>
                <Heading
                  icon={Folder}
                  title="Recent Designs"
                  description={
                    designs.length
                      ? "Your latest design creations."
                      : "Sample designs — create your own to get started."
                  }
                >
                  <button
                    className={secondary}
                    onClick={() => setLibrary(true)}
                  >
                    View All Designs <ArrowRight size={16} />
                  </button>
                </Heading>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 min-[1500px]:grid-cols-5">
                  {(designs.length
                    ? designs
                        .slice(0, 5)
                        .map((d) => [
                          d.title || "Untitled design",
                          resolve(d.imageUrl || d.url),
                          "",
                          d.createdAt,
                        ])
                    : examples
                  ).map(([name, src, type, date], i) => (
                    <button
                      key={`${name}-${i}`}
                      onClick={() => setPreview({ title: name, src, type })}
                      className="group min-w-0 overflow-hidden rounded-xl border border-[#e5dff4] bg-white text-left shadow-sm hover:shadow-md"
                    >
                      <div className="aspect-[1.4] overflow-hidden bg-[#eee6ff]">
                        <img
                          src={src}
                          alt={name}
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                      </div>
                      <div className="p-2.5">
                        <strong className="block truncate text-[13px]">
                          {name}
                          {date ? "" : ".png"}
                        </strong>
                        <p className="mt-1 text-[12px] text-[#625b80]">
                          {date
                            ? new Date(date).toLocaleDateString()
                            : "Sample design"}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </div>
            <aside className="flex min-w-0 flex-col gap-3">
              <section className={panel}>
                <Heading
                  icon={BriefcaseBusiness}
                  title="Current Project"
                  description={
                    selectedProject?.title ||
                    selectedProject?.name ||
                    "No project selected"
                  }
                >
                  <button
                    className={secondary}
                    onClick={() => setProjectPicker(true)}
                  >
                    <RefreshCw size={14} /> Change
                  </button>
                </Heading>
                <div className="grid grid-cols-[38%_1fr] gap-3">
                  <div className="grid min-h-[80px] place-items-center overflow-hidden rounded-xl border border-[#e8e0f4] bg-white">
                    {selectedProject?.logoUrl ? (
                      <img
                        src={resolve(selectedProject.logoUrl)}
                        alt="Project logo"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="text-center text-[11px] text-[#625b80]">
                        <img
                          src={logo}
                          alt="Sample SparkClean logo"
                          className="w-full object-contain"
                        />
                      </div>
                    )}
                  </div>
                  <div className="rounded-xl border border-[#e8e0f4] bg-white/70 p-3">
                    <strong className="text-[13px]">Brand Colors</strong>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {colors.map((c, i) => (
                        <input
                          key={i}
                          type="color"
                          aria-label={`Brand color ${i + 1}`}
                          value={c}
                          onChange={(e) =>
                            setColors((old) =>
                              old.map((v, j) => (j === i ? e.target.value : v)),
                            )
                          }
                          className="h-9 w-9 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </section>
              <section className={panel}>
                <Heading
                  icon={Layers3}
                  title="Design Templates"
                  description="Use ready-made templates and customize."
                />
                <div className="grid grid-cols-3 gap-2">
                  {templates.map(([name, src, type]) => (
                    <button
                      key={name}
                      title={name}
                      onClick={() => openTool(type, name)}
                      className="overflow-hidden rounded-xl border border-[#e6dff4] bg-white shadow-sm transition hover:-translate-y-1"
                    >
                      <img
                        src={src}
                        alt={name}
                        className="aspect-[.85] w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
                <button
                  className={`${secondary} mt-4 w-full !rounded-xl`}
                  onClick={() => setLibrary(true)}
                >
                  Browse All Templates <ArrowRight size={16} />
                </button>
              </section>
              <section className="relative isolate overflow-hidden rounded-[18px] bg-[linear-gradient(140deg,#351083,#8b24dc_60%,#39107c)] p-4 text-white shadow-sm">
                <div className="flex items-center gap-3">
                  <Wand2 size={34} className="shrink-0 text-[#ffdf42]" />
                  <h2 className="!m-0 !text-[21px] !font-bold !leading-tight !text-white">
                    Create Complete Business Branding
                  </h2>
                </div>
                <div className="mt-5 flex items-center gap-2">
                  <div className="flex-1 space-y-3 text-[13px]">
                    {[
                      "Logo, Colors & Brand Identity",
                      "Marketing & Print Designs",
                      "Editable & Downloadable",
                      "Commercial Use Rights",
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
                    alt="Business Branding Kit"
                    className="w-[29%] rounded-lg object-contain"
                  />
                </div>
                <button
                  onClick={() => openTool("Brand Identity Kit")}
                  className="mt-4 w-full rounded-xl border border-white/20 bg-white/10 py-2.5 text-[13px] font-semibold hover:bg-white/20"
                >
                  Create Branding Kit{" "}
                  <ArrowRight size={15} className="ml-1 inline" />
                </button>
              </section>
            </aside>
          </div>
        </main>
      </div>
      {(modal || preview || projectPicker || library) && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#130a31]/65 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!busy) {
              setModal(null);
              setPreview(null);
              setProjectPicker(false);
              setLibrary(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={modal || preview?.title || "Design library"}
            className="max-h-[90dvh] w-full max-w-[620px] overflow-y-auto rounded-2xl border border-[#e5ddf5] bg-[#faf9ff] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="!m-0 !text-[22px] !font-bold">
                {modal ||
                  preview?.title ||
                  (projectPicker ? "Select Project" : "Design Library")}
              </h2>
              <button
                disabled={busy}
                aria-label="Close"
                onClick={() => {
                  setModal(null);
                  setPreview(null);
                  setProjectPicker(false);
                  setLibrary(false);
                }}
                className="rounded-lg p-2 hover:bg-purple-100"
              >
                <X size={22} />
              </button>
            </div>
            {modal && (
              <form onSubmit={generate} className="space-y-4">
                <label className="block text-[14px] font-semibold">
                  Business / Brand name
                  <input
                    className={`${input} mt-1`}
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    required
                    placeholder="e.g. SparkClean"
                  />
                </label>
                <label className="block text-[14px] font-semibold">
                  Describe your design
                  <textarea
                    className={`${input} mt-1 min-h-[110px]`}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    required
                    placeholder="Describe layout, style, audience and text..."
                  />
                </label>
                <label className="block text-[14px] font-semibold">
                  Aspect ratio
                  <select
                    className={`${input} mt-1`}
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                  >
                    {["1:1", "16:9", "9:16", "4:5", "3:2"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <section className="rounded-2xl border border-[#e5ddf5] bg-white p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-[#32145c]">
                      <Settings2 size={20} className="text-[#8620ed]" /> Image
                      Settings
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      className="text-xs font-semibold text-[#7620e8] hover:underline disabled:opacity-50"
                      onClick={() => {
                        setSettings({ ...defaultImageSettings });
                        setNegativePrompt("");
                      }}
                    >
                      Reset
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {imageSettings.map(({ key, label, options }) => (
                      <label
                        key={key}
                        className="block text-[13px] font-semibold"
                      >
                        {label}
                        <select
                          disabled={busy}
                          className={`${input} mt-1`}
                          value={settings[key]}
                          onChange={(e) =>
                            setSettings((old) => ({
                              ...old,
                              [key]: e.target.value,
                            }))
                          }
                        >
                          {options.map((option) => (
                            <option key={option}>{option}</option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                  <label className="mt-3 block text-[13px] font-semibold">
                    Negative Prompt (Optional)
                    <textarea
                      disabled={busy}
                      className={`${input} mt-1 min-h-[70px]`}
                      value={negativePrompt}
                      maxLength={500}
                      onChange={(e) => setNegativePrompt(e.target.value)}
                      placeholder="e.g. clutter, blurry details, unwanted objects..."
                    />
                  </label>
                  <p className="mt-2 text-[12px] leading-relaxed text-[#625b80]">
                    These visual preferences guide the AI prompt. Image
                    resolution and model quality settings remain unchanged.
                  </p>
                </section>
                {error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-[13px] text-red-700"
                  >
                    {error}
                  </p>
                )}
                <button
                  disabled={busy}
                  className={`${primary} w-full`}
                  type="submit"
                >
                  {busy ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Sparkles size={18} />
                  )}{" "}
                  {busy ? "Generating..." : "Generate Design"}
                </button>
              </form>
            )}
            {preview && (
              <div>
                <img
                  src={preview.src}
                  alt={preview.title}
                  className="max-h-[60vh] w-full rounded-xl object-contain"
                />
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    className={secondary}
                    href={preview.src}
                    target="_blank"
                    rel="noreferrer"
                    download
                  >
                    <Download size={17} /> Open / Download
                  </a>
                  {preview.type && (
                    <button
                      className={primary}
                      onClick={() => openTool(preview.type, preview.title)}
                    >
                      Use as inspiration
                    </button>
                  )}
                </div>
              </div>
            )}
            {projectPicker && (
              <div className="space-y-2">
                {projects.map((p) => (
                  <button
                    key={p._id || p.id}
                    className={`${secondary} w-full !justify-start !rounded-xl`}
                    onClick={() => selectProject(String(p._id || p.id))}
                  >
                    {p.title || p.name || "Untitled project"}
                  </button>
                ))}
                {!projects.length && (
                  <p className="text-[14px] text-[#625b80]">
                    {projectError
                      ? "Unable to load projects."
                      : "No projects available yet."}
                  </p>
                )}
                <button
                  className={primary}
                  onClick={() => navigate("/business-kit-creator")}
                >
                  Create Business Kit
                </button>
              </div>
            )}
            {library && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  ...designs.map((d) => [
                    d.title || "Design",
                    resolve(d.imageUrl || d.url),
                    null,
                  ]),
                  ...examples,
                  ...templates,
                ].map(([name, src, type], i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setLibrary(false);
                      setPreview({ title: name, src, type });
                    }}
                    className="overflow-hidden rounded-xl border border-purple-100 bg-white text-left"
                  >
                    <img
                      src={src}
                      alt={name}
                      className="aspect-[1.3] w-full object-cover"
                    />
                    <p className="p-2 text-[13px] font-semibold">{name}</p>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
      {(busy || success) &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#160b35]/75 p-5 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={success ? "Design created" : "Generating design"}
          >
            <style>{`@keyframes vcDesignPop {0%{transform:scale(.45);opacity:0}70%{transform:scale(1.12);opacity:1}100%{transform:scale(1);opacity:1}} @keyframes vcDesignDraw {from{stroke-dashoffset:40}to{stroke-dashoffset:0}} @media(prefers-reduced-motion:reduce){.vc-design-pop,.vc-design-draw{animation:none!important}}`}</style>
            <div
              role="status"
              aria-live="polite"
              className="flex w-full max-w-[440px] flex-col items-center gap-4 rounded-[28px] border border-white/20 bg-white p-9 text-center shadow-2xl"
            >
              {success ? (
                <>
                  <div
                    className="vc-design-pop grid h-24 w-24 place-items-center rounded-full bg-green-100 text-green-600"
                    style={{ animation: "vcDesignPop .6s ease-out both" }}
                  >
                    <svg
                      viewBox="0 0 64 64"
                      width="66"
                      height="66"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="32"
                        cy="32"
                        r="27"
                        stroke="currentColor"
                        strokeWidth="3.5"
                      />
                      <path
                        className="vc-design-draw"
                        d="M18 32 L28 42 L46 23"
                        stroke="currentColor"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="40"
                        style={{ animation: "vcDesignDraw .65s ease-out both" }}
                      />
                    </svg>
                  </div>
                  <h2 className="!m-0 text-[23px] font-extrabold text-green-700">
                    Design Created Successfully!
                  </h2>
                  <p className="text-sm text-[#625b80]">
                    Your design has been saved. Redirecting to My Projects...
                  </p>
                  <button
                    type="button"
                    className={primary}
                    onClick={() => navigate("/my-projects")}
                  >
                    <Folder size={18} /> Go to My Projects{" "}
                    <ArrowRight size={17} />
                  </button>
                </>
              ) : (
                <>
                  <div className="relative grid h-24 w-24 place-items-center rounded-full bg-purple-50">
                    <div className="absolute inset-0 rounded-full border-4 border-purple-100 border-t-[#8620ed] motion-safe:animate-spin" />
                    <Sparkles
                      size={38}
                      className="text-[#8620ed] motion-safe:animate-pulse"
                    />
                  </div>
                  <h2 className="!m-0 text-[23px] font-extrabold text-[#211244]">
                    Generating Your Design...
                  </h2>
                  <p className="text-sm leading-relaxed text-[#625b80]">
                    AI is creating your image. Please keep this page open.
                  </p>
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#7620e8]">
                    <Loader2 size={17} className="motion-safe:animate-spin" />{" "}
                    Processing your request
                  </div>
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
