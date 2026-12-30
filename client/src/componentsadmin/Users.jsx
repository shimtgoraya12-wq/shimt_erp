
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
  UserRound,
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
const ROLES = ["admin", "student", "teacher", "mentor", "accountant", "librarian"];
const PAGE_LIMIT = 20;

/* ---------------------------------------------------------
   Small debounce hook — keeps search from firing a DB call
   on every keystroke.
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
const fetchUsers = async ({ queryKey, signal }) => {
  const [, params] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_USERS, {
    params,
    signal,
  });
  return data;
};

/* ---------------------------------------------------------
   Presentational sub-components (memoized, defined outside
   the parent so they never get recreated on parent render)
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
          placeholder="Search by Login ID..."
          className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-9 pr-3 text-sm text-neutral-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
        />
      </div>
    );
  }),
);

const RoleFilter = memo(function RoleFilter({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    >
      <option value="all">All Roles</option>
      {ROLES.map((r) => (
        <option key={r} value={r}>
          {r.charAt(0).toUpperCase() + r.slice(1)}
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

const UserRow = memo(function UserRow({ user, onToggleStatus, isToggling }) {
  const handleClick = useCallback(() => {
    onToggleStatus(user._id, user.isActive);
  }, [onToggleStatus, user._id, user.isActive]);

  return (
    <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <UserRound size={16} />
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-900">
              {user.name}
            </p>
            <p className="text-xs text-neutral-400">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5 text-sm text-neutral-600">{user.loginId}</td>
      <td className="px-4 py-3.5 text-sm capitalize text-neutral-600">
        {user.role}
      </td>
      <td className="px-4 py-3.5">
        <StatusBadge isActive={user.isActive} />
      </td>
      <td className="px-4 py-3.5 text-right">
        <button
          type="button"
          onClick={handleClick}
          disabled={isToggling}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            user.isActive
              ? "border-red-200 text-red-600 hover:bg-red-50"
              : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
          }`}
        >
          {isToggling ? (
            <Loader2 size={13} className="animate-spin" />
          ) : user.isActive ? (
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

const CreateUserModal = memo(function CreateUserModal({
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
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      loginId: "",
      email: "",
      password: "",
      role: "student",
      course: "",
    },
  });
  const selectedRole = watch("role");

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const submitHandler = useCallback(
    (values) => {
      onCreate(values, {
        onSuccess: () => {
          reset();
        },
      });
    },
    [onCreate, reset],
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900">Create User</h2>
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
              Full Name
            </label>
            <input
              {...register("name", { required: "Name is required" })}
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Login ID
            </label>
            <input
              {...register("loginId", { required: "Login ID is required" })}
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.loginId && (
              <p className="mt-1 text-xs text-red-500">
                {errors.loginId.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Email
            </label>
            <input
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email",
                },
              })}
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Password
            </label>
            <input
              type="password"
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Minimum 6 characters",
                },
              })}
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Role
            </label>
            <select
              {...register("role", { required: true })}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {selectedRole === "student" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-600">
                Course
              </label>
              <select
                {...register("course", {
                  validate: (value) =>
                    selectedRole !== "student" ||
                    Boolean(value) ||
                    "Course is required for students",
                })}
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
          )}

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

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */
const Users = () => {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [createError, setCreateError] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  const debouncedSearch = useDebouncedValue(searchInput, 400);

  // Reset to page 1 whenever filters change (avoids stuck-on-empty-page bug)
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, role, status]);

  const queryParams = useMemo(
    () => ({
      page,
      limit: PAGE_LIMIT,
      search: debouncedSearch,
      role,
      status,
    }),
    [page, debouncedSearch, role, status],
  );

  const { data, isLoading, isError } = useQuery({
    queryKey: ["users", queryParams],
    queryFn: fetchUsers,
    placeholderData: keepPreviousData, // no flash/refetch flicker on page/filter change
    staleTime: 30_000, // avoids refetching same data within 30s
  });

  const createUserMutation = useMutation({
    mutationFn: (payload) => axiosInstance.post(API_PATHS.CREATE_USER, payload),
    onMutate: () => setCreateError(""),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setIsModalOpen(false);
    },
    onError: (error) => {
      setCreateError(
        error?.response?.data?.message || "Failed to create user.",
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }) =>
      axiosInstance.patch(API_PATHS.UPDATE_USER_STATUS(id), { isActive }),
    onMutate: async ({ id, isActive }) => {
      setTogglingId(id);
      await queryClient.cancelQueries({ queryKey: ["users"] });

      const previous = queryClient.getQueriesData({ queryKey: ["users"] });

      queryClient.setQueriesData({ queryKey: ["users"] }, (old) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: old.data.map((u) => (u._id === id ? { ...u, isActive } : u)),
        };
      });

      return { previous };
    },
    onError: (_err, _vars, context) => {
      context?.previous?.forEach(([key, value]) => {
        queryClient.setQueryData(key, value);
      });
    },
    onSettled: (_data, _err, variables) => {
      if (togglingId === variables?.id) setTogglingId(null);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const handleSearchChange = useCallback((e) => {
    setSearchInput(e.target.value);
  }, []);

  const handleRoleChange = useCallback((e) => {
    setRole(e.target.value);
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

  const handleCreateUser = useCallback(
    (values, callbacks) => {
      createUserMutation.mutate(values, callbacks);
    },
    [createUserMutation],
  );

  const handlePrevPage = useCallback(() => {
    setPage((p) => Math.max(p - 1, 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setPage((p) => p + 1);
  }, []);

  const users = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Users</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage all users, roles and account status.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87]"
        >
          <Plus size={16} />
          Add User
        </button>
      </div>

      <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center">
        <SearchInput value={searchInput} onChange={handleSearchChange} />
        <RoleFilter value={role} onChange={handleRoleChange} />
        <StatusFilter value={status} onChange={handleStatusChange} />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Login ID</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-neutral-400"
                >
                  <Loader2 size={18} className="mx-auto mb-2 animate-spin" />
                  Loading users...
                </td>
              </tr>
            )}

            {isError && !isLoading && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-red-500"
                >
                  Failed to load users. Please try again.
                </td>
              </tr>
            )}

            {!isLoading && !isError && users.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-neutral-400"
                >
                  No users found.
                </td>
              </tr>
            )}

            {!isLoading &&
              !isError &&
              users.map((user) => (
                <UserRow
                  key={user._id}
                  user={user}
                  onToggleStatus={handleToggleStatus}
                  isToggling={togglingId === user._id}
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

      <CreateUserModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onCreate={handleCreateUser}
        isSubmitting={createUserMutation.isPending}
        serverError={createError}
      />
    </div>
  );
};

export default memo(Users);