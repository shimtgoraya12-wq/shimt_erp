import { memo, forwardRef, useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Loader2, UserRound, BookOpen, Plus, X } from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

const todayStr = () => new Date().toISOString().slice(0, 10);

/* ---------------------------------------------------------
   API calls
--------------------------------------------------------- */
const fetchStudents = async ({ queryKey, signal }) => {
  const [, params] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_USERS, {
    params: { ...params, role: "student", status: "true" },
    signal,
  });
  return data;
};

const fetchIssuedBooks = async ({ queryKey, signal }) => {
  const [, params] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_ISSUED_BOOKS, {
    params,
    signal,
  });
  return data;
};

/* ---------------------------------------------------------
   Sub-components
--------------------------------------------------------- */

const SearchInput = memo(
  forwardRef(function SearchInput({ value, onChange, placeholder }, ref) {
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
          placeholder={placeholder}
          className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-9 pr-3 text-sm text-neutral-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
        />
      </div>
    );
  }),
);

const StudentListItem = memo(function StudentListItem({
  student,
  isSelected,
  onSelect,
}) {
  const handleClick = useCallback(() => {
    onSelect(student);
  }, [onSelect, student]);

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
        isSelected ? "bg-blue-50/70" : "hover:bg-neutral-50"
      }`}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
        <UserRound size={16} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-neutral-900">
          {student.name}
        </p>
        <p className="truncate text-xs text-neutral-400">{student.loginId}</p>
      </div>
    </button>
  );
});

const StatusBadge = memo(function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        status === "returned"
          ? "bg-emerald-50 text-emerald-600"
          : "bg-amber-50 text-amber-600"
      }`}
    >
      {status === "returned" ? "Returned" : "Issued"}
    </span>
  );
});

const IssueRow = memo(function IssueRow({ issue, onMarkReturned, isSaving }) {
  const handleClick = useCallback(() => {
    onMarkReturned(issue._id);
  }, [onMarkReturned, issue._id]);

  const formattedReturnDate = new Date(issue.returnDate).toLocaleDateString(
    "en-IN",
    { day: "2-digit", month: "short", year: "numeric" },
  );

  return (
    <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <BookOpen size={14} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-neutral-900">
              {issue.bookName}
            </p>
            {issue.description && (
              <p className="truncate text-xs text-neutral-400">
                {issue.description}
              </p>
            )}
          </div>
        </div>
      </td>
      <td className="px-3 py-3 text-sm text-neutral-700">
        {issue.student?.name}
        <span className="ml-1 text-xs text-neutral-400">
          ({issue.student?.loginId})
        </span>
      </td>
      <td className="px-3 py-3 text-center text-sm text-neutral-600">
        {formattedReturnDate}
      </td>
      <td className="px-3 py-3 text-center">
        <StatusBadge status={issue.status} />
      </td>
      <td className="px-3 py-3 text-right">
        {issue.status === "issued" && (
          <button
            type="button"
            onClick={handleClick}
            disabled={isSaving}
            className="rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              "Mark Returned"
            )}
          </button>
        )}
      </td>
    </tr>
  );
});

const IssueBookModal = memo(function IssueBookModal({
  isOpen,
  onClose,
  onIssue,
  isSubmitting,
  serverError,
  student,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { bookName: "", description: "", returnDate: "" },
  });

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const submitHandler = useCallback(
    (values) => {
      onIssue(values, { onSuccess: () => reset() });
    },
    [onIssue, reset],
  );

  if (!isOpen || !student) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">Issue Book</h2>
            <p className="mt-0.5 text-xs text-neutral-400">
              To {student.name} ({student.loginId})
            </p>
          </div>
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
              Book Name
            </label>
            <input
              {...register("bookName", { required: "Book name is required" })}
              placeholder="e.g. Introduction to Algorithms"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.bookName && (
              <p className="mt-1 text-xs text-red-500">
                {errors.bookName.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Description{" "}
              <span className="font-normal text-neutral-400">(optional)</span>
            </label>
            <textarea
              {...register("description", {
                maxLength: { value: 500, message: "Max 500 characters" },
              })}
              rows={3}
              placeholder="e.g. Author, edition, notes..."
              className="w-full resize-none rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Return Date
            </label>
            <input
              type="date"
              min={todayStr()}
              {...register("returnDate", {
                required: "Return date is required",
              })}
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.returnDate && (
              <p className="mt-1 text-xs text-red-500">
                {errors.returnDate.message}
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
              disabled={isSubmitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              Issue Book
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
const IssueBook = () => {
  const queryClient = useQueryClient();

  const [studentSearch, setStudentSearch] = useState("");
  const [issueSearch, setIssueSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [issueError, setIssueError] = useState("");
  const [returningId, setReturningId] = useState(null);

  const debouncedStudentSearch = useDebouncedValue(studentSearch, 400);
  const debouncedIssueSearch = useDebouncedValue(issueSearch, 400);

  const { data: studentsData, isLoading: isStudentsLoading } = useQuery({
    queryKey: [
      "library-students",
      { search: debouncedStudentSearch, limit: 20 },
    ],
    queryFn: fetchStudents,
    enabled: debouncedStudentSearch.trim().length > 0,
    staleTime: 30_000,
  });

  const issueParams = {
    ...(statusFilter !== "all" && { status: statusFilter }),
    ...(debouncedIssueSearch.trim() && { search: debouncedIssueSearch }),
  };

  const { data: issuesData, isLoading: isIssuesLoading } = useQuery({
    queryKey: ["issued-books", issueParams],
    queryFn: fetchIssuedBooks,
    staleTime: 15_000,
  });

  const issueMutation = useMutation({
    mutationFn: (payload) =>
      axiosInstance.post(API_PATHS.ISSUE_BOOK, {
        ...payload,
        student: selectedStudent?._id,
      }),
    onMutate: () => setIssueError(""),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issued-books"] });
      setIsModalOpen(false);
      setSelectedStudent(null);
    },
    onError: (error) => {
      setIssueError(error?.response?.data?.message || "Failed to issue book.");
    },
  });

  const returnMutation = useMutation({
    mutationFn: (id) => axiosInstance.patch(API_PATHS.MARK_BOOK_RETURNED(id)),
    onMutate: (id) => setReturningId(id),
    onSettled: () => {
      setReturningId(null);
      queryClient.invalidateQueries({ queryKey: ["issued-books"] });
    },
  });

  const handleStudentSearchChange = useCallback((e) => {
    setStudentSearch(e.target.value);
  }, []);

  const handleIssueSearchChange = useCallback((e) => {
    setIssueSearch(e.target.value);
  }, []);

  const handleStatusChange = useCallback((e) => {
    setStatusFilter(e.target.value);
  }, []);

  const handleSelectStudent = useCallback((student) => {
    setSelectedStudent(student);
    setIssueError("");
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedStudent(null);
  }, []);

  const handleIssue = useCallback(
    (values, callbacks) => issueMutation.mutate(values, callbacks),
    [issueMutation],
  );

  const handleMarkReturned = useCallback(
    (id) => returnMutation.mutate(id),
    [returnMutation],
  );

  const students = studentsData?.data ?? [];
  const issues = issuesData?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-neutral-900">
          Issue a New Book
        </h2>
        <p className="mb-3 text-xs text-neutral-500">
          Search a student by name or login ID, then select them to issue a
          book.
        </p>

        <SearchInput
          value={studentSearch}
          onChange={handleStudentSearchChange}
          placeholder="Search student by name or login ID..."
        />

        <div className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-neutral-100">
          {!debouncedStudentSearch.trim() ? (
            <p className="p-4 text-center text-sm text-neutral-400">
              Start typing to search for a student.
            </p>
          ) : isStudentsLoading ? (
            <div className="flex items-center justify-center gap-2 p-4 text-sm text-neutral-400">
              <Loader2 size={16} className="animate-spin" />
              Searching...
            </div>
          ) : students.length === 0 ? (
            <p className="p-4 text-center text-sm text-neutral-400">
              No students found.
            </p>
          ) : (
            students.map((student) => (
              <StudentListItem
                key={student._id}
                student={student}
                isSelected={selectedStudent?._id === student._id}
                onSelect={handleSelectStudent}
              />
            ))
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-bold text-neutral-900">
            All Issued Books
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row">
            <SearchInput
              value={issueSearch}
              onChange={handleIssueSearchChange}
              placeholder="Search by student..."
            />
            <select
              value={statusFilter}
              onChange={handleStatusChange}
              className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All Status</option>
              <option value="issued">Issued</option>
              <option value="returned">Returned</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
                <th className="px-4 py-3">Book</th>
                <th className="px-3 py-3">Student</th>
                <th className="px-3 py-3 text-center">Return Date</th>
                <th className="px-3 py-3 text-center">Status</th>
                <th className="px-3 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {isIssuesLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-sm text-neutral-400"
                  >
                    <Loader2 size={18} className="mx-auto mb-2 animate-spin" />
                    Loading...
                  </td>
                </tr>
              ) : issues.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-sm text-neutral-400"
                  >
                    No books issued yet.
                  </td>
                </tr>
              ) : (
                issues.map((issue) => (
                  <IssueRow
                    key={issue._id}
                    issue={issue}
                    onMarkReturned={handleMarkReturned}
                    isSaving={returningId === issue._id}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <IssueBookModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onIssue={handleIssue}
        isSubmitting={issueMutation.isPending}
        serverError={issueError}
        student={selectedStudent}
      />
    </div>
  );
};

export default memo(IssueBook);
