
import {
  memo,
  forwardRef,
  useCallback,
  useMemo,
  useState,
  useEffect,
} from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import {
  Search,
  Loader2,
  UserRound,
  CheckSquare,
  Square,
  UserMinus,
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

// const COURSES = ["BCA", "BBA", "MCA", "MBA", "BTECH", "MTECH"];
const COURSES = [
  "BCA",
  "BCA DIPLOMA 6 MONTH",
  "BCA DIPLOMA 1 YEAR",
  "B.COM (H)",
  "BBA",
  "B.SC (FD)",
  "BHMCT",
];
function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

/* ---------------------------------------------------------
   API calls
--------------------------------------------------------- */
const fetchMySections = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_SECTIONS, {
    signal,
  });
  return data;
};

// NOTE: GET_USERS (authusers/allusers) is a generic "all users" endpoint.
// It only supports search (by loginId), role, status, and sort on the
// server, and paginates results (limit 20 per page). We page through
// results with left/right page controls below, so students past the
// first page aren't silently dropped. Course filtering happens
// client-side (see availableStudents below), as does excluding students
// already assigned to a section.
const fetchStudents = async ({ queryKey, signal }) => {
  const [, params] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_USERS, {
    params: {
      ...params,
      role: "student",
      status: "true",
    },
    signal,
  });
  return data;
};

const fetchSectionStudents = async ({ queryKey, signal }) => {
  const [, sectionId] = queryKey;
  const { data } = await axiosInstance.get(
    API_PATHS.GET_SECTION_STUDENTS(sectionId),
    { signal },
  );
  return data;
};

// Ids of students assigned to ANY active section, across all sections —
// not just the currently selected one. This is what makes an already
// assigned student disappear from "Available Students" globally, until
// that assignment's isActive becomes false.
const fetchAssignedStudentIds = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_ASSIGNED_STUDENT_IDS, {
    signal,
  });
  return data;
};

// Removes a single student from a section (soft-deletes the assignment),
// freeing them up immediately to be assigned elsewhere.
const removeStudentFromSection = async (assignmentId) => {
  const { data } = await axiosInstance.patch(
    API_PATHS.REMOVE_STUDENT_FROM_SECTION(assignmentId),
  );
  return data;
};

/* ---------------------------------------------------------
   Sub-components
--------------------------------------------------------- */

const CourseFilter = memo(function CourseFilter({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-44"
    >
      <option value="all">All Courses</option>
      {COURSES.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  );
});

const SectionPill = memo(function SectionPill({
  section,
  isSelected,
  onSelect,
}) {
  const handleClick = useCallback(() => {
    onSelect(section._id, section.course);
  }, [onSelect, section._id, section.course]);

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition ${
        isSelected
          ? "border-[#0038a8] bg-blue-50/70 text-[#0038a8]"
          : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
      }`}
    >
      {section.sectionName}
      <span className="ml-1.5 text-xs font-medium text-neutral-400">
        {section.course} · Y{section.year} S{section.semester}
      </span>
    </button>
  );
});

const SearchInput = memo(
  forwardRef(function SearchInput({ value, onChange }, ref) {
    return (
      <div className="relative w-full">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
        />
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={onChange}
          placeholder="Search student by name or login ID..."
          className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-9 pr-3 text-sm text-neutral-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
        />
      </div>
    );
  }),
);

const StudentCheckboxRow = memo(function StudentCheckboxRow({
  student,
  isChecked,
  onToggle,
}) {
  const handleToggle = useCallback(() => {
    onToggle(student._id);
  }, [onToggle, student._id]);

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-neutral-50"
    >
      {isChecked ? (
        <CheckSquare size={18} className="shrink-0 text-[#0038a8]" />
      ) : (
        <Square size={18} className="shrink-0 text-neutral-300" />
      )}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
        <UserRound size={14} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-neutral-900">
          {student.name}
        </p>
        <p className="truncate text-xs text-neutral-400">
          {student.loginId}
          {student.course ? ` · ${student.course}` : ""}
        </p>
      </div>
    </button>
  );
});

const AssignedStudentRow = memo(function AssignedStudentRow({
  assignment,
  onRemove,
  isRemoving,
}) {
  const student = assignment.student;

  const handleRemove = useCallback(() => {
    onRemove(assignment._id);
  }, [onRemove, assignment._id]);

  return (
    <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <UserRound size={14} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-neutral-900">
          {student?.name ?? "—"}
        </p>
        <p className="truncate text-xs text-neutral-400">
          {student?.loginId ?? ""}
        </p>
      </div>
      <button
        type="button"
        onClick={handleRemove}
        disabled={isRemoving}
        title="Remove from section"
        className="flex shrink-0 items-center justify-center rounded-lg p-2 text-neutral-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isRemoving ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <UserMinus size={16} />
        )}
      </button>
    </div>
  );
});

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */
const ManageStudents = () => {
  const queryClient = useQueryClient();

  const [selectedCourse, setSelectedCourse] = useState("all");
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentCourseFilter, setStudentCourseFilter] = useState("all");
  const [studentsPage, setStudentsPage] = useState(1);
  const [selectedStudentIds, setSelectedStudentIds] = useState(() => new Set());
  const [assignError, setAssignError] = useState("");
  const [assignSuccess, setAssignSuccess] = useState("");

  const debouncedSearch = useDebouncedValue(studentSearch, 400);

  // One call fetches ALL of the mentor's sections; course filtering happens
  // client-side so switching the course dropdown never triggers a new request.
  const { data: mySectionsData, isLoading: isSectionsLoading } = useQuery({
    queryKey: ["my-sections"],
    queryFn: fetchMySections,
    staleTime: 60_000,
  });

  const allSections = mySectionsData?.data ?? [];

  const filteredSections = useMemo(() => {
    if (selectedCourse === "all") return allSections;
    return allSections.filter((s) => s.course === selectedCourse);
  }, [allSections, selectedCourse]);

  // Fetched via GET_USERS (authusers/allusers), one page at a time —
  // Prev/Next buttons switch pages and refetch (see pagination controls
  // in the JSX below).
  const studentsParams = useMemo(
    () => ({ page: studentsPage, limit: 20, search: debouncedSearch }),
    [studentsPage, debouncedSearch],
  );

  const { data: studentsData, isLoading: isStudentsLoading } = useQuery({
    queryKey: ["all-students", studentsParams],
    queryFn: fetchStudents,
    enabled: Boolean(selectedSectionId),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });

  const { data: sectionStudentsData, isLoading: isSectionStudentsLoading } =
    useQuery({
      queryKey: ["section-students", selectedSectionId],
      queryFn: fetchSectionStudents,
      enabled: Boolean(selectedSectionId),
      staleTime: 15_000,
    });

  const sectionStudents = sectionStudentsData?.data ?? [];

  // Global set of student ids already assigned to ANY active section —
  // this is what excludes a student from "Available Students" no matter
  // which section they were assigned to, until that assignment is
  // deactivated.
  const { data: assignedIdsData, isLoading: isAssignedIdsLoading } = useQuery({
    queryKey: ["assigned-student-ids"],
    queryFn: fetchAssignedStudentIds,
    enabled: Boolean(selectedSectionId),
    staleTime: 15_000,
  });

  const assignedStudentIds = useMemo(() => {
    return new Set(assignedIdsData?.data ?? []);
  }, [assignedIdsData]);

  const allStudents = studentsData?.data ?? [];
  const studentsPagination = studentsData?.pagination;

  const availableStudents = useMemo(() => {
    return allStudents.filter((student) => {
      if (assignedStudentIds.has(student._id)) return false;
      if (
        studentCourseFilter !== "all" &&
        student.course !== studentCourseFilter
      ) {
        return false;
      }
      return true;
    });
  }, [allStudents, assignedStudentIds, studentCourseFilter]);

  const [removingAssignmentId, setRemovingAssignmentId] = useState(null);

  const assignMutation = useMutation({
    mutationFn: (payload) =>
      axiosInstance.post(API_PATHS.ASSIGN_STUDENTS, payload),
    retry: 0,
    onMutate: () => {
      setAssignError("");
      setAssignSuccess("");
    },
    onSuccess: (res) => {
      setAssignSuccess(res?.data?.message || "Students assigned successfully.");
      setSelectedStudentIds(new Set());
      queryClient.invalidateQueries({ queryKey: ["all-students"] });
      queryClient.invalidateQueries({ queryKey: ["assigned-student-ids"] });
      queryClient.invalidateQueries({
        queryKey: ["section-students", selectedSectionId],
      });
    },
    onError: (error) => {
      setAssignError(
        error?.response?.data?.message || "Failed to assign students.",
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: (assignmentId) => removeStudentFromSection(assignmentId),
    retry: 0,
    onMutate: (assignmentId) => {
      setAssignError("");
      setAssignSuccess("");
      setRemovingAssignmentId(assignmentId);
    },
    onSuccess: (res) => {
      setAssignSuccess(
        res?.message || "Student removed from section successfully.",
      );
      queryClient.invalidateQueries({ queryKey: ["all-students"] });
      queryClient.invalidateQueries({ queryKey: ["assigned-student-ids"] });
      queryClient.invalidateQueries({
        queryKey: ["section-students", selectedSectionId],
      });
    },
    onError: (error) => {
      setAssignError(
        error?.response?.data?.message || "Failed to remove student.",
      );
    },
    onSettled: () => {
      setRemovingAssignmentId(null);
    },
  });

  const handleCourseChange = useCallback((e) => {
    setSelectedCourse(e.target.value);
    setSelectedSectionId(null);
    setSelectedStudentIds(new Set());
  }, []);

  const handleSelectSection = useCallback((id, sectionCourse) => {
    setSelectedSectionId((prev) => (prev === id ? prev : id));
    setSelectedStudentIds(new Set());
    setStudentCourseFilter(sectionCourse || "all");
    setStudentsPage(1);
    setAssignError("");
    setAssignSuccess("");
  }, []);

  const handleSearchChange = useCallback((e) => {
    setStudentSearch(e.target.value);
    setStudentsPage(1);
  }, []);

  const handleStudentCourseFilterChange = useCallback((e) => {
    setStudentCourseFilter(e.target.value);
  }, []);

  const handlePrevStudentsPage = useCallback(() => {
    setStudentsPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const handleNextStudentsPage = useCallback(() => {
    setStudentsPage((prev) => (studentsPagination?.hasNext ? prev + 1 : prev));
  }, [studentsPagination]);

  const handleToggleStudent = useCallback((id) => {
    setSelectedStudentIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleRemoveStudent = useCallback(
    (assignmentId) => {
      removeMutation.mutate(assignmentId);
    },
    [removeMutation],
  );

  const handleAssign = useCallback(() => {
    if (!selectedSectionId || selectedStudentIds.size === 0) return;

    assignMutation.mutate({
      section: selectedSectionId,
      students: Array.from(selectedStudentIds),
    });
  }, [assignMutation, selectedSectionId, selectedStudentIds]);

  const selectedCount = selectedStudentIds.size;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 p-6">
        <h1 className="text-xl font-bold text-neutral-900">Manage Students</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Filter your sections by course and assign students.
        </p>
      </div>

      <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:items-center">
        <CourseFilter value={selectedCourse} onChange={handleCourseChange} />
      </div>

      <div className="border-b border-neutral-100 p-6">
        {isSectionsLoading ? (
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your sections...
          </div>
        ) : filteredSections.length === 0 ? (
          <p className="text-sm text-neutral-400">
            No sections found for this course.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {filteredSections.map((section) => (
              <SectionPill
                key={section._id}
                section={section}
                isSelected={selectedSectionId === section._id}
                onSelect={handleSelectSection}
              />
            ))}
          </div>
        )}
      </div>

      {selectedSectionId && (
        <div className="grid grid-cols-1 gap-0 md:grid-cols-2">
          {/* Left: unassigned students to pick from */}
          <div className="border-b border-neutral-100 p-6 md:border-b-0 md:border-r">
            <h3 className="mb-3 text-sm font-bold text-neutral-900">
              Available Students
            </h3>

            <div className="mb-3 flex flex-col gap-2 sm:flex-row">
              <select
                value={studentCourseFilter}
                onChange={handleStudentCourseFilterChange}
                className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-40"
              >
                <option value="all">All Courses</option>
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <SearchInput
                value={studentSearch}
                onChange={handleSearchChange}
              />
            </div>

            <div className="max-h-96 overflow-y-auto rounded-xl border border-neutral-100">
              {isStudentsLoading || isAssignedIdsLoading ? (
                <div className="flex items-center justify-center gap-2 p-6 text-sm text-neutral-400">
                  <Loader2 size={16} className="animate-spin" />
                  Loading students...
                </div>
              ) : availableStudents.length === 0 ? (
                <p className="p-6 text-center text-sm text-neutral-400">
                  No unassigned students found.
                </p>
              ) : (
                availableStudents.map((student) => (
                  <StudentCheckboxRow
                    key={student._id}
                    student={student}
                    isChecked={selectedStudentIds.has(student._id)}
                    onToggle={handleToggleStudent}
                  />
                ))
              )}
            </div>

            {studentsPagination && studentsPagination.totalPages > 1 && (
              <div className="mt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePrevStudentsPage}
                  disabled={!studentsPagination.hasPrev || isStudentsLoading}
                  className="flex items-center justify-center rounded-xl border border-neutral-200 px-3 py-2 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  ← Prev
                </button>
                <span className="text-xs font-medium text-neutral-400">
                  Page {studentsPagination.currentPage} of{" "}
                  {studentsPagination.totalPages}
                </span>
                <button
                  type="button"
                  onClick={handleNextStudentsPage}
                  disabled={!studentsPagination.hasNext || isStudentsLoading}
                  className="flex items-center justify-center rounded-xl border border-neutral-200 px-3 py-2 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next →
                </button>
              </div>
            )}
          </div>

          {/* Right: already assigned to this section */}
          <div className="p-6">
            <h3 className="mb-3 text-sm font-bold text-neutral-900">
              Currently in this Section
            </h3>

            <div className="max-h-96 overflow-y-auto rounded-xl border border-neutral-100">
              {isSectionStudentsLoading ? (
                <div className="flex items-center justify-center gap-2 p-6 text-sm text-neutral-400">
                  <Loader2 size={16} className="animate-spin" />
                  Loading...
                </div>
              ) : sectionStudents.length === 0 ? (
                <p className="p-6 text-center text-sm text-neutral-400">
                  No students assigned yet.
                </p>
              ) : (
                sectionStudents.map((assignment) => (
                  <AssignedStudentRow
                    key={assignment._id}
                    assignment={assignment}
                    onRemove={handleRemoveStudent}
                    isRemoving={removingAssignmentId === assignment._id}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {selectedSectionId && (
        <div className="flex flex-col gap-3 border-t border-neutral-100 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {assignError && (
              <p className="text-xs font-medium text-red-600">{assignError}</p>
            )}
            {assignSuccess && (
              <p className="text-xs font-medium text-emerald-600">
                {assignSuccess}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAssign}
            disabled={selectedCount === 0 || assignMutation.isPending}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {assignMutation.isPending && (
              <Loader2 size={14} className="animate-spin" />
            )}
            Assign Selected ({selectedCount})
          </button>
        </div>
      )}
    </div>
  );
};

export default memo(ManageStudents);