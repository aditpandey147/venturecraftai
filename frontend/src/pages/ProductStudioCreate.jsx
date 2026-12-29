import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Sparkles,
  FolderOpen,
  FileText,
  Image as ImageIcon,
  Megaphone,
  AlertCircle,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { productTypes, primary, panel, field } from "./studioProductTypes";
const base = "/studio-products";
const defaults = {
  title: "",
  niche: "",
  audience: "",
  problem: "",
  outcome: "",
  language: "English",
  tone: "Professional",
  authorName: "",
  brandName: "",
  length: "Medium (50-80 pages)",
};
const required = ["title", "niche", "audience", "problem", "outcome"];
const message = (e) =>
  e.response?.data?.message || e.message || "Request failed";
function unwrap(response) {
  if (response.data?.success === false)
    throw Error(response.data.message || "Request failed");
  return response.data?.data ?? response.data;
}
function milestones(type) {
  return [
    "Generate product content",
    "Generate cover, mockups and posters",
    type === "spreadsheets" ? "Create Excel file" : "Create PDF file",
    "Generate marketing kit",
    "Save finished product",
  ].map((label, i) => ({ id: i + 1, label, status: "pending" }));
}
export default function ProductStudioCreate() {
  const { type } = useParams();
  const navigate = useNavigate();
  const selected = productTypes.find((p) => p[0] === type);
  const {state} = useLocation();
  const [form, setForm] = useState(()=>({...defaults,...Object.fromEntries(Object.keys(defaults).filter(k=>typeof state?.aiPrefill?.[k]==="string").map(k=>[k,state.aiPrefill[k]]))})),
    [phase, setPhase] = useState("idle"),
    [error, setError] = useState(""),
    [progress, setProgress] = useState({
      progress: 0,
      steps: milestones(type),
      currentStepLabel: "Starting generation...",
    }),
    [connection, setConnection] = useState("");
  const lock = useRef(false),
    active = useRef(true),
    timer = useRef(null),
    redirect = useRef(null),
    controller = useRef(null),
    job = useRef(null);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      clearTimeout(timer.current);
      clearTimeout(redirect.current);
      controller.current?.abort();
    };
  }, []);
  const overlay = phase === "generating" || phase === "success";
  useEffect(() => {
    if (!overlay) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const guard = (e) => {
      if (phase === "generating") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", guard);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener("beforeunload", guard);
    };
  }, [overlay, phase]);
  function fail(text) {
    if (!active.current) return;
    clearTimeout(timer.current);
    lock.current = false;
    setPhase("idle");
    setError(text);
  }
  function poll(id) {
    let failures = 0;
    const run = async () => {
      if (!active.current) return;
      try {
        const data = unwrap(
          await api.get(`${base}/${id}/progress`, {
            timeout: 15000,
            signal: controller.current.signal,
          }),
        );
        if (!active.current) return;
        failures = 0;
        setConnection("");
        if (data.status === "failed") {
          job.current = null;
          fail(data.error || "Product generation failed.");
          return;
        }
        if (data.status === "completed") {
          const item = unwrap(
            await api.get(`${base}/${id}`, {
              timeout: 15000,
              signal: controller.current.signal,
            }),
          );
          if (!active.current) return;
          if (!(item.pdfPath || item.excelPath)) {
            job.current = null;
            fail("Product completed without a saved file.");
            return;
          }
          setProgress({
            ...data,
            progress: 100,
            steps: milestones(type).map((s) => ({ ...s, status: "completed" })),
          });
          setPhase("success");
          job.current = null;
          redirect.current = setTimeout(() => {
            if (active.current) navigate("/my-projects", { replace: true });
          }, 1800);
          return;
        }
        if (data.status === "draft") {
          fail(
            "Generation has not started. Try again to check the saved draft.",
          );
          return;
        }
        setProgress({
          progress: Math.max(0, Math.min(99, Number(data.progress) || 0)),
          steps: Array.isArray(data.steps) ? data.steps : milestones(type),
          currentStepLabel: data.currentStepLabel || "Generating product...",
        });
      } catch (e) {
        if (!active.current) return;
        failures++;
        setConnection("Connection interrupted. Retrying live progress…");
        if ([401, 403, 404].includes(e.response?.status)) {
          fail(message(e));
          return;
        }
      }
      if (active.current)
        timer.current = setTimeout(run, failures ? 4000 : 1200);
    };
    run();
  }
  async function generate(e) {
    e.preventDefault();
    if (lock.current || !selected) return;
    if (required.some((k) => !form[k].trim())) {
      setError("Complete all required fields.");
      return;
    }
    lock.current = true;
    setError("");
    setConnection("");
    setPhase("generating");
    setProgress({
      progress: 0,
      steps: milestones(type),
      currentStepLabel: "Starting generation...",
    });
    controller.current = new AbortController();
    const signal = controller.current.signal;
    try {
      if (job.current) {
        const existing = unwrap(
          await api.get(`${base}/${job.current}`, { signal }),
        );
        if (
          existing.status === "generating" ||
          existing.status === "completed"
        ) {
          poll(job.current);
          return;
        }
        if (existing.status === "failed") job.current = null;
      }
      const cooldown = unwrap(await api.get(`${base}/cooldown`, { signal }));
      if (cooldown.canGenerate === false)
        throw Error(
          `Please wait ${cooldown.remainingMinutes} minute(s) before generating another product.`,
        );
      if (!job.current) {
        const item = unwrap(
          await api.post(
            base,
            {
              ...Object.fromEntries(
                Object.entries(form).map(([k, v]) => [k, v.trim()]),
              ),
              productType: type,
            },
            { signal },
          ),
        );
        job.current = item._id || item.id;
        if (!job.current) throw Error("No product ID returned.");
      }
      try {
        unwrap(
          await api.post(
            `${base}/${job.current}/generate`,
            {},
            { signal, timeout: 20000 },
          ),
        );
      } catch (e) {
        if (!active.current) return;
        if (e.response && e.response.status === 429) throw e;
        /* Start response can be lost after the job starts. Check persisted status. */ setConnection(
          "Checking generation status…",
        );
      }
      if (active.current) poll(job.current);
    } catch (e) {
      if (active.current) fail(message(e));
    }
  }
  if (!selected)
    return (
      <div className="p-8">
        <p>Unknown product type.</p>
        <button className={primary} onClick={() => navigate("/product-studio")}>
          Back to Product Studio
        </button>
      </div>
    );
  const [, name, Icon, desc, example] = selected;
  const inputs = [
    ["title", "Product Title / Idea", example],
    ["niche", "Niche / Category", "e.g. Business, Fitness, Education"],
    ["audience", "Target Audience", "Who is this product for?"],
    ["problem", "Main Problem", "What problem does your product solve?"],
    ["outcome", "Desired Outcome", "What should customers achieve?"],
    ["authorName", "Author Name", "Your name or pen name"],
    ["brandName", "Brand Name", "Your business or brand"],
  ];
  const options = [
    [
      "language",
      "Language",
      [
        "English",
        "Spanish",
        "French",
        "German",
        "Portuguese",
        "Italian",
        "Japanese",
        "Chinese",
      ],
    ],
    [
      "tone",
      "Tone",
      [
        "Professional",
        "Casual",
        "Inspirational",
        "Educational",
        "Conversational",
        "Authoritative",
      ],
    ],
    [
      "length",
      "Content Length",
      [
        "Short (20-30 pages)",
        "Medium (50-80 pages)",
        "Long (100-150 pages)",
        "Comprehensive (200+ pages)",
      ],
    ],
  ];
  return (
    <div className="min-h-screen bg-[#f3f1fc] font-sans text-[#15102d]">
      <div inert={overlay ? true : undefined}>
        <Sidebar />
        <div className="min-w-0 md:ml-[18rem]">
          <Navbar />
          <main className="mx-auto max-w-[1500px] space-y-4 p-4 lg:p-6">
            <button
              disabled={overlay}
              onClick={() => navigate("/product-studio")}
              className="flex items-center gap-2 text-sm font-semibold text-purple-700"
            >
              <ArrowLeft size={18} /> Back to Product Studio
            </button>
            <section className="rounded-2xl bg-gradient-to-r from-[#281568] via-[#6421b4] to-[#2c116b] p-7 text-white">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl bg-white/15 p-4">
                  <Icon size={38} />
                </div>
                <div>
                  <p className="text-sm text-purple-200">
                    Product Studio / {name}
                  </p>
                  <h1 className="!my-1 !text-3xl !font-extrabold !text-white">
                    Create Your <span className="text-[#ffda45]">{name}</span>
                  </h1>
                  <p>{desc}</p>
                </div>
              </div>
            </section>
            <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
              <form onSubmit={generate} className={`${panel} space-y-5`}>
                <div>
                  <h2 className="text-xl font-bold">Product Details</h2>
                  <p className="text-sm text-[#625b80]">
                    Tell AI exactly what you want to create.
                  </p>
                </div>
                <fieldset
                  disabled={overlay}
                  className="grid gap-4 sm:grid-cols-2"
                >
                  {inputs.map(([key, label, placeholder]) => (
                    <label
                      key={key}
                      className={`block text-sm font-semibold ${["title", "problem", "outcome"].includes(key) ? "sm:col-span-2" : ""}`}
                    >
                      {label}
                      {required.includes(key) && (
                        <span className="text-red-500"> *</span>
                      )}
                      {["problem", "outcome"].includes(key) ? (
                        <textarea
                          required
                          className={`${field} min-h-[90px]`}
                          value={form[key]}
                          placeholder={placeholder}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, [key]: e.target.value }))
                          }
                        />
                      ) : (
                        <input
                          className={field}
                          required={required.includes(key)}
                          value={form[key]}
                          placeholder={placeholder}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, [key]: e.target.value }))
                          }
                        />
                      )}
                    </label>
                  ))}
                  {options
                    .filter(
                      ([key]) => key !== "length" || type !== "spreadsheets",
                    )
                    .map(([key, label, values]) => (
                      <label key={key} className="block text-sm font-semibold">
                        {label}
                        <select
                          className={field}
                          value={form[key]}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, [key]: e.target.value }))
                          }
                        >
                          {values.map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                    ))}
                </fieldset>
                {error && (
                  <div
                    role="alert"
                    className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
                  >
                    <AlertCircle size={18} />
                    {error}
                  </div>
                )}
                <div className="flex justify-end border-t border-purple-100 pt-4">
                  <button disabled={overlay} className={primary} type="submit">
                    <Sparkles size={18} /> Generate {name}
                    <ArrowRight size={17} />
                  </button>
                </div>
              </form>
              <aside className={`${panel} space-y-4`}>
                <h2 className="text-lg font-bold">Your Product Package</h2>
                {[
                  [
                    FileText,
                    type === "spreadsheets"
                      ? "Excel spreadsheet"
                      : "Formatted PDF document",
                  ],
                  [ImageIcon, "Cover, mockups & posters"],
                  [Megaphone, "Marketing kit"],
                ].map(([I, t]) => (
                  <div
                    key={t}
                    className="flex items-center gap-3 rounded-xl bg-[#f8f3ff] p-3 text-sm font-semibold"
                  >
                    <I size={23} className="text-purple-600" />
                    {t}
                  </div>
                ))}
                <p className="text-sm leading-relaxed text-[#625b80]">
                  Your saved product will be available in My Projects after
                  generation. Images and marketing materials depend on
                  successful AI generation.
                </p>
              </aside>
            </div>
          </main>
        </div>
      </div>
      {overlay &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] grid place-items-center overflow-y-auto bg-[#15082f]/70 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={
              phase === "success" ? "Product created" : "Generating product"
            }
          >
            <section className="my-auto w-full max-w-lg rounded-[26px] bg-white p-6 shadow-2xl sm:p-8">
              <style>{`@keyframes studioPop{0%{transform:scale(.3);opacity:0}65%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}@media(prefers-reduced-motion:reduce){.studio-pop{animation:none!important}}`}</style>
              {phase === "success" ? (
                <div
                  role="status"
                  className="flex flex-col items-center gap-4 py-6 text-center"
                >
                  <div
                    className="studio-pop grid h-24 w-24 place-items-center rounded-full bg-green-100 text-green-600"
                    style={{ animation: "studioPop .65s ease-out both" }}
                  >
                    <CheckCircle2 size={65} strokeWidth={2.4} />
                  </div>
                  <h2 className="text-2xl font-extrabold text-green-700">
                    Product Created Successfully!
                  </h2>
                  <p className="text-sm text-[#625b80]">
                    Your product has been saved. Redirecting to My Projects...
                  </p>
                  <button
                    className={primary}
                    onClick={() => {
                      clearTimeout(redirect.current);
                      navigate("/my-projects", { replace: true });
                    }}
                  >
                    <FolderOpen size={18} /> Go to My Projects
                  </button>
                </div>
              ) : (
                <>
                  <div
                    role="status"
                    className="flex flex-col items-center gap-3 text-center"
                  >
                    <div className="relative grid h-20 w-20 place-items-center rounded-full bg-purple-50">
                      <div className="absolute inset-0 animate-spin rounded-full border-4 border-purple-100 border-t-purple-600 motion-reduce:animate-none" />
                      <Sparkles size={35} className="text-purple-600" />
                    </div>
                    <h2 className="text-2xl font-extrabold">
                      Generating Your {name}...
                    </h2>
                    <p className="text-sm text-[#625b80]">
                      {progress.currentStepLabel}
                    </p>
                  </div>
                  <div className="mb-2 mt-5 flex justify-between text-sm font-bold">
                    <span>Generation progress</span>
                    <span className="text-purple-700">
                      {progress.progress}%
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Product generation"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress.progress}
                    className="h-3 overflow-hidden rounded-full bg-purple-100"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#aa39f5] to-[#6710db] transition-[width] duration-500"
                      style={{ width: `${progress.progress}%` }}
                    />
                  </div>
                  <div className="mt-5 space-y-2">
                    {progress.steps.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center gap-3 rounded-xl border border-purple-100 p-3 text-sm"
                      >
                        {s.status === "completed" ? (
                          <CheckCircle2
                            size={21}
                            className="shrink-0 text-green-600"
                          />
                        ) : s.status === "in-progress" ? (
                          <Loader2
                            size={21}
                            className="shrink-0 animate-spin text-purple-600 motion-reduce:animate-none"
                          />
                        ) : (
                          <span className="h-5 w-5 shrink-0 rounded-full border-2 border-purple-200" />
                        )}
                        <span className="flex-1 font-medium">{s.label}</span>
                        <span
                          className={`text-xs ${s.status === "completed" ? "text-green-700" : s.status === "in-progress" ? "text-purple-700" : "text-gray-500"}`}
                        >
                          {s.status === "completed"
                            ? "Completed"
                            : s.status === "in-progress"
                              ? "Processing"
                              : "Pending"}
                        </span>
                      </div>
                    ))}
                  </div>
                  {connection && (
                    <p
                      role="status"
                      className="mt-3 text-center text-xs text-amber-700"
                    >
                      {connection}
                    </p>
                  )}
                  <p className="mt-4 text-center text-xs text-[#625b80]">
                    Keep this page open while your product is created.
                  </p>
                </>
              )}
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
}
