import {
  memo,
  forwardRef,
  useCallback,
  useMemo,
  useState,
  useEffect,
} from "react";
import { useForm } from "react-hook-form";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import {
  Plus,
  Search,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  BookOpen,
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const PAGE_LIMIT = 10;
const YEAR_OPTIONS = [1, 2, 3, 4, 5];
const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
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
/* ---------------------------------------------------------
   Debounce hook — search box needs it (typing), dropdowns don't
--------------------------------------------------------- */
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
const fetchSections = async ({ queryKey, signal }) => {
  const [, params] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_SECTIONS, {
    params,
    signal,
  });
  return data;
};

// Active mentors only — used to populate the dropdown in the create form.
const fetchMentors = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_USERS, {
    params: { role: "mentor", status: "true", limit: 100 },
    signal,
  });
  return data;
};

/* ---------------------------------------------------------
   Presentational sub-components (module-level, memoized)
--------------------------------------------------------- */

const SearchInput = memo(
  forwardRef(function SearchInput({ value, onChange }, ref) {
    return (
      <div className="relative w-full sm:w-72">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
        />
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={onChange}
          placeholder="Search by Section Name..."
          className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-9 pr-3 text-sm text-neutral-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
        />
      </div>
    );
  }),
);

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

const StatusFilter = memo(function StatusFilter({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    >
      <option value="all">All Status</option>
      <option value="true">Active</option>
      <option value="false">Inactive</option>
    </select>
  );
});

const StatusBadge = memo(function StatusBadge({ isActive }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
        isActive
          ? "bg-emerald-50 text-emerald-600"
          : "bg-neutral-100 text-neutral-500"
      }`}
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
});

const SectionRow = memo(function SectionRow({
  section,
  onToggleStatus,
  isToggling,
}) {
  const handleClick = useCallback(() => {
    onToggleStatus(section._id, section.isActive);
  }, [onToggleStatus, section._id, section.isActive]);

  return (
    <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <BookOpen size={16} />
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-900">
              {section.sectionName}
            </p>
            <p className="text-xs text-neutral-400">{section.course}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5 text-sm text-neutral-600">
        Year {section.year}
      </td>
      <td className="px-4 py-3.5 text-sm text-neutral-600">
        Sem {section.semester}
      </td>
      <td className="px-4 py-3.5 text-sm text-neutral-600">
        {section.mentor?.name ?? "—"}
        {section.mentor?.loginId && (
          <span className="ml-1 text-xs text-neutral-400">
            ({section.mentor.loginId})
          </span>
        )}
      </td>
      <td className="px-4 py-3.5">
        <StatusBadge isActive={section.isActive} />
      </td>
      <td className="px-4 py-3.5 text-right">
        <button
          type="button"
          onClick={handleClick}
          disabled={isToggling}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            section.isActive
              ? "border-red-200 text-red-600 hover:bg-red-50"
              : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
          }`}
        >
          {isToggling ? (
            <Loader2 size={13} className="animate-spin" />
          ) : section.isActive ? (
            "Deactivate"
          ) : (
            "Activate"
          )}
        </button>
      </td>
    </tr>
  );
});

const Pagination = memo(function Pagination({
  currentPage,
  totalPages,
  hasNext,
  hasPrev,
  onPrev,
  onNext,
}) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-neutral-100 px-4 py-3.5">
      <span className="text-xs font-medium text-neutral-500">
        Page {currentPage} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={!hasPrev}
          className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!hasNext}
          className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
});

const CreateSectionModal = memo(function CreateSectionModal({
  isOpen,
  onClose,
  onCreate,
  isSubmitting,
  serverError,
  mentors,
  isMentorsLoading,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      sectionName: "",
      course: "",
      year: 1,
      semester: 1,
      mentor: "",
    },
  });

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const submitHandler = useCallback(
    (values) => {
      onCreate(
        {
          ...values,
          year: Number(values.year),
          semester: Number(values.semester),
        },
        {
          onSuccess: () => reset(),
        },
      );
    },
    [onCreate, reset],
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900">Create Section</h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Section Name
            </label>
            <input
              {...register("sectionName", {
                required: "Section name is required",
              })}
              placeholder="e.g. A"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.sectionName && (
              <p className="mt-1 text-xs text-red-500">
                {errors.sectionName.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Course
            </label>
            <select
              {...register("course", { required: "Course is required" })}
              defaultValue=""
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="" disabled>
                Select a course
              </option>
              {COURSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.course && (
              <p className="mt-1 text-xs text-red-500">
                {errors.course.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-600">
                Year
              </label>
              <select
                {...register("year", { required: true })}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    Year {y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-600">
                Semester
              </label>
              <select
                {...register("semester", { required: true })}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {SEMESTER_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    Sem {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Mentor
            </label>
            <select
              {...register("mentor", { required: "Mentor is required" })}
              disabled={isMentorsLoading}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
            >
              <option value="">
                {isMentorsLoading ? "Loading mentors..." : "Select a mentor"}
              </option>
              {mentors.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} ({m.loginId})
                </option>
              ))}
            </select>
            {errors.mentor && (
              <p className="mt-1 text-xs text-red-500">
                {errors.mentor.message}
              </p>
            )}
            {!isMentorsLoading && mentors.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                No active mentors found. Create a mentor user first.
              </p>
            )}
          </div>

          {serverError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {serverError}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 rounded-xl border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || mentors.length === 0}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */
const Sections = () => {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [course, setCourse] = useState("all");
  const [status, setStatus] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [createError, setCreateError] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  const debouncedSearch = useDebouncedValue(searchInput, 400);

  // Only the free-text search needs debouncing; course/status are
  // dropdown selects, so they update the query immediately.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, course, status]);

  const queryParams = useMemo(
    () => ({
      page,
      limit: PAGE_LIMIT,
      search: debouncedSearch,
      course,
      status,
      sort: "-createdAt",
    }),
    [page, debouncedSearch, course, status],
  );

  const { data, isLoading, isError } = useQuery({
    queryKey: ["sections", queryParams],
    queryFn: fetchSections,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  // Mentors are only needed once the create modal opens — `enabled` stops
  // this from firing on every Sections page load.
  const { data: mentorsData, isLoading: isMentorsLoading } = useQuery({
    queryKey: ["mentors-active"],
    queryFn: fetchMentors,
    enabled: isModalOpen,
    staleTime: 5 * 60_000,
  });

  const createSectionMutation = useMutation({
    mutationFn: (payload) =>
      axiosInstance.post(API_PATHS.CREATE_SECTION, payload),
    onMutate: () => setCreateError(""),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sections"] });
      setIsModalOpen(false);
    },
    onError: (error) => {
      setCreateError(
        error?.response?.data?.message || "Failed to create section.",
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }) =>
      axiosInstance.patch(API_PATHS.UPDATE_SECTION_STATUS(id), { isActive }),
    onMutate: async ({ id, isActive }) => {
      setTogglingId(id);
      await queryClient.cancelQueries({ queryKey: ["sections"] });

      const previous = queryClient.getQueriesData({ queryKey: ["sections"] });

      queryClient.setQueriesData({ queryKey: ["sections"] }, (old) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: old.data.map((s) => (s._id === id ? { ...s, isActive } : s)),
        };
      });

      return { previous };
    },
    onError: (_err, _vars, context) => {
      context?.previous?.forEach(([key, value]) => {
        queryClient.setQueryData(key, value);
      });
    },
    onSettled: () => {
      setTogglingId(null);
      queryClient.invalidateQueries({ queryKey: ["sections"] });
    },
  });

  const handleSearchChange = useCallback((e) => {
    setSearchInput(e.target.value);
  }, []);

  const handleCourseChange = useCallback((e) => {
    setCourse(e.target.value);
  }, []);

  const handleStatusChange = useCallback((e) => {
    setStatus(e.target.value);
  }, []);

  const handleToggleStatus = useCallback(
    (id, currentStatus) => {
      statusMutation.mutate({ id, isActive: !currentStatus });
    },
    [statusMutation],
  );

  const handleOpenModal = useCallback(() => {
    setCreateError("");
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const handleCreateSection = useCallback(
    (values, callbacks) => {
      createSectionMutation.mutate(values, callbacks);
    },
    [createSectionMutation],
  );

  const handlePrevPage = useCallback(() => {
    setPage((p) => Math.max(p - 1, 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setPage((p) => p + 1);
  }, []);

  const sections = data?.data ?? [];
  const pagination = data?.pagination;
  const mentors = mentorsData?.data ?? [];

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Sections</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage all course sections and assigned mentors.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87]"
        >
          <Plus size={16} />
          Add Section
        </button>
      </div>

      <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center">
        <SearchInput value={searchInput} onChange={handleSearchChange} />
        <CourseFilter value={course} onChange={handleCourseChange} />
        <StatusFilter value={status} onChange={handleStatusChange} />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
              <th className="px-4 py-3">Section</th>
              <th className="px-4 py-3">Year</th>
              <th className="px-4 py-3">Semester</th>
              <th className="px-4 py-3">Mentor</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-neutral-400"
                >
                  <Loader2 size={18} className="mx-auto mb-2 animate-spin" />
                  Loading sections...
                </td>
              </tr>
            )}

            {isError && !isLoading && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-red-500"
                >
                  Failed to load sections. Please try again.
                </td>
              </tr>
            )}

            {!isLoading && !isError && sections.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-neutral-400"
                >
                  No sections found.
                </td>
              </tr>
            )}

            {!isLoading &&
              !isError &&
              sections.map((section) => (
                <SectionRow
                  key={section._id}
                  section={section}
                  onToggleStatus={handleToggleStatus}
                  isToggling={togglingId === section._id}
                />
              ))}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={pagination?.currentPage ?? 1}
        totalPages={pagination?.totalPages ?? 1}
        hasNext={pagination?.hasNext ?? false}
        hasPrev={pagination?.hasPrev ?? false}
        onPrev={handlePrevPage}
        onNext={handleNextPage}
      />

      <CreateSectionModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onCreate={handleCreateSection}
        isSubmitting={createSectionMutation.isPending}
        serverError={createError}
        mentors={mentors}
        isMentorsLoading={isMentorsLoading}
      />
    </div>
  );
};

export default memo(Sections);
