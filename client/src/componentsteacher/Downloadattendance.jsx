import { memo, useCallback, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Loader2 } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

/* ---------------------------------------------------------
   Data fetchers
--------------------------------------------------------- */

const fetchTeacherSections = async ({ signal }) => {
  const { data } = await axiosInstance.get(
    API_PATHS.GET_MY_TEACHING_TIMETABLE,
    { signal },
  );
  return data;
};

const fetchSectionAttendanceUpto = async ({ queryKey, signal }) => {
  const [, sectionId, uptoDate] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_ATTENDANCE_ANALYTICS, {
    params: { section: sectionId, uptoDate },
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

/* ---------------------------------------------------------
   PDF generation
--------------------------------------------------------- */

const buildAttendancePdf = ({ section, uptoDate, subjects, students }) => {
  const doc = new jsPDF({ orientation: "landscape" });

  const generatedOn = new Date().toLocaleDateString("en-IN");

  doc.setFontSize(16);
  doc.setFont(undefined, "bold");
  doc.text("Attendance Report", 14, 16);

  doc.setFontSize(10);
  doc.setFont(undefined, "normal");

  const metaLines = [
    `Section: ${section?.sectionName ?? "-"}`,
    `Course: ${section?.course ?? "-"}`,
    section?.semester ? `Semester: ${section.semester}` : null,
    `Attendance up to: ${new Date(uptoDate).toLocaleDateString("en-IN")}`,
    `Generated on: ${generatedOn}`,
  ].filter(Boolean);

  metaLines.forEach((line, idx) => {
    doc.text(line, 14, 24 + idx * 5);
  });

  const startY = 24 + metaLines.length * 5 + 4;

 const head = [
   [
     "Student",
     "Login ID",
     ...subjects.map((s) => `${s.name} (${s.code})`),
     "Overall %",
   ],
 ];

  const body = students.map((entry) => {
    const subjectCells = entry.subjectWise.map((sw) =>
      sw.totalClasses === 0 ? "--" : `${sw.percentage}%`,
    );
    const overallCell =
      entry.overall.totalClasses === 0 ? "--" : `${entry.overall.percentage}%`;

    return [
      entry.student?.name ?? "-",
      entry.student?.loginId ?? "-",
      ...subjectCells,
      overallCell,
    ];
  });

  autoTable(doc, {
    head,
    body,
    startY,
    styles: { fontSize: 9, cellPadding: 2.5 },
    headStyles: { fillColor: [0, 56, 168], textColor: 255, fontStyle: "bold" },
    columnStyles: { 0: { fontStyle: "bold" } },
  });

  const fileSafeSection = (section?.sectionName ?? "section").replace(
    /\s+/g,
    "_",
  );
  doc.save(`Attendance_${fileSafeSection}_upto_${uptoDate}.pdf`);
};

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */

const DownloadAttendance = () => {
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [uptoDate, setUptoDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const pdfErrorRef = useRef(null);

  const { data: timetableData, isLoading: isSectionsLoading } = useQuery({
    queryKey: ["teacher-sections-download"],
    queryFn: fetchTeacherSections,
    staleTime: 60_000,
  });

  const sections = useMemo(() => {
    const slots = timetableData?.data ?? [];
    const seen = new Set();
    const list = [];
    slots.forEach((slot) => {
      const sec = slot.section;
      if (sec?._id && !seen.has(sec._id)) {
        seen.add(sec._id);
        list.push(sec);
      }
    });
    return list;
  }, [timetableData]);

  const selectedSection = useMemo(
    () => sections.find((s) => s._id === selectedSectionId) ?? null,
    [sections, selectedSectionId],
  );

  // Fetched quietly to feed the PDF — not rendered as a preview.
  const {
    data: analyticsData,
    isLoading: isAnalyticsLoading,
    isFetching: isAnalyticsFetching,
    isError,
  } = useQuery({
    queryKey: ["attendance-analytics-download", selectedSectionId, uptoDate],
    queryFn: fetchSectionAttendanceUpto,
    enabled: Boolean(selectedSectionId && uptoDate),
    staleTime: 30_000,
  });

  const handleSelectSection = useCallback((id) => {
    setSelectedSectionId(id);
  }, []);

  const handleDateChange = useCallback((e) => {
    setUptoDate(e.target.value);
  }, []);

  const subjects = useMemo(
    () => analyticsData?.data?.subjects ?? [],
    [analyticsData],
  );
  const students = useMemo(
    () => analyticsData?.data?.students ?? [],
    [analyticsData],
  );

  const isDataReady =
    !isAnalyticsLoading &&
    !isAnalyticsFetching &&
    !isError &&
    students.length > 0 &&
    subjects.length > 0;

  const canDownload =
    Boolean(selectedSectionId) && Boolean(uptoDate) && isDataReady;

  const handleDownload = useCallback(() => {
    if (!canDownload) return;
    pdfErrorRef.current = null;
    setIsGeneratingPdf(true);
    try {
      buildAttendancePdf({
        section: selectedSection,
        uptoDate,
        subjects,
        students,
      });
    } catch (err) {
      pdfErrorRef.current = "Could not generate the PDF. Please try again.";
    } finally {
      setIsGeneratingPdf(false);
    }
  }, [canDownload, selectedSection, uptoDate, subjects, students]);

  const helperText = useMemo(() => {
    if (!selectedSectionId) return "Select a section to continue.";
    if (isAnalyticsLoading || isAnalyticsFetching)
      return "Checking attendance data...";
    if (isError) return "Could not load attendance for this section.";
    if (students.length === 0)
      return "No students assigned to this section yet.";
    if (subjects.length === 0)
      return "No subjects scheduled for you in this section.";
    return null;
  }, [
    selectedSectionId,
    isAnalyticsLoading,
    isAnalyticsFetching,
    isError,
    students,
    subjects,
  ]);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 p-6">
        <h2 className="text-sm font-bold text-neutral-900">
          Download Attendance
        </h2>
        <p className="mt-1 text-xs text-neutral-500">
          Pick a section and a date, then export the attendance as a PDF.
        </p>
      </div>

      <div className="p-6 space-y-4">
        {isSectionsLoading ? (
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your sections...
          </div>
        ) : sections.length === 0 ? (
          <p className="text-sm text-neutral-400">
            No lectures assigned to you in the timetable yet.
          </p>
        ) : (
          <SectionTabs
            sections={sections}
            selectedId={selectedSectionId}
            onSelect={handleSelectSection}
          />
        )}

        <div className="flex flex-wrap items-end gap-3">
         
          <button
            type="button"
            onClick={handleDownload}
            disabled={!canDownload || isGeneratingPdf}
            className="flex items-center gap-2 rounded-xl bg-[#0038a8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#002d86] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isGeneratingPdf ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}
            Download PDF
          </button>
        </div>

        {helperText && <p className="text-xs text-neutral-400">{helperText}</p>}
        {pdfErrorRef.current && (
          <p className="text-xs text-red-500">{pdfErrorRef.current}</p>
        )}
      </div>
    </div>
  );
};

export default memo(DownloadAttendance);
