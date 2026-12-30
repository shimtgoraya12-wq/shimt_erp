
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

/* ---------------------------------------------------------
   Marks layout — two column groups: Internal | External.
   Theory can be marked on a 40/60 or a 30/70 scheme (chosen by the
   mentor/teacher). Practical weightage (Internal/External and the
   Performance/File/Viva/Attendance maximums) is decided by the
   mentor/teacher BEFORE marks are entered.
   Limits and weights mirror the backend exactly.
--------------------------------------------------------- */
const THEORY_CONFIG = {
  40: {
    sessionalMax: 24,
    sessionalDivisor: 60,
    assignmentScale: 1,
    attendanceScale: 1,
    externalMax: 60,
  },
  30: {
    sessionalMax: 18,
    sessionalDivisor: 70,
    assignmentScale: 1,
    attendanceScale: 1,
    externalMax: 70,
  },
};
const DEFAULT_THEORY_INTERNAL_MAX = 40;

// Legacy practical documents (saved before weightage was configurable)
// behave as the old fixed 8/8/8/6 + 70.
const DEFAULT_PRACTICAL_CONFIG = {
  internalMax: 30,
  externalMax: 70,
  performanceMax: 8,
  fileMax: 8,
  vivaMax: 8,
  attendanceMax: 6,
};
const PRACTICAL_PARTS = [
  { key: "performanceMax", label: "Performance" },
  { key: "fileMax", label: "File" },
  { key: "vivaMax", label: "Viva" },
  { key: "attendanceMax", label: "Attendance" },
];

// Raw (typed) keys per subject type — independent of the 30/40 scheme,
// so switching the scheme never wipes what the mentor has typed.
const RAW_KEYS = {
  theory: [
    "mst1",
    "mst2",
    "assignment1",
    "assignment2",
    "attendance",
    "external",
  ],
  practical: ["performance", "file", "viva", "attendance", "external"],
};

const samePracticalConfig = (a, b) =>
  Boolean(a && b) &&
  a.internalMax === b.internalMax &&
  a.externalMax === b.externalMax &&
  PRACTICAL_PARTS.every((p) => a[p.key] === b[p.key]);

// Config object -> strings for the weightage inputs.
const toConfigDraft = (c) => ({
  internalMax: String(c.internalMax),
  externalMax: String(c.externalMax),
  performanceMax: String(c.performanceMax),
  fileMax: String(c.fileMax),
  vivaMax: String(c.vivaMax),
  attendanceMax: String(c.attendanceMax),
});

// Weightage inputs -> validated config (Internal and External are both free).
const parseConfigDraft = (d) => {
  const toNum = (v) => Math.round(Number(v) * 100) / 100;
  const internalMax = toNum(d.internalMax);
  const externalMax = toNum(d.externalMax);
  const parts = {};
  for (const p of PRACTICAL_PARTS) parts[p.key] = toNum(d[p.key]);

  const all = [internalMax, externalMax, ...Object.values(parts)];
  if (all.some((n) => !Number.isFinite(n) || n <= 0)) {
    return { error: "Fill every field with a value greater than 0." };
  }
  if (internalMax > 100 || externalMax > 100) {
    return { error: "Internal and External can each be at most 100." };
  }

  const sum =
    Math.round(Object.values(parts).reduce((s, n) => s + n, 0) * 100) / 100;
  if (sum !== internalMax) {
    return {
      error: `Components add up to ${sum}, but Internal is ${internalMax}.`,
    };
  }
  return {
    config: { ...parts, internalMax, externalMax },
  };
};

const buildSchema = (subjectType, internalMax, practicalConfig) => {
  if (subjectType === "practical") {
    const pc = practicalConfig ?? DEFAULT_PRACTICAL_CONFIG;
    return {
      internalMax: pc.internalMax,
      externalMax: pc.externalMax,
      totalMax: Math.round((pc.internalMax + pc.externalMax) * 100) / 100,
      internalColumns: [
        {
          key: "performance",
          label: `Performance (${pc.performanceMax})`,
          max: pc.performanceMax,
        },
        { key: "file", label: `File (${pc.fileMax})`, max: pc.fileMax },
        { key: "viva", label: `Viva (${pc.vivaMax})`, max: pc.vivaMax },
        {
          key: "attendance",
          label: `Attendance (${pc.attendanceMax})`,
          max: pc.attendanceMax,
        },
        {
          key: "internalTotal",
          label: `Internal (${pc.internalMax})`,
          derived: true,
          bold: true,
        },
      ],
    };
  }

  const cfg =
    THEORY_CONFIG[internalMax] ?? THEORY_CONFIG[DEFAULT_THEORY_INTERNAL_MAX];
  return {
    internalMax,
    externalMax: cfg.externalMax,
    totalMax: 100,
    internalColumns: [
      { key: "mst1", label: "MST1", max: 30, allowAbsent: true },
      { key: "mst2", label: "MST2", max: 60, allowAbsent: true },
      { key: "avgMst2", label: "Avg MST2", derived: true },
      {
        key: "sessionalMarks",
        label: `Sessional (${cfg.sessionalMax})`,
        derived: true,
      },
      { key: "assignment1", label: "A1", max: 10, allowAbsent: true },
      { key: "assignment2", label: "A2", max: 10, allowAbsent: true },
      { key: "avgAssignment", label: "Avg Assign.", derived: true },
      { key: "attendance", label: "Attendance (6)", max: 6 },
      {
        key: "internalTotal",
        label: `Internal (${internalMax})`,
        derived: true,
        bold: true,
      },
    ],
  };
};

/* ---------------------------------------------------------
   Calculation helpers — same formulas as the backend
--------------------------------------------------------- */
const isEmpty = (v) => v === null || v === undefined || v === "";
const roundHalfUp = (n) => Math.floor(n + 0.5);
const round2 = (n) => Math.round(n * 100) / 100;

// "" -> null, "ab" -> 0, "12" -> 12
const parseCell = (text) => {
  const t = String(text ?? "").trim();
  if (t === "") return null;
  if (t.toLowerCase() === "ab") return 0;
  const n = Number(t);
  return Number.isNaN(n) ? null : n;
};

const computeRow = (raw, subjectType, internalMax) => {
  const m = {};
  Object.keys(raw).forEach((k) => (m[k] = parseCell(raw[k])));

  let avgAssignment = null;
  let avgMst2 = null;
  let sessionalMarks = null;
  let internalTotal = null;

  if (subjectType === "practical") {
    internalTotal =
      !isEmpty(m.performance) &&
      !isEmpty(m.file) &&
      !isEmpty(m.viva) &&
      !isEmpty(m.attendance)
        ? round2(m.performance + m.file + m.viva + m.attendance)
        : null;
  } else {
    const cfg =
      THEORY_CONFIG[internalMax] ?? THEORY_CONFIG[DEFAULT_THEORY_INTERNAL_MAX];

    avgAssignment =
      !isEmpty(m.assignment1) && !isEmpty(m.assignment2)
        ? (m.assignment1 + m.assignment2) / 2
        : null;
    avgMst2 = !isEmpty(m.mst2) ? roundHalfUp(m.mst2 / 2) : null;
    sessionalMarks =
      !isEmpty(m.mst1) && avgMst2 !== null
        ? Math.min(
            roundHalfUp(
              ((m.mst1 + avgMst2) * cfg.sessionalMax) / cfg.sessionalDivisor,
            ),
            cfg.sessionalMax,
          )
        : null;
    internalTotal =
      avgAssignment !== null &&
      sessionalMarks !== null &&
      !isEmpty(m.attendance)
        ? round2(
            avgAssignment * cfg.assignmentScale +
              sessionalMarks +
              m.attendance * cfg.attendanceScale,
          )
        : null;
  }

  const total =
    internalTotal !== null && !isEmpty(m.external)
      ? round2(internalTotal + m.external)
      : null;

  return { avgAssignment, avgMst2, sessionalMarks, internalTotal, total };
};

const fmt = (v) => (isEmpty(v) ? "--" : v);

/* ---------------------------------------------------------
   API calls
--------------------------------------------------------- */
// The teacher's timetable assignments: each item is { section, subject }.
// Backend only lets a teacher save marks for a section+subject pair they
// are actually assigned to teach.
const fetchAssignments = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_TEACHER_ASSIGNMENTS, {
    signal,
  });
  return data;
};

const fetchSectionStudents = async ({ queryKey, signal }) => {
  const [, sectionId] = queryKey;
  const { data } = await axiosInstance.get(
    API_PATHS.GET_SECTION_STUDENTS(sectionId),
    {
      signal,
    },
  );
  return data;
};

const fetchMarks = async ({ queryKey, signal }) => {
  const [, section, subject] = queryKey;
  const { data } = await axiosInstance.get(
    API_PATHS.GET_SECTION_SUBJECT_MARKS,
    {
      params: { section, subject },
      signal,
    },
  );
  return data;
};

const fetchSectionSgpa = async ({ queryKey, signal }) => {
  const [, sectionId] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_SECTION_SGPA, {
    params: { section: sectionId },
    signal,
  });
  return data;
};

/* ---------------------------------------------------------
   Sub-components
--------------------------------------------------------- */
const SectionTabs = memo(function SectionTabs({
  sections,
  selectedId,
  onSelect,
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {sections.map((s) => (
        <button
          key={s._id}
          type="button"
          onClick={() => onSelect(s._id)}
          className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            selectedId === s._id
              ? "border-[#0038a8] bg-blue-50/70 text-[#0038a8]"
              : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
          }`}
        >
          {s.sectionName}
          <span className="ml-1.5 text-xs font-medium text-neutral-400">
            {s.course}
          </span>
        </button>
      ))}
    </div>
  );
});

const SubjectSelect = memo(function SubjectSelect({
  value,
  onChange,
  subjects,
  isLoading,
}) {
  return (
    <select
      value={value}
      onChange={onChange}
      disabled={isLoading}
      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60 sm:w-72"
    >
      <option value="">
        {isLoading ? "Loading subjects..." : "Select a subject"}
      </option>
      {subjects.map((s) => (
        <option key={s._id} value={s._id}>
          {s.name} ({s.code}) ·{" "}
          {s.subjectType === "practical" ? "Practical" : "Theory"}
        </option>
      ))}
    </select>
  );
});

// Theory only: choose 40 internal + 60 external, or 30 internal + 70 external.
const SchemeToggle = memo(function SchemeToggle({ value, onChange }) {
  const options = [
    { internal: 40, external: 60 },
    { internal: 30, external: 70 },
  ];
  return (
    <div className="inline-flex rounded-xl border border-neutral-200 bg-neutral-50 p-1">
      {options.map((o) => (
        <button
          key={o.internal}
          type="button"
          onClick={() => onChange(o.internal)}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            value === o.internal
              ? "bg-white text-[#0038a8] shadow-sm"
              : "text-neutral-500 hover:text-neutral-700"
          }`}
        >
          Internal {o.internal} + External {o.external}
        </button>
      ))}
    </div>
  );
});

// Practical only: decide Internal/External and component maximums FIRST.
// Internal and External are both set freely. Component maximums must add up to Internal.
const PracticalWeightage = memo(function PracticalWeightage({
  config,
  onApply,
}) {
  const [draft, setDraft] = useState(() =>
    toConfigDraft(config ?? DEFAULT_PRACTICAL_CONFIG),
  );

  useEffect(() => {
    setDraft(toConfigDraft(config ?? DEFAULT_PRACTICAL_CONFIG));
  }, [config]);

  const result = parseConfigDraft(draft);
  const unchanged =
    Boolean(config) && samePracticalConfig(config, result.config);

  const set = (key) => (e) =>
    setDraft((d) => ({ ...d, [key]: e.target.value }));
  const inputCls =
    "w-20 rounded-lg border border-neutral-200 px-2 py-1.5 text-center text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="border-b border-neutral-100 p-6">
      <h3 className="mb-1 text-sm font-bold text-neutral-900">
        Practical Weightage
      </h3>
      <p className="mb-4 text-xs text-neutral-500">
        {config
          ? "Maximum marks used for this practical subject. You can change them; saved marks must still fit."
          : "Decide the maximum marks first — the marks table appears after you apply the weightage."}
      </p>

      <div className="flex flex-wrap items-end gap-4">
        <label className="text-xs font-semibold text-neutral-600">
          Internal (max)
          <input
            type="number"
            min={1}
            value={draft.internalMax}
            onChange={set("internalMax")}
            className={`${inputCls} mt-1 block`}
          />
        </label>
        <label className="text-xs font-semibold text-neutral-600">
          External (max)
          <input
            type="number"
            min={1}
            value={draft.externalMax}
            onChange={set("externalMax")}
            className={`${inputCls} mt-1 block`}
          />
        </label>

        <span className="hidden h-8 border-l border-neutral-200 sm:block" />

        {PRACTICAL_PARTS.map((p) => (
          <label key={p.key} className="text-xs font-semibold text-neutral-600">
            {p.label}
            <input
              type="number"
              min={1}
              value={draft[p.key]}
              onChange={set(p.key)}
              className={`${inputCls} mt-1 block`}
            />
          </label>
        ))}

        <button
          type="button"
          onClick={() => result.config && onApply(result.config)}
          disabled={Boolean(result.error) || unchanged}
          className="rounded-xl bg-[#0038a8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {config ? "Update Internal" : "Apply Internal"}
        </button>
      </div>

      {result.error && (
        <p className="mt-3 text-xs font-medium text-red-600">{result.error}</p>
      )}
    </div>
  );
});

// Text input so "ab" can be typed. Clamped/validated on blur, not per
// keystroke. Enter jumps to the same column in the next row.
const MarkInput = memo(function MarkInput({ value, col, rowIndex, onChange }) {
  const handleBlur = (e) => {
    const t = e.target.value.trim();
    if (t === "") return onChange("");
    if (col.allowAbsent && t.toLowerCase() === "ab") return onChange("ab");
    const n = Number(t);
    if (Number.isNaN(n)) return onChange("");
    onChange(String(Math.max(0, Math.min(col.max, n))));
  };

  const handleKeyDown = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const next = document.querySelector(
      `[data-col="${col.key}"][data-row="${rowIndex + 1}"]`,
    );
    next?.focus();
    next?.select?.();
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      data-col={col.key}
      data-row={rowIndex}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      placeholder={col.allowAbsent ? "ab" : ""}
      className="w-16 rounded-lg border border-neutral-200 px-1.5 py-1.5 text-center text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    />
  );
});

const EntryRow = memo(function EntryRow({
  student,
  rowIndex,
  draft,
  columns,
  externalCol,
  subjectType,
  internalMax,
  totalMax,
  isDirty,
  onCellChange,
}) {
  const derived = computeRow(draft, subjectType, internalMax);

  return (
    <tr
      className={`border-b border-neutral-100 last:border-0 ${
        isDirty ? "bg-blue-50/40" : "hover:bg-neutral-50/60"
      }`}
    >
      <td className="px-3 py-2">
        <p className="truncate text-sm font-semibold text-neutral-900">
          {student.name}
        </p>
        <p className="truncate text-xs text-neutral-400">{student.loginId}</p>
      </td>

      {columns.map((col) =>
        col.derived ? (
          <td
            key={col.key}
            className={`px-2 py-2 text-center text-sm ${
              col.bold ? "font-bold text-neutral-800" : "text-neutral-500"
            }`}
          >
            {fmt(derived[col.key])}
          </td>
        ) : (
          <td key={col.key} className="px-1.5 py-2 text-center">
            <MarkInput
              value={draft[col.key] ?? ""}
              col={col}
              rowIndex={rowIndex}
              onChange={(v) => onCellChange(student._id, col.key, v)}
            />
          </td>
        ),
      )}

      <td className="border-l border-neutral-200 px-1.5 py-2 text-center">
        <MarkInput
          value={draft.external ?? ""}
          col={externalCol}
          rowIndex={rowIndex}
          onChange={(v) => onCellChange(student._id, "external", v)}
        />
      </td>

      <td className="px-3 py-2 text-center text-sm font-bold text-neutral-900">
        {derived.total === null ? "--" : `${derived.total}/${totalMax}`}
      </td>
    </tr>
  );
});

// Read-only saved row for the preview table.
const PreviewRow = memo(function PreviewRow({
  student,
  saved,
  columns,
  totalMax,
}) {
  return (
    <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
      <td className="px-3 py-2.5">
        <p className="truncate text-sm font-semibold text-neutral-900">
          {student.name}
        </p>
        <p className="truncate text-xs text-neutral-400">{student.loginId}</p>
      </td>
      {columns.map((col) => (
        <td
          key={col.key}
          className={`px-2 py-2.5 text-center text-sm ${
            col.bold ? "font-bold text-neutral-800" : "text-neutral-600"
          }`}
        >
          {fmt(saved?.[col.key])}
        </td>
      ))}
      <td className="border-l border-neutral-200 px-2 py-2.5 text-center text-sm font-semibold text-neutral-700">
        {fmt(saved?.external)}
      </td>
      <td className="px-3 py-2.5 text-center text-sm font-bold text-neutral-900">
        {isEmpty(saved?.total) ? "--" : `${saved.total}/${totalMax}`}
      </td>
    </tr>
  );
});

const SgpaInput = memo(function SgpaInput({ value, onChange }) {
  const handleChange = useCallback(
    (e) => {
      const raw = e.target.value;
      const num = raw === "" ? 0 : Math.max(0, Math.min(10, Number(raw)));
      onChange(num);
    },
    [onChange],
  );

  return (
    <input
      type="number"
      min={0}
      max={10}
      step={0.01}
      value={value}
      onChange={handleChange}
      className="w-20 rounded-lg border border-neutral-200 px-2 py-1.5 text-center text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    />
  );
});

const SgpaRow = memo(function SgpaRow({ student, value, onFieldChange }) {
  const handleChange = useCallback(
    (num) => onFieldChange(student._id, num),
    [onFieldChange, student._id],
  );

  return (
    <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
      <td className="px-3 py-2.5">
        <p className="truncate text-sm font-semibold text-neutral-900">
          {student.name}
        </p>
        <p className="truncate text-xs text-neutral-400">{student.loginId}</p>
      </td>
      <td className="px-2 py-2.5 text-center">
        <SgpaInput value={value} onChange={handleChange} />
      </td>
    </tr>
  );
});

const TableHead = ({ columns, internalMax, externalMax, totalMax }) => (
  <thead>
    <tr className="text-xs font-bold uppercase tracking-wide">
      <th className="px-3 py-2" />
      <th
        colSpan={columns.length}
        className="rounded-t-lg bg-blue-50 px-3 py-2 text-center text-[#0038a8]"
      >
        Internal ({internalMax})
      </th>
      <th className="rounded-t-lg border-l border-white bg-amber-50 px-3 py-2 text-center text-amber-700">
        External ({externalMax})
      </th>
      <th className="px-3 py-2" />
    </tr>
    <tr className="border-b border-neutral-200 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
      <th className="px-3 py-3">Student</th>
      {columns.map((col) => (
        <th key={col.key} className="px-2 py-3 text-center">
          {col.label}
        </th>
      ))}
      <th className="border-l border-neutral-200 px-2 py-3 text-center">
        Marks
      </th>
      <th className="px-3 py-3 text-center">Total ({totalMax})</th>
    </tr>
  </thead>
);

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */
const TeacherMarks = () => {
  const queryClient = useQueryClient();

  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");

  // Scheme picked in the UI (theory only). null = follow what is saved.
  const [chosenInternalMax, setChosenInternalMax] = useState(null);

  // Practical weightage picked in the UI. null = follow what is saved.
  const [chosenPracticalConfig, setChosenPracticalConfig] = useState(null);

  // draftMap: studentId -> { mst1: "12", ..., external: "45" } (strings)
  const [draftMap, setDraftMap] = useState(() => new Map());
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  const [sgpaMap, setSgpaMap] = useState(() => new Map());
  const [sgpaSaveError, setSgpaSaveError] = useState("");
  const [sgpaSaveSuccess, setSgpaSaveSuccess] = useState("");

  const { data: assignmentsData, isLoading: isAssignmentsLoading } = useQuery({
    queryKey: ["teacher-assignments"],
    queryFn: fetchAssignments,
    staleTime: 60_000,
  });
  const assignments = assignmentsData?.data ?? [];

  // Unique sections the teacher teaches (for the tabs).
  const sectionsForTabs = useMemo(() => {
    const seen = new Set();
    const list = [];
    assignments.forEach((a) => {
      if (a.section && !seen.has(a.section._id)) {
        seen.add(a.section._id);
        list.push(a.section);
      }
    });
    return list;
  }, [assignments]);

  // Only the subjects this teacher teaches in the selected section.
  const subjects = useMemo(
    () =>
      assignments
        .filter((a) => a.section?._id === selectedSectionId)
        .map((a) => a.subject)
        .filter(Boolean),
    [assignments, selectedSectionId],
  );

  const selectedSubject = useMemo(
    () => subjects.find((s) => s._id === selectedSubjectId) ?? null,
    [subjects, selectedSubjectId],
  );

  const subjectType =
    selectedSubject?.subjectType === "practical" ? "practical" : "theory";

  const { data: studentsData, isLoading: isStudentsLoading } = useQuery({
    queryKey: ["section-students-marks-teacher", selectedSectionId],
    queryFn: fetchSectionStudents,
    enabled: Boolean(selectedSectionId),
    staleTime: 30_000,
  });
  const sectionStudents = useMemo(
    () => (studentsData?.data ?? []).map((a) => a.student).filter(Boolean),
    [studentsData],
  );

  const { data: marksData, isLoading: isMarksLoading } = useQuery({
    queryKey: ["marks-teacher", selectedSectionId, selectedSubjectId],
    queryFn: fetchMarks,
    enabled: Boolean(selectedSectionId) && Boolean(selectedSubjectId),
    staleTime: 15_000,
  });

  const savedDocs = marksData?.data;
  const savedByStudent = useMemo(() => {
    const map = new Map();
    (savedDocs ?? []).forEach((m) => map.set(m.student.toString(), m));
    return map;
  }, [savedDocs]);

  // Scheme currently stored on the server (40 when nothing saved yet).
  const savedInternalMax = useMemo(() => {
    const v = Number(savedDocs?.[0]?.internalMax);
    return v === 30 || v === 40 ? v : DEFAULT_THEORY_INTERNAL_MAX;
  }, [savedDocs]);

  // Practical weightage stored on the server. Legacy docs -> old default;
  // nothing saved yet -> null, meaning the teacher must set it first.
  const savedPracticalConfig = useMemo(() => {
    if (!savedDocs || savedDocs.length === 0) return null;
    return savedDocs[0].practicalConfig?.internalMax
      ? savedDocs[0].practicalConfig
      : DEFAULT_PRACTICAL_CONFIG;
  }, [savedDocs]);

  const practicalConfig =
    subjectType === "practical"
      ? (chosenPracticalConfig ?? savedPracticalConfig)
      : null;
  const needsPracticalSetup =
    subjectType === "practical" && !practicalConfig && !isMarksLoading;

  const internalMax =
    subjectType === "practical"
      ? (practicalConfig?.internalMax ?? DEFAULT_PRACTICAL_CONFIG.internalMax)
      : (chosenInternalMax ?? savedInternalMax);

  // Entry table follows the chosen scheme/weightage; the saved preview
  // follows whatever is actually stored.
  const entrySchema = useMemo(
    () => buildSchema(subjectType, internalMax, practicalConfig),
    [subjectType, internalMax, practicalConfig],
  );
  const savedSchema = useMemo(
    () => buildSchema(subjectType, savedInternalMax, savedPracticalConfig),
    [subjectType, savedInternalMax, savedPracticalConfig],
  );

  const editableKeys = RAW_KEYS[subjectType];

  const externalCol = useMemo(
    () => ({
      key: "external",
      label: "External",
      max: entrySchema.externalMax,
      allowAbsent: false,
    }),
    [entrySchema],
  );

  // Saved value as the string shown in an input ("" when never entered).
  const savedText = useCallback(
    (studentId, key) => {
      const v = savedByStudent.get(studentId)?.[key];
      return isEmpty(v) ? "" : String(v);
    },
    [savedByStudent],
  );

  // Fill the entry table from saved marks whenever they (re)load.
  // (Independent of the 30/40 toggle so typed values are never lost.)
  useEffect(() => {
    const next = new Map();
    sectionStudents.forEach((s) => {
      const row = {};
      editableKeys.forEach((key) => {
        row[key] = savedText(s._id, key);
      });
      next.set(s._id, row);
    });
    setDraftMap(next);
  }, [sectionStudents, editableKeys, savedText]);

  const isDirtyStudent = useCallback(
    (studentId) => {
      const row = draftMap.get(studentId);
      if (!row) return false;
      return editableKeys.some(
        (key) => (row[key] ?? "") !== savedText(studentId, key),
      );
    },
    [draftMap, editableKeys, savedText],
  );

  const dirtyCount = useMemo(
    () => sectionStudents.filter((s) => isDirtyStudent(s._id)).length,
    [sectionStudents, isDirtyStudent],
  );

  // Scheme was changed in the UI and marks already exist under the old one.
  const schemeDirty =
    subjectType === "theory" &&
    (savedDocs?.length ?? 0) > 0 &&
    internalMax !== savedInternalMax;

  // Practical weightage was changed in the UI and marks already exist.
  const practicalDirty =
    subjectType === "practical" &&
    (savedDocs?.length ?? 0) > 0 &&
    !samePracticalConfig(practicalConfig, savedPracticalConfig);

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      axiosInstance.post(API_PATHS.UPSERT_MARKS, payload),
    onMutate: () => {
      setSaveError("");
      setSaveSuccess("");
    },
    onSuccess: async (res) => {
      setSaveSuccess(res?.data?.message || "Marks saved successfully.");
      await queryClient.invalidateQueries({
        queryKey: ["marks-teacher", selectedSectionId, selectedSubjectId],
      });
      setChosenInternalMax(null); // follow the freshly saved scheme again
      setChosenPracticalConfig(null); // follow the freshly saved weightage again
    },
    onError: (error) => {
      setSaveError(error?.response?.data?.message || "Failed to save marks.");
    },
  });

  /* ---------------- SGPA (per section, independent of subject) ---------------- */
  const { data: sgpaData, isLoading: isSgpaLoading } = useQuery({
    queryKey: ["section-sgpa", selectedSectionId],
    queryFn: fetchSectionSgpa,
    enabled: Boolean(selectedSectionId),
    staleTime: 15_000,
  });

  const existingSgpaByStudent = useMemo(() => {
    const map = new Map();
    (sgpaData?.data ?? []).forEach((r) => {
      map.set(r.student.toString(), r.sgpa);
    });
    return map;
  }, [sgpaData]);

  // Rebuild the editable SGPA map whenever the student list or fetched
  // SGPA data changes.
  useEffect(() => {
    if (sectionStudents.length === 0) {
      setSgpaMap(new Map());
      return;
    }

    const nextMap = new Map();
    sectionStudents.forEach((student) => {
      nextMap.set(student._id, existingSgpaByStudent.get(student._id) ?? 0);
    });
    setSgpaMap(nextMap);
  }, [sectionStudents, existingSgpaByStudent]);

  const sgpaMutation = useMutation({
    mutationFn: (payload) => axiosInstance.post(API_PATHS.UPSERT_SGPA, payload),
    onMutate: () => {
      setSgpaSaveError("");
      setSgpaSaveSuccess("");
    },
    onSuccess: (res) => {
      setSgpaSaveSuccess(res?.data?.message || "SGPA saved successfully.");
      queryClient.invalidateQueries({
        queryKey: ["section-sgpa", selectedSectionId],
      });
    },
    onError: (error) => {
      setSgpaSaveError(
        error?.response?.data?.message || "Failed to save SGPA.",
      );
    },
  });

  const handleSgpaFieldChange = useCallback((studentId, value) => {
    setSgpaSaveSuccess("");
    setSgpaMap((prev) => {
      const next = new Map(prev);
      next.set(studentId, value);
      return next;
    });
  }, []);

  const handleSaveSgpa = useCallback(() => {
    if (!selectedSectionId) return;

    const records = Array.from(sgpaMap.entries()).map(([student, sgpa]) => ({
      student,
      sgpa,
    }));

    sgpaMutation.mutate({ section: selectedSectionId, records });
  }, [sgpaMutation, selectedSectionId, sgpaMap]);

  const handleCellChange = useCallback((studentId, key, value) => {
    setSaveSuccess("");
    setDraftMap((prev) => {
      const next = new Map(prev);
      next.set(studentId, { ...(prev.get(studentId) ?? {}), [key]: value });
      return next;
    });
  }, []);

  // Switching 40 <-> 30 changes the External maximum (60 <-> 70), so any
  // typed External above the new limit is clamped.
  const handleSchemeChange = useCallback((value) => {
    setChosenInternalMax(value);
    setSaveError("");
    setSaveSuccess("");

    const newExternalMax = THEORY_CONFIG[value].externalMax;
    setDraftMap((prev) => {
      const next = new Map(prev);
      next.forEach((row, id) => {
        const ext = Number(row.external);
        if (row.external !== "" && !Number.isNaN(ext) && ext > newExternalMax) {
          next.set(id, { ...row, external: String(newExternalMax) });
        }
      });
      return next;
    });
  }, []);

  // Applying a practical weightage also clamps any already-typed value
  // that exceeds the new maximums.
  const handleApplyPractical = useCallback((config) => {
    setChosenPracticalConfig(config);
    setSaveError("");
    setSaveSuccess("");

    const limits = {
      performance: config.performanceMax,
      file: config.fileMax,
      viva: config.vivaMax,
      attendance: config.attendanceMax,
      external: config.externalMax,
    };
    setDraftMap((prev) => {
      const next = new Map(prev);
      next.forEach((row, id) => {
        const fixed = { ...row };
        let changed = false;
        Object.entries(limits).forEach(([key, max]) => {
          const n = Number(fixed[key]);
          if (
            fixed[key] !== "" &&
            fixed[key] != null &&
            !Number.isNaN(n) &&
            n > max
          ) {
            fixed[key] = String(max);
            changed = true;
          }
        });
        if (changed) next.set(id, fixed);
      });
      return next;
    });
  }, []);

  const handleSave = useCallback(() => {
    if (!selectedSectionId || !selectedSubjectId) return;

    // Only students whose row changed are sent, and only filled cells —
    // blank cells are skipped so nothing already saved gets wiped.
    const records = sectionStudents
      .filter((s) => isDirtyStudent(s._id))
      .map((s) => {
        const row = draftMap.get(s._id) ?? {};
        const rec = { student: s._id };
        editableKeys.forEach((key) => {
          const t = String(row[key] ?? "").trim();
          if (t === "") return;
          rec[key] = t.toLowerCase() === "ab" ? "ab" : Number(t);
        });
        return rec;
      })
      .filter((rec) => Object.keys(rec).length > 1);

    if (records.length === 0 && !schemeDirty && !practicalDirty) {
      setSaveError("Nothing to save — enter some marks first.");
      return;
    }

    saveMutation.mutate({
      section: selectedSectionId,
      subject: selectedSubjectId,
      records,
      ...(subjectType === "theory" ? { internalMax } : {}),
      ...(subjectType === "practical" ? { practicalConfig } : {}),
    });
  }, [
    selectedSectionId,
    selectedSubjectId,
    sectionStudents,
    draftMap,
    editableKeys,
    isDirtyStudent,
    schemeDirty,
    practicalDirty,
    subjectType,
    internalMax,
    practicalConfig,
    saveMutation,
  ]);

  const handleSelectSection = useCallback((id) => {
    setSelectedSectionId(id);
    setSelectedSubjectId("");
    setSgpaSaveError("");
    setSgpaSaveSuccess("");
    setChosenInternalMax(null);
    setChosenPracticalConfig(null);
    setSaveError("");
    setSaveSuccess("");
  }, []);

  const handleSubjectChange = useCallback((e) => {
    setSelectedSubjectId(e.target.value);
    setChosenInternalMax(null);
    setChosenPracticalConfig(null);
    setSaveError("");
    setSaveSuccess("");
  }, []);

  const canMark = Boolean(selectedSectionId && selectedSubjectId);
  const isLoading = isStudentsLoading || isMarksLoading;
  const hasChanges = dirtyCount > 0 || schemeDirty || practicalDirty;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 p-6">
        <h1 className="text-xl font-bold text-neutral-900">Marks</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Enter internal and external marks for your section.
        </p>
      </div>

      <div className="border-b border-neutral-100 p-6">
        {isAssignmentsLoading ? (
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your assignments...
          </div>
        ) : sectionsForTabs.length === 0 ? (
          <p className="text-sm text-neutral-400">
            No lectures assigned to you in the timetable yet.
          </p>
        ) : (
          <SectionTabs
            sections={sectionsForTabs}
            selectedId={selectedSectionId}
            onSelect={handleSelectSection}
          />
        )}
      </div>

      {selectedSectionId && (
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:flex-wrap sm:items-center">
          <SubjectSelect
            value={selectedSubjectId}
            onChange={handleSubjectChange}
            subjects={subjects}
            isLoading={isAssignmentsLoading}
          />

          {selectedSubject && subjectType === "theory" && (
            <SchemeToggle value={internalMax} onChange={handleSchemeChange} />
          )}

          {selectedSubject &&
            subjectType === "practical" &&
            practicalConfig && (
              <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600">
                Practical · Internal {practicalConfig.internalMax} + External{" "}
                {practicalConfig.externalMax}
              </span>
            )}
        </div>
      )}

      {/* Practical: weightage is decided FIRST, before any marks are entered */}
      {canMark && subjectType === "practical" && !isMarksLoading && (
        <PracticalWeightage
          config={practicalConfig}
          onApply={handleApplyPractical}
        />
      )}

      {canMark && !needsPracticalSetup && (
        <>
          {/* Entry table: Internal | External */}
          <div className="border-b border-neutral-100 p-6">
            <h3 className="mb-1 text-sm font-bold text-neutral-900">
              Enter Marks
            </h3>
            <p className="mb-4 text-xs text-neutral-500">
              Type marks in the white boxes — grey columns are calculated
              automatically. Press Enter to move to the next student.
              {subjectType === "theory" &&
                ' Type "ab" for an absent MST/assignment.'}
              {subjectType === "theory" &&
                internalMax === 30 &&
                " In the 30 scheme, Sessional is calculated out of 18 using a divisor of 70."}
            </p>

            {schemeDirty && (
              <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                Scheme changed to Internal {internalMax} + External{" "}
                {entrySchema.externalMax}. Saving will recalculate every
                student's totals for this subject.
              </p>
            )}

            {practicalDirty && (
              <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                Weightage changed to Internal {entrySchema.internalMax} +
                External {entrySchema.externalMax}. Saving will recalculate
                every student's totals for this subject.
              </p>
            )}

            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
                  <Loader2 size={16} className="animate-spin" />
                  Loading marksheet...
                </div>
              ) : sectionStudents.length === 0 ? (
                <p className="py-10 text-center text-sm text-neutral-400">
                  No students assigned to this section yet.
                </p>
              ) : (
                <table className="w-full min-w-[860px]">
                  <TableHead
                    columns={entrySchema.internalColumns}
                    internalMax={entrySchema.internalMax}
                    externalMax={entrySchema.externalMax}
                    totalMax={entrySchema.totalMax}
                  />
                  <tbody>
                    {sectionStudents.map((student, i) => (
                      <EntryRow
                        key={student._id}
                        student={student}
                        rowIndex={i}
                        draft={draftMap.get(student._id) ?? {}}
                        columns={entrySchema.internalColumns}
                        externalCol={externalCol}
                        subjectType={subjectType}
                        internalMax={internalMax}
                        totalMax={entrySchema.totalMax}
                        isDirty={isDirtyStudent(student._id)}
                        onCellChange={handleCellChange}
                      />
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
              <div>
                {saveError && (
                  <p className="text-xs font-medium text-red-600">
                    {saveError}
                  </p>
                )}
                {saveSuccess && (
                  <p className="text-xs font-medium text-emerald-600">
                    {saveSuccess}
                  </p>
                )}
                {!saveError && !saveSuccess && dirtyCount > 0 && (
                  <p className="text-xs font-medium text-[#0038a8]">
                    {dirtyCount} student{dirtyCount > 1 ? "s" : ""} with unsaved
                    changes
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={
                  sectionStudents.length === 0 ||
                  !hasChanges ||
                  saveMutation.isPending
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saveMutation.isPending && (
                  <Loader2 size={14} className="animate-spin" />
                )}
                Save Marks
              </button>
            </div>
          </div>

          {/* Saved marks preview (read-only, straight from the server) */}
          <div className="p-6">
            <h3 className="mb-1 text-sm font-bold text-neutral-900">
              Saved Marks Preview
            </h3>
            <p className="mb-4 text-xs text-neutral-500">
              What is currently stored for this section and subject.
            </p>

            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
                  <Loader2 size={16} className="animate-spin" />
                  Loading marks...
                </div>
              ) : sectionStudents.length === 0 ? (
                <p className="py-10 text-center text-sm text-neutral-400">
                  No students assigned to this section yet.
                </p>
              ) : (
                <table className="w-full min-w-[860px]">
                  <TableHead
                    columns={savedSchema.internalColumns}
                    internalMax={savedSchema.internalMax}
                    externalMax={savedSchema.externalMax}
                    totalMax={savedSchema.totalMax}
                  />
                  <tbody>
                    {sectionStudents.map((student) => (
                      <PreviewRow
                        key={student._id}
                        student={student}
                        saved={savedByStudent.get(student._id)}
                        totalMax={savedSchema.totalMax}
                        columns={savedSchema.internalColumns}
                      />
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}

      {/* Final step: Semester SGPA — per section, independent of subject,
          entered once all subject marks are uploaded. */}
      {selectedSectionId && sectionStudents.length > 0 && (
        <div className="border-t border-neutral-100 p-6">
          <h3 className="mb-1 text-sm font-bold text-neutral-900">
            Semester SGPA
          </h3>
          <p className="mb-3 text-xs text-neutral-500">
            Once all subject marks are uploaded, enter each student's SGPA for
            this section's current semester (0–10). This is separate from
            subject marks.
          </p>

          <div className="overflow-x-auto">
            {isSgpaLoading ? (
              <div className="flex items-center gap-2 py-6 text-sm text-neutral-400">
                <Loader2 size={16} className="animate-spin" />
                Loading SGPA...
              </div>
            ) : (
              <table className="w-full min-w-[300px]">
                <thead>
                  <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
                    <th className="px-3 py-2.5">Student</th>
                    <th className="px-2 py-2.5 text-center">SGPA (0-10)</th>
                  </tr>
                </thead>
                <tbody>
                  {sectionStudents.map((student) => (
                    <SgpaRow
                      key={student._id}
                      student={student}
                      value={sgpaMap.get(student._id) ?? 0}
                      onFieldChange={handleSgpaFieldChange}
                    />
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div>
              {sgpaSaveError && (
                <p className="text-xs font-medium text-red-600">
                  {sgpaSaveError}
                </p>
              )}
              {sgpaSaveSuccess && (
                <p className="text-xs font-medium text-emerald-600">
                  {sgpaSaveSuccess}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleSaveSgpa}
              disabled={sgpaMutation.isPending}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sgpaMutation.isPending && (
                <Loader2 size={14} className="animate-spin" />
              )}
              Save SGPA
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default memo(TeacherMarks);