import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  Eye,
  Loader2,
  Users,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from "lucide-react";
import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const ASSIGNMENT_FILTERS = [
  { label: "All", value: "" },
  { label: "Assignment 1", value: "1" },
  { label: "Assignment 2", value: "2" },
];

// Reuses the same section+subject picker already built for the
// attendance module — the backend applies identical mentor/teacher
// ownership rules for assignments, so the picker data is valid here too.
const fetchTeachingAssignments = async () => {
  const { data } = await axiosInstance.get(API_PATHS.GET_TEACHER_ASSIGNMENTS);
  return data?.data ?? [];
};

const fetchSubmissions = async ({
  section,
  subject,
  assignmentNumber,
  page,
}) => {
  const params = { section, subject, page, limit: 20 };
  if (assignmentNumber) params.assignmentNumber = assignmentNumber;

  const { data } = await axiosInstance.get(
    API_PATHS.GET_SECTION_ASSIGNMENT_SUBMISSIONS,
    { params },
  );
  return data;
};

// Fetches the PDF as a blob (auth header attached by axiosInstance) and
// opens it in a new tab — matches the backend's "preview only, never a
// raw link" contract.
const previewSubmission = async (submissionId) => {
  const { data } = await axiosInstance.get(
    API_PATHS.PREVIEW_ASSIGNMENT(submissionId),
    { responseType: "blob" },
  );
  const blobUrl = URL.createObjectURL(
    new Blob([data], { type: "application/pdf" }),
  );
  window.open(blobUrl, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
};

const AssignmentCheck = () => {
  const {
    data: assignmentsData,
    isLoading: isPickerLoading,
    error: pickerError,
  } = useQuery({
    queryKey: ["teacher-assignment-picker"],
    queryFn: fetchTeachingAssignments,
  });

  const sections = useMemo(() => {
    if (!assignmentsData?.length) return [];
    const map = new Map();
    assignmentsData.forEach((item) => {
      if (item.section?._id && !map.has(item.section._id)) {
        map.set(item.section._id, item.section);
      }
    });
    return Array.from(map.values());
  }, [assignmentsData]);

  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [assignmentFilter, setAssignmentFilter] = useState("");
  const [page, setPage] = useState(1);
  const [previewingId, setPreviewingId] = useState(null);
  const [previewError, setPreviewError] = useState("");

  useEffect(() => {
    if (!selectedSectionId && sections.length) {
      setSelectedSectionId(sections[0]._id);
    }
  }, [sections, selectedSectionId]);

  const subjectsForSection = useMemo(() => {
    if (!assignmentsData?.length || !selectedSectionId) return [];
    const map = new Map();
    assignmentsData
      .filter((item) => item.section?._id === selectedSectionId)
      .forEach((item) => {
        if (item.subject?._id && !map.has(item.subject._id)) {
          map.set(item.subject._id, item.subject);
        }
      });
    return Array.from(map.values());
  }, [assignmentsData, selectedSectionId]);

  useEffect(() => {
    setSelectedSubjectId(subjectsForSection[0]?._id ?? null);
    setPage(1);
  }, [subjectsForSection]);

  const {
    data: submissionsResult,
    isLoading: isSubmissionsLoading,
    error: submissionsError,
  } = useQuery({
    queryKey: [
      "section-submissions",
      selectedSectionId,
      selectedSubjectId,
      assignmentFilter,
      page,
    ],
    queryFn: () =>
      fetchSubmissions({
        section: selectedSectionId,
        subject: selectedSubjectId,
        assignmentNumber: assignmentFilter,
        page,
      }),
    enabled: Boolean(selectedSectionId && selectedSubjectId),
    keepPreviousData: true,
  });

  const submissions = submissionsResult?.data ?? [];
  const pagination = submissionsResult?.pagination;

  const handlePreview = async (submissionId) => {
    setPreviewError("");
    setPreviewingId(submissionId);
    try {
      await previewSubmission(submissionId);
    } catch {
      setPreviewError("Could not open preview. Please try again.");
    } finally {
      setPreviewingId(null);
    }
  };

  if (isPickerLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="text-sm text-neutral-500">Loading your sections...</p>
      </div>
    );
  }

  if (pickerError || !sections.length) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
        <Users className="mx-auto h-12 w-12 text-neutral-300" />
        <p className="mt-4 text-sm font-semibold text-neutral-900">
          No Sections Assigned
        </p>
        <p className="text-xs text-neutral-400 mt-1">
          You aren't assigned to teach any section+subject yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-neutral-900">
          Assignment Submissions
        </h1>
        <p className="text-xs text-neutral-500 mt-1">
          Review PDF assignments submitted by students in your sections.
        </p>
      </div>

      {/* Section / Subject / Assignment filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={selectedSectionId ?? ""}
            onChange={(e) => setSelectedSectionId(e.target.value)}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 outline-none hover:border-neutral-300"
          >
            {sections.map((section) => (
              <option key={section._id} value={section._id}>
                {section.sectionName}
              </option>
            ))}
          </select>

          <select
            value={selectedSubjectId ?? ""}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            disabled={!subjectsForSection.length}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 outline-none hover:border-neutral-300 disabled:opacity-50"
          >
            {subjectsForSection.map((subject) => (
              <option key={subject._id} value={subject._id}>
                {subject.code} — {subject.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-neutral-100 p-1">
          {ASSIGNMENT_FILTERS.map((f) => (
            <button
              key={f.label}
              onClick={() => {
                setAssignmentFilter(f.value);
                setPage(1);
              }}
              className={`rounded-md px-3 py-1.5 text-[11px] font-bold transition-colors ${
                assignmentFilter === f.value
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-neutral-500 hover:text-neutral-700"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {previewError && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-600">
          {previewError}
        </div>
      )}

      {/* Submissions table */}
      <div className="rounded-2xl border border-neutral-200 bg-white shadow-xs overflow-hidden">
        {isSubmissionsLoading ? (
          <div className="flex min-h-[200px] items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          </div>
        ) : submissionsError ? (
          <div className="p-8 text-center text-xs font-semibold text-red-600">
            Could not load submissions. Please try again.
          </div>
        ) : !submissions.length ? (
          <div className="flex flex-col items-center justify-center gap-2 p-12 text-center">
            <Inbox className="h-10 w-10 text-neutral-300" />
            <p className="text-sm font-semibold text-neutral-900">
              No Submissions Yet
            </p>
            <p className="text-xs text-neutral-400">
              Nobody has submitted this assignment for the selected filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/70 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Roll No.</th>
                  <th className="px-4 py-3">Assignment</th>
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">Submitted On</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr
                    key={sub._id}
                    className="border-b border-neutral-50 last:border-0 hover:bg-neutral-50/50"
                  >
                    <td className="px-4 py-3 font-semibold text-neutral-800">
                      {sub.student?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-neutral-500">
                      {sub.student?.loginId ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">
                        Assignment {sub.assignmentNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-neutral-600">
                        <FileText size={13} className="text-neutral-400" />
                        <span className="max-w-[180px] truncate">
                          {sub.fileName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-neutral-500">
                      {new Date(sub.submittedAt).toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handlePreview(sub._id)}
                        disabled={previewingId === sub._id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-[11px] font-bold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
                      >
                        {previewingId === sub._id ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Eye size={12} />
                        )}
                        Preview
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-neutral-100 px-4 py-3">
            <p className="text-[11px] font-semibold text-neutral-400">
              Page {pagination.currentPage} of {pagination.totalPages} ·{" "}
              {pagination.totalRecords} total
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={!pagination.hasPrev}
                className="flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
              >
                <ChevronLeft size={13} />
                Prev
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={!pagination.hasNext}
                className="flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"
              >
                Next
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentCheck;
