import React, { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import toast from "react-hot-toast";
import {
  BriefcaseBusiness,
  Sparkles,
  CheckCircle2,
  Layers3,
  Tag,
  Globe,
  Users,
  GraduationCap,
  Palette,
  BookOpen,
  FileText,
  Workflow,
  ClipboardList,
  LayoutGrid,
  Settings,
  Megaphone,
  BadgeCheck,
  Image as ImageIcon,
  Box,
  Star,
  Zap,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Plus,
  Check,
  Target,
  FolderOpen,
  Loader2,
  PlayCircle,
} from "lucide-react";
import hero from "../assets/business-kit/hero.webp";
import cleaning from "../assets/business-kit/cleaning.webp";
import photography from "../assets/business-kit/photography.webp";
import bakery from "../assets/business-kit/bakery.webp";
import pet from "../assets/business-kit/pet.webp";

const panel =
  "min-w-0 rounded-[18px] border border-[#e8e3f5] bg-white/75 shadow-[0_4px_12px_#5133800d]";
const field =
  "h-[46px] w-full rounded-[10px] border border-[#dcd5ee] bg-white/90 px-4 text-[15px] text-[#15102d] outline-none shadow-sm focus:border-[#9c51ed] focus:ring-2 focus:ring-purple-200";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(110deg,#aa39f5,#6710db)] px-5 py-3 text-[14px] font-bold text-white shadow-[0_3px_9px_#7a22dc40] transition hover:brightness-110 disabled:opacity-50";
const secondary =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[#e5ddf5] bg-white/80 px-4 py-2 text-[14px] font-semibold text-[#6422c5] shadow-sm hover:bg-[#f1e8ff]";
const resources = [
  ["Startup Guide", BookOpen, "#861af0", "document"],
  ["Business Plan", FileText, "#16b95f", "document"],
  ["Startup Roadmap", Workflow, "#c032ed", "document"],
  ["Equipment Checklist", ClipboardList, "#fa8b22", "document"],
  ["Service Catalogue", LayoutGrid, "#a224ed", "document"],
  ["Pricing Guide", Tag, "#ec31ba", "document"],
  ["Business Forms", FileText, "#11a9d0", "document"],
  ["Operational Docs", Settings, "#f59b12", "document"],
  ["Marketing Plan", Megaphone, "#ec348a", "document"],
  ["Branding Assets", BadgeCheck, "#8f19e9", "design"],
  ["Marketing Designs", ImageIcon, "#342de0", "design"],
];
const templates = [
  [
    "Cleaning Business Starter Kit",
    "Cleaning Business",
    "Home & Local Services",
    cleaning,
  ],
  [
    "Photography Business Kit",
    "Photography Business",
    "Creative Services",
    photography,
  ],
  ["Home Bakery Business Kit", "Home Bakery", "Food & Beverage", bakery],
  ["Pet Sitting Business Kit", "Pet Sitting", "Home & Local Services", pet],
];
const steps = [
  ["Business Details", "Set up your business"],
  ["Select Resources", "Choose what to generate"],
  ["Customize", "Review & edit"],
  ["Generate Kit", "Create & save"],
];
const categories = [
  "Home & Local Services",
  "Creative Services",
  "Food & Beverage",
  "Health & Fitness",
  "Education",
  "Retail",
  "Online Business",
  "Professional Services",
  "Other",
];
const fields = [
  [
    "name",
    "Business Name / Niche",
    BriefcaseBusiness,
    null,
    "e.g. Cleaning Business",
    true,
  ],
  ["category", "Business Category", Tag, categories, "Select category", true],
  [
    "country",
    "Target Country",
    Globe,
    [
      "United States",
      "United Kingdom",
      "Canada",
      "Australia",
      "India",
      "Other",
    ],
    "",
    true,
  ],
  [
    "audience",
    "Target Audience",
    Users,
    null,
    "e.g. Homeowners, Small Business",
    true,
  ],
  [
    "experience",
    "Business Experience Level",
    GraduationCap,
    ["Beginner", "Intermediate", "Advanced"],
  ],
  [
    "model",
    "Business Model",
    Layers3,
    [
      "Service Based",
      "Product Based",
      "Digital Products",
      "Subscription",
      "Hybrid",
    ],
  ],
  [
    "language",
    "Language",
    Globe,
    ["English", "Spanish", "French", "German", "Hindi", "Bengali"],
  ],
  [
    "style",
    "Design Style",
    Palette,
    [
      "Modern & Professional",
      "Minimalist",
      "Luxury",
      "Creative & Colorful",
      "Corporate",
      "Classic",
    ],
  ],
];
function resultPercent(progress, total) {
  // Last unit is saving the kit to MongoDB, not an estimated timer.
  return Math.floor(
    (100 *
      (progress.completed.length + (progress.phase === "complete" ? 1 : 0))) /
      (total + 1),
  );
}
function Heading({ icon: Icon, title, description, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-3">
        <Icon size={29} className="shrink-0 text-[#8123df]" />
        <div>
          <h2 className="!m-0 !text-[21px] !font-extrabold !leading-tight !tracking-[-.4px]">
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
export default function BusinessKitCreator() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state?.aiPrefill || {};
  const [form, setForm] = useState({
    name: prefill.businessType || prefill.category || "",
    category: categories.includes(prefill.category) ? prefill.category : "",
    country: "United States",
    audience: prefill.audience || "",
    experience: "Beginner",
    model: "Service Based",
    language: "English",
    style: "Modern & Professional",
    colors: ["#8615ed", "#288af0", "#f34cb1", "#ffd04e", "#34bd79"],
  });
  const [selected, setSelected] = useState(resources.map((r) => r[0]));
  const [step, setStep] = useState(1);
  const wizardRef = useRef(null);
  const busyRef = useRef(false);
  const go = (next) => {
    setStep(next);
    requestAnimationFrame(() =>
      wizardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };
  const [notes, setNotes] = useState(prefill.notes || "");
  const [loading, setLoading] = useState(false);
  const [pollError, setPollError] = useState(false);
  const [progress, setProgress] = useState({
    completed: [],
    current: null,
    phase: "generating",
  });
  const percent = resultPercent(progress, selected.length);

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setResult(null);
  };
  const validateDetails = () => {
    if (
      !form.name.trim() ||
      !form.category ||
      !form.audience.trim() ||
      !form.country
    ) {
      toast.error("Please complete the required business details.");
      go(1);
      return false;
    }
    return true;
  };
  const validate = () => {
    if (!validateDetails()) return false;
    if (!selected.length) {
      toast.error("Select at least one resource.");
      go(2);
      return false;
    }
    return true;
  };
  const next = (target) => {
    if (busyRef.current) return;
    if (target === 2 && !validateDetails()) return;
    if (target === 3 && !validate()) return;
    go(target);
  };
  const chooseTemplate = (t) => {
    if (busyRef.current) return;
    setForm((p) => ({ ...p, name: t[1], category: t[2] }));
    setResult(null);
    setError("");
    go(1);
  };
  const toggle = (name) => {
    setResult(null);
    setSelected((p) =>
      p.includes(name) ? p.filter((x) => x !== name) : [...p, name],
    );
  };
  const generate = async () => {
    if (busyRef.current || !validate()) return;
    busyRef.current = true;

    setLoading(true);
    setError("");
    setResult(null);
    go(4);
    const progressId = Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (x) => x.toString(16).padStart(2, "0"),
    ).join("");
    setPollError(false);
    setProgress({ completed: [], current: null, phase: "generating" });
    let stopped = false;
    let timer;
    const poll = async () => {
      try {
        const { data } = await api.get(
          `/business-kits/progress/${progressId}`,
          { timeout: 10000 },
        );
        if (!stopped && data?.data && Array.isArray(data.data.completed)) {
          setPollError(false);
          setProgress({
            ...data.data,
            phase: data.data.phase === "complete" ? "saving" : data.data.phase,
          });
        }
      } catch {
        if (!stopped) setPollError(true);
      } finally {
        if (!stopped) timer = setTimeout(poll, 1000);
      }
    };
    timer = setTimeout(poll, 500);
    try {
      const { data } = await api.post(
        "/business-kits/generate",
        {
          ...form,
          resources: selected,
          notes,
          progressId,
        },
        { timeout: 1800000 },
      );
      if (data?.success === false)
        throw new Error(data.message || "Generation failed");
      const kit = data?.data ?? data;
      if (
        !kit?._id ||
        !Array.isArray(kit.assets) ||
        kit.assets.length !== selected.length ||
        selected.some(
          (name) =>
            !kit.assets.some(
              (asset) =>
                asset.name === name &&
                (asset.type === "document"
                  ? Boolean(asset.content)
                  : asset.type === "design" && Boolean(asset.imageUrl)),
            ),
        )
      )
        throw new Error(
          "Backend returned an incomplete kit. Check BusinessKit model and controller.",
        );
      setProgress({
        completed: selected.slice(),
        current: null,
        phase: "complete",
      });
      setResult(kit);
    } catch (e) {
      setError(
        e.response?.data?.message || e.message || "Unable to generate kit.",
      );
    } finally {
      stopped = true;
      clearTimeout(timer);
      busyRef.current = false;
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
      <Sidebar />
      <div className="min-w-0 md:ml-[18rem]">
        <Navbar />
        <main className="mx-auto max-w-[1800px] text-[15px] p-3 sm:p-4 lg:p-[18px]">
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(245px,24%)]">
            <div className="flex min-w-0 flex-col gap-3">
              <section
                className="relative isolate overflow-hidden rounded-[16px] bg-[#1b0d65] text-white min-h-[265px]"
                style={{
                  backgroundImage: `url(${hero})`,
                  backgroundSize: "cover",
                  backgroundPosition: "right center",
                }}
              >
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#180b58]/95 via-[#180b58]/45 to-transparent" />
                <div className="relative px-5 py-5 sm:max-w-[60%] lg:px-7">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#9a54ed]/50 px-4 py-1.5 text-[14px] font-semibold">
                    <BriefcaseBusiness size={20} /> Business Kit Creator
                  </span>
                  <h1 className="!my-2 !text-[clamp(27px,2.3vw,38px)] !font-extrabold !leading-[1.15] !tracking-[-.6px]">
                    Create a Complete
                    <span className="block text-[#ffda45]">Business Kit</span>
                  </h1>
                  <p className="text-[15px] leading-relaxed sm:text-[16px]">
                    Generate business plans, documents, checklists, financial
                    tools, branding assets, marketing materials and more — all
                    in one place.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => go(1)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d69aff] bg-gradient-to-r from-[#aa39f5] to-[#6710db] px-4 py-2.5 text-[14px] font-semibold text-white shadow-[0_0_12px_#b65aff66] transition hover:brightness-110 disabled:opacity-50"
                    >
                      <Plus size={18} /> Create Business Kit
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/training")}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f3edff] px-4 py-2.5 text-[14px] font-semibold text-[#211244] transition hover:bg-white"
                    >
                      <PlayCircle size={18} /> Watch Demo
                    </button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[13px]">
                    {[
                      "All-in-One Creation",
                      "Customizable Assets",
                      "Ready-to-Sell Kits",
                    ].map((t) => (
                      <span key={t} className="flex items-center gap-1.5">
                        <CheckCircle2 size={19} className="text-[#d6aaff]" />
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
              <div
                className="grid scroll-mt-24 grid-cols-2 gap-2 lg:grid-cols-4"
                aria-label="Creation steps"
                ref={wizardRef}
              >
                {steps.map(([title, subtitle], i) => (
                  <button
                    type="button"
                    key={title}
                    disabled={loading || i + 1 > step}
                    aria-current={step === i + 1 ? "step" : undefined}
                    onClick={() => go(i + 1)}
                    className={`flex min-w-0 items-center gap-2 rounded-[18px] border px-3 py-2.5 text-left transition ${step === i + 1 ? "border-[#a45cf5] bg-gradient-to-r from-[#a958f5] to-[#6710d9] text-white shadow-md" : "border-[#e2dcf1] bg-white/80 hover:bg-[#f0e6ff]"}`}
                  >
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[21px] font-bold ${step === i + 1 ? "bg-white text-[#6522d0]" : "bg-[#eae5f6]"}`}
                    >
                      {step > i + 1 ? <Check size={20} /> : i + 1}
                    </span>
                    <span className="min-w-0">
                      <strong className="block text-[14px] leading-tight">
                        {title}
                      </strong>
                      <span className="block text-[12px] leading-tight opacity-90">
                        {subtitle}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              {step === 1 && (
                <section
                  id="business-details"
                  className={`${panel} p-4 scroll-mt-24`}
                >
                  <Heading
                    icon={Sparkles}
                    title="Business Details"
                    description="Tell us about your business and we'll create a complete business kit for you."
                  >
                    <button
                      type="button"
                      className={secondary}
                      onClick={() =>
                        document
                          .getElementById("kit-templates")
                          ?.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          })
                      }
                    >
                      <Layers3 size={19} /> Use a Template
                    </button>
                  </Heading>
                  <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2 min-[1600px]:grid-cols-3">
                    {fields
                      .slice(0, 6)
                      .map(
                        ([
                          key,
                          label,
                          Icon,
                          options,
                          placeholder,
                          required,
                        ]) => (
                          <label key={key} className="block min-w-0">
                            <span className="mb-2 flex items-center gap-2 text-[14px] font-semibold">
                              <Icon size={17} className="text-[#7224ca]" />
                              {label}
                              {required && (
                                <span className="text-red-500">*</span>
                              )}
                            </span>
                            {options ? (
                              <select
                                className={field}
                                value={form[key]}
                                onChange={(e) => update(key, e.target.value)}
                                required={required}
                              >
                                {placeholder && (
                                  <option value="">{placeholder}</option>
                                )}
                                {options.map((o) => (
                                  <option key={o}>{o}</option>
                                ))}
                              </select>
                            ) : (
                              <input
                                className={field}
                                value={form[key]}
                                placeholder={placeholder}
                                onChange={(e) => update(key, e.target.value)}
                                required={required}
                              />
                            )}
                          </label>
                        ),
                      )}
                  </div>
                  <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-[#ebe5f5] pt-4">
                    <button
                      type="button"
                      className={secondary}
                      onClick={() => navigate("/niche-explorer")}
                    >
                      <ArrowLeft size={16} /> Back to Niches
                    </button>
                    <button
                      type="button"
                      className={primary}
                      onClick={() => next(2)}
                    >
                      Next: Select Resources <ArrowRight size={17} />
                    </button>
                  </div>
                </section>
              )}
              {step === 2 && (
                <>
                  <section className={`${panel} p-4`}>
                    <Heading
                      icon={Palette}
                      title="Kit Preferences"
                      description="Choose the language, visual style and brand colors for your resources."
                    />
                    <div className="grid gap-5 sm:grid-cols-2 min-[1600px]:grid-cols-3">
                      {fields.slice(6).map(([key, label, Icon, options]) => (
                        <label key={key} className="block min-w-0">
                          <span className="mb-2 flex items-center gap-2 text-[14px] font-semibold">
                            <Icon size={17} className="text-[#7224ca]" />
                            {label}
                          </span>
                          <select
                            className={field}
                            value={form[key]}
                            onChange={(e) => update(key, e.target.value)}
                          >
                            {options.map((o) => (
                              <option key={o}>{o}</option>
                            ))}
                          </select>
                        </label>
                      ))}
                      <div>
                        <div className="mb-2 flex items-center gap-2 text-[14px] font-semibold">
                          <Palette size={17} className="text-[#7224ca]" />
                          Brand Colors{" "}
                          <span className="font-normal">(Optional)</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {form.colors.map((c, i) => (
                            <input
                              key={i}
                              type="color"
                              aria-label={`Brand color ${i + 1}`}
                              value={c}
                              onChange={(e) =>
                                update(
                                  "colors",
                                  form.colors.map((v, j) =>
                                    j === i ? e.target.value : v,
                                  ),
                                )
                              }
                              className="h-[38px] w-[40px] cursor-pointer rounded-lg border-0 bg-transparent p-0"
                            />
                          ))}
                          {form.colors.length < 8 && (
                            <button
                              type="button"
                              aria-label="Add brand color"
                              className="grid h-[38px] w-[40px] place-items-center rounded-lg border border-[#ddd4ef] bg-white"
                              onClick={() =>
                                update("colors", [...form.colors, "#7620e8"])
                              }
                            >
                              <Plus size={17} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <label className="mt-5 block text-[15px] font-semibold">
                      Additional instructions (optional)
                      <textarea
                        maxLength={3000}
                        value={notes}
                        onChange={(e) => {
                          setNotes(e.target.value);
                          setResult(null);
                        }}
                        className="mt-2 min-h-[110px] w-full rounded-xl border border-[#dcd5ee] bg-white p-4 text-[15px] outline-none focus:border-purple-500"
                        placeholder="e.g. Include a beginner-friendly launch checklist and realistic pricing examples."
                      />
                      <span className="block text-right text-[12px] font-normal text-[#625b80]">
                        {notes.length}/3000
                      </span>
                    </label>
                  </section>
                  <section className={`${panel} p-4`}>
                    <Heading
                      icon={Layers3}
                      title="Select Resources to Generate"
                      description="Choose the resources you want in your business kit."
                    >
                      <label className="flex cursor-pointer items-center gap-2 text-[14px] font-medium">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[#8420ea]"
                          checked={selected.length === resources.length}
                          onChange={(e) => {
                            setResult(null);
                            setSelected(
                              e.target.checked
                                ? resources.map((r) => r[0])
                                : [],
                            );
                          }}
                        />
                        Select All
                      </label>
                    </Heading>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 min-[1550px]:grid-cols-6">
                      {resources.map(([name, Icon, color]) => (
                        <button
                          type="button"
                          key={name}
                          aria-pressed={selected.includes(name)}
                          onClick={() => toggle(name)}
                          className={`relative flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center text-[12px] font-semibold shadow-sm transition hover:border-[#a56af2] ${selected.includes(name) ? "border-[#dcd2f3] bg-[#fbf9ff]" : "border-[#e6e0f0] bg-white/50 opacity-70"}`}
                        >
                          <span
                            className={`absolute right-2 top-2 grid h-4 w-4 place-items-center rounded ${selected.includes(name) ? "bg-[#8620ed] text-white" : "border border-[#cec3e5]"}`}
                          >
                            {selected.includes(name) && <Check size={11} />}
                          </span>
                          <Icon size={25} style={{ color }} />
                          <span>{name}</span>
                        </button>
                      ))}
                    </div>
                    <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-[#ebe5f5] pt-3">
                      <button
                        type="button"
                        className={secondary}
                        onClick={() => go(1)}
                      >
                        <ArrowLeft size={16} /> Back
                      </button>
                      <button
                        type="button"
                        className={primary}
                        onClick={() => next(3)}
                      >
                        Review Business Kit <ArrowRight size={17} />
                      </button>
                    </div>
                  </section>
                </>
              )}
              {step === 3 && (
                <section className={`${panel} p-5`}>
                  <Heading
                    icon={Palette}
                    title="Customize Your Business Kit"
                    description="Review your details and add any specific instructions."
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    {fields.map(([key, label]) => (
                      <div
                        key={key}
                        className="rounded-xl border border-[#e8e0f4] bg-white p-3"
                      >
                        <p className="text-[12px] text-[#625b80]">{label}</p>
                        <p className="font-semibold">{form[key] || "—"}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 font-semibold">
                    Selected resources ({selected.length})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selected.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-[#eee3ff] px-3 py-1 text-[13px] text-[#6422c5]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl border border-[#e8e0f4] bg-white p-3">
                    <p className="text-[13px] font-semibold">Brand colors</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {form.colors.map((c, i) => (
                        <span
                          key={i}
                          title={c}
                          className="h-7 w-7 rounded-lg border border-black/10"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-[13px] font-semibold">
                      Additional instructions
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-[14px] text-[#625b80]">
                      {notes || "None"}
                    </p>
                  </div>
                  <p className="mt-3 text-[13px] text-[#625b80]">
                    Review your choices before starting AI generation. Creating
                    multiple resources may take several minutes.
                  </p>
                  <div className="mt-4 flex justify-between gap-2">
                    <button className={secondary} onClick={() => go(2)}>
                      <ArrowLeft size={16} /> Back
                    </button>
                    <button className={primary} onClick={generate}>
                      <Sparkles size={18} /> Generate Business Kit
                    </button>
                  </div>
                </section>
              )}
              {step === 4 && (
                <section className={`${panel} p-5`}>
                  <Heading
                    icon={Box}
                    title="Generate Kit"
                    description="Create your selected business resources."
                  />
                  {loading ? (
                    <div className="space-y-5 rounded-2xl border border-[#e8e0f4] bg-white p-5">
                      <div
                        role="status"
                        className="flex flex-col items-center gap-3 text-center"
                      >
                        <Loader2
                          size={42}
                          className="animate-spin text-purple-600"
                        />
                        <strong className="text-[19px]">
                          {progress.phase === "saving"
                            ? "Saving your business kit..."
                            : "Generating your business kit..."}
                        </strong>
                        <p className="text-[14px] text-[#625b80]">
                          {progress.completed.length} of {selected.length}{" "}
                          resources generated
                        </p>
                      </div>
                      <div className="flex justify-between text-[15px] font-semibold">
                        <span>Generation progress</span>
                        <span className="text-[#7620e8]">{percent}%</span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label="Kit generation"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                        className="h-3 overflow-hidden rounded-full bg-[#eee5ff]"
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#aa39f5] to-[#6710db] transition-[width] duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="space-y-2">
                        {selected.map((name) => {
                          const done = progress.completed.includes(name);
                          const active = progress.current === name;
                          return (
                            <div
                              key={name}
                              className="flex items-center gap-3 rounded-xl border border-[#e8e0f4] px-3 py-3 text-[14px]"
                            >
                              {done ? (
                                <CheckCircle2
                                  size={21}
                                  className="text-green-600"
                                />
                              ) : active ? (
                                <Loader2
                                  size={21}
                                  className="animate-spin text-purple-600"
                                />
                              ) : (
                                <span className="h-5 w-5 rounded-full border-2 border-[#ddd3ee]" />
                              )}
                              <span className="flex-1 font-medium">{name}</span>
                              <span
                                className={
                                  done
                                    ? "text-green-700"
                                    : active
                                      ? "text-purple-700"
                                      : "text-[#625b80]"
                                }
                              >
                                {done
                                  ? "Completed"
                                  : active
                                    ? "Generating..."
                                    : "Pending"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      {pollError && (
                        <p
                          role="status"
                          className="text-center text-[13px] text-amber-700"
                        >
                          Live progress unavailable. Retrying connection;
                          generation may still be running.
                        </p>
                      )}
                      <p className="text-center text-[13px] text-[#625b80]">
                        Keep this page open while your resources are created.
                      </p>
                    </div>
                  ) : error ? (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
                    >
                      {error}
                    </div>
                  ) : result ? (
                    <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-2xl border border-[#e8e0f4] bg-white px-5 py-10 text-center">
                      <style>{`@keyframes vc-success-pop {0%{transform:scale(.3);opacity:0}65%{transform:scale(1.12);opacity:1}100%{transform:scale(1);opacity:1}} @keyframes vc-success-draw {from{stroke-dashoffset:36}to{stroke-dashoffset:0}} @media(prefers-reduced-motion:reduce){.vc-success-pop,.vc-success-draw{animation:none!important;stroke-dashoffset:0!important}}`}</style>
                      <div
                        role="status"
                        className="flex flex-col items-center gap-3"
                      >
                        <div
                          className="vc-success-pop grid h-24 w-24 place-items-center rounded-full bg-green-100 text-green-600"
                          style={{
                            animation: "vc-success-pop .65s ease-out both",
                          }}
                        >
                          <svg
                            width="64"
                            height="64"
                            viewBox="0 0 64 64"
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
                              className="vc-success-draw"
                              d="M18 32 L28 42 L46 23"
                              stroke="currentColor"
                              strokeWidth="4.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeDasharray="36"
                              style={{
                                animation:
                                  "vc-success-draw .55s .25s ease-out both",
                              }}
                            />
                          </svg>
                        </div>
                        <h3 className="!m-0 !text-[24px] font-bold text-green-700">
                          Business Kit Created Successfully!
                        </h3>
                        <p className="max-w-md text-[15px] text-[#625b80]">
                          Your business kit has been saved. Open My Projects to
                          view and download your resources.
                        </p>
                      </div>
                      <button
                        type="button"
                        className={`${primary} mt-2 px-7`}
                        onClick={() => navigate("/my-projects")}
                      >
                        <FolderOpen size={19} /> Go to My Projects{" "}
                        <ArrowRight size={17} />
                      </button>
                    </div>
                  ) : (
                    <p className="py-4">Your kit is ready to be requested.</p>
                  )}
                  {!result && (
                    <div className="mt-4 flex justify-between gap-2">
                      <button
                        disabled={loading}
                        className={secondary}
                        onClick={() => go(3)}
                      >
                        <ArrowLeft size={16} /> Back
                      </button>
                      {!loading && !result && (
                        <button className={primary} onClick={generate}>
                          {error ? "Try Again" : "Generate Kit"}{" "}
                          <ArrowRight size={16} />
                        </button>
                      )}
                    </div>
                  )}
                </section>
              )}
            </div>
            <aside className="flex min-w-0 flex-col gap-3">
              <section className={`${panel} p-4`}>
                <Heading
                  icon={Box}
                  title="Your Business Kit"
                  description="A complete, ready-to-sell business package"
                />
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ["Documents", "document", FileText, "#8723dc"],
                    ["Designs", "design", ImageIcon, "#176bdc"],
                  ].map(([label, type, Icon, color]) => (
                    <div
                      key={type}
                      className="flex min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[#e9e3f5] bg-white/60 px-1 py-3 shadow-sm"
                    >
                      <Icon size={25} style={{ color }} className="shrink-0" />
                      <div>
                        <strong className="block text-[23px] leading-none">
                          {
                            resources.filter(
                              (r) => r[3] === type && selected.includes(r[0]),
                            ).length
                          }
                        </strong>
                        <span className="text-[11px]">{label}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <section id="kit-templates" className={`${panel} p-4`}>
                <Heading
                  icon={Star}
                  title="Popular Kit Templates"
                  description="Use a ready template and customize it."
                />
                <div className="space-y-2">
                  {templates.map((t) => (
                    <button
                      key={t[0]}
                      disabled={loading}
                      onClick={() => chooseTemplate(t)}
                      className="flex w-full items-center gap-3 overflow-hidden rounded-xl border border-[#e9e3f5] bg-white/80 text-left shadow-sm hover:bg-[#f0e6ff]"
                    >
                      <img
                        src={t[3]}
                        alt=""
                        className="h-[43px] w-[82px] shrink-0 object-cover"
                      />
                      <span className="flex-1 text-[13px] font-semibold leading-tight">
                        {t[0]}
                      </span>
                      <span className="mr-2 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#eee4fc] text-[#6422c5]">
                        <ChevronRight size={17} />
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  className={`${secondary} mt-3 w-full !rounded-xl`}
                  onClick={() => navigate("/template-library")}
                  disabled={loading}
                >
                  View All Templates <ArrowRight size={16} />
                </button>
              </section>
              <section className={`${panel} p-4`}>
                <Heading icon={Zap} title="How It Works">
                  <Target size={37} className="text-[#8620ec]" />
                </Heading>
                <div className="space-y-3">
                  {[
                    "Enter your business details and preferences",
                    "Choose kit preferences and resources",
                    "Review and customize your selections",
                    "Generate, save and export your kit",
                  ].map((t, i) => (
                    <div
                      key={t}
                      className="flex items-center gap-3 text-[14px] leading-snug"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#bd5af3] to-[#7617df] font-bold text-white">
                        {i + 1}
                      </span>
                      {t}
                    </div>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
