import {
  BookOpen,
  FileText,
  CalendarDays,
  ListChecks,
  FileSpreadsheet,
  LayoutTemplate,
  Bot,
  GraduationCap,
  Target,
  ClipboardList,
  LibraryBig,
} from "lucide-react";
export const productTypes = [
  [
    "ebook",
    "Ebook",
    BookOpen,
    "Full-length digital book with chapters",
    "The Ultimate Freelancing Guide",
  ],
  [
    "guide",
    "Guide",
    LibraryBig,
    "Practical step-by-step instructions",
    "Beginner Guide to Home Gardening",
  ],
  [
    "workbook",
    "Workbook",
    FileText,
    "Interactive exercises and activities",
    "Personal Growth Workbook",
  ],
  [
    "planner",
    "Planner",
    CalendarDays,
    "Organize tasks, goals and routines",
    "Monthly Business Planner",
  ],
  [
    "checklists",
    "Checklist",
    ListChecks,
    "Actionable checklists and tasks",
    "Small Business Launch Checklist",
  ],
  [
    "spreadsheets",
    "Spreadsheet",
    FileSpreadsheet,
    "Excel sheets with calculations",
    "Monthly Budget Tracker",
  ],
  [
    "templates",
    "Template",
    LayoutTemplate,
    "Ready-to-use templates",
    "Client Onboarding Templates",
  ],
  [
    "prompt-packs",
    "Prompt Pack",
    Bot,
    "Curated AI prompts",
    "AI Marketing Prompt Pack",
  ],
  [
    "mini-courses",
    "Mini Course",
    GraduationCap,
    "Structured lessons and learning material",
    "Social Media Marketing Mini Course",
  ],
  [
    "challenges",
    "Challenge",
    Target,
    "Step-by-step challenge program",
    "30-Day Productivity Challenge",
  ],
  [
    "worksheets",
    "Worksheet",
    ClipboardList,
    "Practical worksheets and exercises",
    "Goal Setting Worksheets",
  ],
];
export const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#aa39f5] to-[#6710db] px-5 py-3 text-sm font-bold text-white shadow-md hover:brightness-110 disabled:opacity-50";
export const panel =
  "rounded-[18px] border border-[#e8e1f5] bg-white p-5 shadow-sm";
export const field =
  "mt-2 w-full rounded-xl border border-[#ded5ef] bg-[#faf9ff] px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200";
