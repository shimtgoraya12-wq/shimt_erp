
import { memo, forwardRef, useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Loader2, UserRound, IndianRupee, Plus, X } from "lucide-react";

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
const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "cheque", label: "Cheque" },
  { value: "other", label: "Other" },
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
const fetchStudents = async ({ queryKey, signal }) => {
  const [, params] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_USERS, {
    params: { ...params, role: "student", status: "true" },
    signal,
  });
  return data;
};

const fetchStudentFees = async ({ queryKey, signal }) => {
  const [, studentId] = queryKey;
  const { data } = await axiosInstance.get(
    API_PATHS.GET_STUDENT_FEES(studentId),
    {
      signal,
    },
  );
  return data;
};

/* ---------------------------------------------------------
   Sub-components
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
          placeholder="Search by name or login ID..."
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

const StudentListItem = memo(function StudentListItem({
  student,
  isSelected,
  onSelect,
}) {
  const handleClick = useCallback(() => {
    onSelect(student._id);
  }, [onSelect, student._id]);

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
        <p className="truncate text-xs text-neutral-400">
          {student.loginId} · {student.course ?? "No course"}
        </p>
      </div>
    </button>
  );
});

const statusConfig = (fee) => {
  if (fee.paidAmount >= fee.amount) {
    return { label: "Paid", className: "bg-emerald-50 text-emerald-600" };
  }
  if (fee.paidAmount > 0) {
    return { label: "Partial", className: "bg-amber-50 text-amber-600" };
  }
  return { label: "Pending", className: "bg-red-50 text-red-600" };
};

const AmountEditor = memo(function AmountEditor({ fee, onSave, isSaving }) {
  const [value, setValue] = useState(fee.amount);

  useEffect(() => {
    setValue(fee.amount);
  }, [fee.amount]);

  const handleChange = useCallback((e) => {
    setValue(e.target.value === "" ? 0 : Number(e.target.value));
  }, []);

  const handleBlurSave = useCallback(() => {
    if (value !== fee.amount) {
      onSave(fee._id, value);
    }
  }, [onSave, fee._id, fee.amount, value]);

  return (
    <input
      type="number"
      min={0}
      value={value}
      onChange={handleChange}
      onBlur={handleBlurSave}
      disabled={isSaving}
      className="w-24 rounded-lg border border-neutral-200 px-2 py-1.5 text-center text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
    />
  );
});

const FeeRow = memo(function FeeRow({
  fee,
  onSaveAmount,
  isSavingAmount,
  onOpenPay,
}) {
  const status = statusConfig(fee);
  const balance = fee.amount - fee.paidAmount;

  const handlePayClick = useCallback(() => {
    onOpenPay(fee);
  }, [onOpenPay, fee]);

  return (
    <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
      <td className="px-4 py-3 text-sm font-semibold text-neutral-900">
        Semester {fee.semester}
      </td>
      <td className="px-4 py-3">
        <AmountEditor
          fee={fee}
          onSave={onSaveAmount}
          isSaving={isSavingAmount}
        />
      </td>
      <td className="px-4 py-3 text-center text-sm font-medium text-emerald-600">
        {fee.paidAmount}
      </td>
      <td className="px-4 py-3 text-center text-sm font-medium text-neutral-600">
        {balance}
      </td>
      <td className="px-4 py-3 text-center">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}
        >
          {status.label}
        </span>
      </td>
      <td className="px-4 py-3 text-right">
        <button
          type="button"
          onClick={handlePayClick}
          disabled={balance <= 0}
          className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-[#0038a8] transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Record Payment
        </button>
      </td>
    </tr>
  );
});

const CreateStructureModal = memo(function CreateStructureModal({
  isOpen,
  onClose,
  onCreate,
  isSubmitting,
  serverError,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { startSemester: 1, amount: "" },
  });

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const submitHandler = useCallback(
    (values) => {
      onCreate(
        {
          startSemester: Number(values.startSemester),
          amount: Number(values.amount),
        },
        { onSuccess: () => reset() },
      );
    },
    [onCreate, reset],
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900">
            Create Fee Structure
          </h2>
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
              Starting Semester
            </label>
            <input
              type="number"
              min={1}
              {...register("startSemester", { required: true, min: 1 })}
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.startSemester && (
              <p className="mt-1 text-xs text-red-500">
                Starting semester is required.
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Amount (per semester)
            </label>
            <input
              type="number"
              min={0}
              {...register("amount", {
                required: "Amount is required",
                min: 0,
              })}
              placeholder="e.g. 45000"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.amount && (
              <p className="mt-1 text-xs text-red-500">
                {errors.amount.message}
              </p>
            )}
          </div>

          <p className="text-xs text-neutral-400">
            This will auto-create fee records from the starting semester through
            the course's final semester, with the same amount — editable
            individually later.
          </p>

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
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

const PayModal = memo(function PayModal({
  fee,
  onClose,
  onPay,
  isSaving,
  serverError,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { amount: "", method: "cash" } });

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const submitHandler = useCallback(
    (values) => {
      onPay(fee._id, Number(values.amount), values.method, {
        onSuccess: () => reset(),
      });
    },
    [onPay, fee, reset],
  );

  if (!fee) return null;

  const balance = fee.amount - fee.paidAmount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900">
            Record Payment — Sem {fee.semester}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mb-4 text-sm text-neutral-500">
          Remaining balance:{" "}
          <span className="font-semibold text-neutral-800">₹{balance}</span>
        </p>

        <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Payment Amount
            </label>
            <input
              type="number"
              min={1}
              max={balance}
              {...register("amount", {
                required: "Amount is required",
                min: { value: 1, message: "Amount must be positive" },
                max: { value: balance, message: `Cannot exceed ₹${balance}` },
              })}
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.amount && (
              <p className="mt-1 text-xs text-red-500">
                {errors.amount.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Payment Method
            </label>
            <select
              {...register("method", { required: true })}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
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
              disabled={isSaving}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving && <Loader2 size={14} className="animate-spin" />}
              Confirm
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
const Fees = () => {
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState("");
  const [course, setCourse] = useState("all");
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createError, setCreateError] = useState("");
  const [payTargetFee, setPayTargetFee] = useState(null);
  const [payError, setPayError] = useState("");
  const [savingAmountFeeId, setSavingAmountFeeId] = useState(null);

  const debouncedSearch = useDebouncedValue(searchInput, 400);

  const studentParams = {
    page: 1,
    limit: 30,
    search: debouncedSearch,
    ...(course !== "all" && { course }),
  };

  const { data: studentsData, isLoading: isStudentsLoading } = useQuery({
    queryKey: ["fee-students", studentParams],
    queryFn: fetchStudents,
    staleTime: 30_000,
  });

  const { data: feesData, isLoading: isFeesLoading } = useQuery({
    queryKey: ["student-fees", selectedStudentId],
    queryFn: fetchStudentFees,
    enabled: Boolean(selectedStudentId),
    staleTime: 10_000,
  });

  const createMutation = useMutation({
    mutationFn: (payload) =>
      axiosInstance.post(API_PATHS.CREATE_FEE_STRUCTURE, {
        ...payload,
        student: selectedStudentId,
      }),
    onMutate: () => setCreateError(""),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["student-fees", selectedStudentId],
      });
      setIsCreateModalOpen(false);
    },
    onError: (error) => {
      setCreateError(
        error?.response?.data?.message || "Failed to create fee structure.",
      );
    },
  });

  const amountMutation = useMutation({
    mutationFn: ({ id, amount }) =>
      axiosInstance.patch(API_PATHS.UPDATE_FEE_AMOUNT(id), { amount }),
    onMutate: ({ id }) => setSavingAmountFeeId(id),
    onSettled: () => {
      setSavingAmountFeeId(null);
      queryClient.invalidateQueries({
        queryKey: ["student-fees", selectedStudentId],
      });
    },
  });

  const payMutation = useMutation({
    mutationFn: ({ id, amount, method }) =>
      axiosInstance.patch(API_PATHS.PAY_FEE(id), { amount, method }),
    onMutate: () => setPayError(""),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["student-fees", selectedStudentId],
      });
      queryClient.invalidateQueries({ queryKey: ["fee-analytics"] });
      setPayTargetFee(null);
    },
    onError: (error) => {
      setPayError(
        error?.response?.data?.message || "Failed to record payment.",
      );
    },
  });

  const handleSearchChange = useCallback(
    (e) => setSearchInput(e.target.value),
    [],
  );
  const handleCourseChange = useCallback((e) => {
    setCourse(e.target.value);
    setSelectedStudentId(null);
  }, []);
  const handleSelectStudent = useCallback((id) => setSelectedStudentId(id), []);

  const handleOpenCreateModal = useCallback(() => {
    setCreateError("");
    setIsCreateModalOpen(true);
  }, []);
  const handleCloseCreateModal = useCallback(
    () => setIsCreateModalOpen(false),
    [],
  );
  const handleCreate = useCallback(
    (values, callbacks) => createMutation.mutate(values, callbacks),
    [createMutation],
  );

  const handleSaveAmount = useCallback(
    (id, amount) => amountMutation.mutate({ id, amount }),
    [amountMutation],
  );

  const handleOpenPay = useCallback((fee) => {
    setPayError("");
    setPayTargetFee(fee);
  }, []);
  const handleClosePay = useCallback(() => setPayTargetFee(null), []);
  const handlePay = useCallback(
    (id, amount, method, callbacks) =>
      payMutation.mutate({ id, amount, method }, callbacks),
    [payMutation],
  );

  const students = studentsData?.data ?? [];
  const fees = feesData?.data ?? [];
  const selectedStudent = students.find((s) => s._id === selectedStudentId);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Left: student picker */}
      <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm lg:col-span-1">
        <div className="border-b border-neutral-100 p-5">
          <h2 className="text-sm font-bold text-neutral-900">Students</h2>
          <div className="mt-3 flex flex-col gap-2">
            <SearchInput value={searchInput} onChange={handleSearchChange} />
            <CourseFilter value={course} onChange={handleCourseChange} />
          </div>
        </div>

        <div className="max-h-[32rem] overflow-y-auto p-2">
          {isStudentsLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-neutral-400">
              <Loader2 size={16} className="animate-spin" />
              Loading students...
            </div>
          ) : students.length === 0 ? (
            <p className="py-8 text-center text-sm text-neutral-400">
              No students found.
            </p>
          ) : (
            students.map((student) => (
              <StudentListItem
                key={student._id}
                student={student}
                isSelected={selectedStudentId === student._id}
                onSelect={handleSelectStudent}
              />
            ))
          )}
        </div>
      </div>

      {/* Right: fee sheet */}
      <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm lg:col-span-2">
        {!selectedStudentId ? (
          <div className="flex flex-col items-center justify-center gap-2 p-16 text-center text-sm text-neutral-400">
            <IndianRupee size={24} className="text-neutral-300" />
            Select a student to view their fee structure.
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-xl font-bold text-neutral-900">
                  {selectedStudent?.name ?? "Student"}
                </h1>
                <p className="mt-1 text-sm text-neutral-500">
                  {selectedStudent?.loginId} ·{" "}
                  {selectedStudent?.course ?? "No course"}
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenCreateModal}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87]"
              >
                <Plus size={16} />
                Create Fee Structure
              </button>
            </div>

            <div className="overflow-x-auto p-6">
              {isFeesLoading ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
                  <Loader2 size={16} className="animate-spin" />
                  Loading fee records...
                </div>
              ) : fees.length === 0 ? (
                <p className="py-10 text-center text-sm text-neutral-400">
                  No fee structure created yet for this student.
                </p>
              ) : (
                <table className="w-full min-w-[560px]">
                  <thead>
                    <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
                      <th className="px-4 py-3">Semester</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3 text-center">Paid</th>
                      <th className="px-4 py-3 text-center">Balance</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fees.map((fee) => (
                      <FeeRow
                        key={fee._id}
                        fee={fee}
                        onSaveAmount={handleSaveAmount}
                        isSavingAmount={savingAmountFeeId === fee._id}
                        onOpenPay={handleOpenPay}
                      />
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>

      <CreateStructureModal
        isOpen={isCreateModalOpen}
        onClose={handleCloseCreateModal}
        onCreate={handleCreate}
        isSubmitting={createMutation.isPending}
        serverError={createError}
      />

      {payTargetFee && (
        <PayModal
          fee={payTargetFee}
          onClose={handleClosePay}
          onPay={handlePay}
          isSaving={payMutation.isPending}
          serverError={payError}
        />
      )}
    </div>
  );
};

export default memo(Fees);