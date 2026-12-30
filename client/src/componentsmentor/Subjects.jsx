// import { memo, forwardRef, useCallback, useState } from "react";
// import { useForm } from "react-hook-form";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { Plus, X, Loader2, BookText } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// const COURSES = [
//   "BCA",
//   "BCA DIPLOMA 6 MONTH",
//   "BCA DIPLOMA 1 YEAR",
//   "B.COM (H)",
//   "BBA",
//   "B.SC (FD)",
//   "BHMCT",
// ];
// const fetchSubjects = async ({ queryKey, signal }) => {
//   const [, params] = queryKey;
//   const { data } = await axiosInstance.get(API_PATHS.GET_SUBJECTS, {
//     params,
//     signal,
//   });
//   return data;
// };

// const CourseFilter = memo(function CourseFilter({ value, onChange }) {
//   return (
//     <select
//       value={value}
//       onChange={onChange}
//       className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-44"
//     >
//       <option value="all">All Courses</option>
//       {COURSES.map((c) => (
//         <option key={c} value={c}>
//           {c}
//         </option>
//       ))}
//     </select>
//   );
// });

// const StatusBadge = memo(function StatusBadge({ isActive }) {
//   return (
//     <span
//       className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
//         isActive
//           ? "bg-emerald-50 text-emerald-600"
//           : "bg-neutral-100 text-neutral-500"
//       }`}
//     >
//       {isActive ? "Active" : "Inactive"}
//     </span>
//   );
// });

// const SubjectRow = memo(function SubjectRow({
//   subject,
//   onToggleStatus,
//   isToggling,
// }) {
//   const handleClick = useCallback(() => {
//     onToggleStatus(subject._id, subject.isActive);
//   }, [onToggleStatus, subject._id, subject.isActive]);

//   return (
//     <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
//       <td className="px-4 py-3.5">
//         <div className="flex items-center gap-3">
//           <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
//             <BookText size={16} />
//           </div>
//           <div>
//             <p className="text-sm font-semibold text-neutral-900">
//               {subject.name}
//             </p>
//             <p className="text-xs text-neutral-400">{subject.code}</p>
//           </div>
//         </div>
//       </td>
//       <td className="px-4 py-3.5 text-sm text-neutral-600">{subject.course}</td>
//       <td className="px-4 py-3.5">
//         <StatusBadge isActive={subject.isActive} />
//       </td>
//       <td className="px-4 py-3.5 text-right">
//         <button
//           type="button"
//           onClick={handleClick}
//           disabled={isToggling}
//           className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
//             subject.isActive
//               ? "border-red-200 text-red-600 hover:bg-red-50"
//               : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
//           }`}
//         >
//           {isToggling ? (
//             <Loader2 size={13} className="animate-spin" />
//           ) : subject.isActive ? (
//             "Deactivate"
//           ) : (
//             "Activate"
//           )}
//         </button>
//       </td>
//     </tr>
//   );
// });

// const CreateSubjectModal = memo(function CreateSubjectModal({
//   isOpen,
//   onClose,
//   onCreate,
//   isSubmitting,
//   serverError,
// }) {
//   const {
//     register,
//     handleSubmit,
//     reset,
//     formState: { errors },
//   } = useForm({
//     defaultValues: { name: "", code: "", course: "" },
//   });

//   const handleClose = useCallback(() => {
//     reset();
//     onClose();
//   }, [reset, onClose]);

//   const submitHandler = useCallback(
//     (values) => {
//       onCreate(values, { onSuccess: () => reset() });
//     },
//     [onCreate, reset],
//   );

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
//       <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
//         <div className="mb-5 flex items-center justify-between">
//           <h2 className="text-lg font-bold text-neutral-900">Create Subject</h2>
//           <button
//             type="button"
//             onClick={handleClose}
//             className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
//           <div>
//             <label className="mb-1 block text-xs font-semibold text-neutral-600">
//               Subject Name
//             </label>
//             <input
//               {...register("name", { required: "Name is required" })}
//               placeholder="e.g. Data Structures"
//               className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//             />
//             {errors.name && (
//               <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
//             )}
//           </div>

//           <div>
//             <label className="mb-1 block text-xs font-semibold text-neutral-600">
//               Subject Code
//             </label>
//             <input
//               {...register("code", { required: "Code is required" })}
//               placeholder="e.g. CS201"
//               className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//             />
//             {errors.code && (
//               <p className="mt-1 text-xs text-red-500">{errors.code.message}</p>
//             )}
//           </div>

//           <div>
//             <label className="mb-1 block text-xs font-semibold text-neutral-600">
//               Course
//             </label>
//             <select
//               {...register("course", { required: "Course is required" })}
//               defaultValue=""
//               className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//             >
//               <option value="" disabled>
//                 Select a course
//               </option>
//               {COURSES.map((c) => (
//                 <option key={c} value={c}>
//                   {c}
//                 </option>
//               ))}
//             </select>
//             {errors.course && (
//               <p className="mt-1 text-xs text-red-500">
//                 {errors.course.message}
//               </p>
//             )}
//           </div>

//           {serverError && (
//             <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
//               {serverError}
//             </p>
//           )}

//           <div className="flex items-center gap-3 pt-2">
//             <button
//               type="button"
//               onClick={handleClose}
//               className="flex-1 rounded-xl border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={isSubmitting}
//               className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               {isSubmitting && <Loader2 size={14} className="animate-spin" />}
//               Create
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// });

// const Subjects = () => {
//   const queryClient = useQueryClient();
//   const [course, setCourse] = useState("all");
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [createError, setCreateError] = useState("");
//   const [togglingId, setTogglingId] = useState(null);

//   const queryParams = { course, status: "all" };

//   const { data, isLoading, isError } = useQuery({
//     queryKey: ["subjects", queryParams],
//     queryFn: fetchSubjects,
//     staleTime: 30_000,
//   });

//   const createMutation = useMutation({
//     mutationFn: (payload) =>
//       axiosInstance.post(API_PATHS.CREATE_SUBJECT, payload),
//     onMutate: () => setCreateError(""),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["subjects"] });
//       setIsModalOpen(false);
//     },
//     onError: (error) => {
//       setCreateError(
//         error?.response?.data?.message || "Failed to create subject.",
//       );
//     },
//   });

//   const statusMutation = useMutation({
//     mutationFn: ({ id, isActive }) =>
//       axiosInstance.patch(API_PATHS.UPDATE_SUBJECT_STATUS(id), { isActive }),
//     onMutate: async ({ id }) => {
//       setTogglingId(id);
//     },
//     onSettled: () => {
//       setTogglingId(null);
//       queryClient.invalidateQueries({ queryKey: ["subjects"] });
//     },
//   });

//   const handleCourseChange = useCallback((e) => setCourse(e.target.value), []);
//   const handleOpenModal = useCallback(() => {
//     setCreateError("");
//     setIsModalOpen(true);
//   }, []);
//   const handleCloseModal = useCallback(() => setIsModalOpen(false), []);
//   const handleCreate = useCallback(
//     (values, callbacks) => createMutation.mutate(values, callbacks),
//     [createMutation],
//   );
//   const handleToggleStatus = useCallback(
//     (id, currentStatus) =>
//       statusMutation.mutate({ id, isActive: !currentStatus }),
//     [statusMutation],
//   );

//   const subjects = data?.data ?? [];

//   return (
//     <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
//       <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <h1 className="text-xl font-bold text-neutral-900">Subjects</h1>
//           <p className="mt-1 text-sm text-neutral-500">
//             Manage subject master used across timetables.
//           </p>
//         </div>
//         <button
//           type="button"
//           onClick={handleOpenModal}
//           className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87]"
//         >
//           <Plus size={16} />
//           Add Subject
//         </button>
//       </div>

//       <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center">
//         <CourseFilter value={course} onChange={handleCourseChange} />
//       </div>

//       <div className="overflow-x-auto">
//         <table className="w-full">
//           <thead>
//             <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
//               <th className="px-4 py-3">Subject</th>
//               <th className="px-4 py-3">Course</th>
//               <th className="px-4 py-3">Status</th>
//               <th className="px-4 py-3 text-right">Action</th>
//             </tr>
//           </thead>
//           <tbody>
//             {isLoading && (
//               <tr>
//                 <td
//                   colSpan={4}
//                   className="px-4 py-10 text-center text-sm text-neutral-400"
//                 >
//                   <Loader2 size={18} className="mx-auto mb-2 animate-spin" />
//                   Loading subjects...
//                 </td>
//               </tr>
//             )}
//             {isError && !isLoading && (
//               <tr>
//                 <td
//                   colSpan={4}
//                   className="px-4 py-10 text-center text-sm text-red-500"
//                 >
//                   Failed to load subjects.
//                 </td>
//               </tr>
//             )}
//             {!isLoading && !isError && subjects.length === 0 && (
//               <tr>
//                 <td
//                   colSpan={4}
//                   className="px-4 py-10 text-center text-sm text-neutral-400"
//                 >
//                   No subjects found.
//                 </td>
//               </tr>
//             )}
//             {!isLoading &&
//               !isError &&
//               subjects.map((subject) => (
//                 <SubjectRow
//                   key={subject._id}
//                   subject={subject}
//                   onToggleStatus={handleToggleStatus}
//                   isToggling={togglingId === subject._id}
//                 />
//               ))}
//           </tbody>
//         </table>
//       </div>

//       <CreateSubjectModal
//         isOpen={isModalOpen}
//         onClose={handleCloseModal}
//         onCreate={handleCreate}
//         isSubmitting={createMutation.isPending}
//         serverError={createError}
//       />
//     </div>
//   );
// };

// export default memo(Subjects);

import { memo, forwardRef, useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, X, Loader2, BookText } from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const COURSES = [
  "BCA",
  "BCA DIPLOMA 6 MONTH",
  "BCA DIPLOMA 1 YEAR",
  "B.COM (H)",
  "BBA",
  "B.SC (FD)",
  "BHMCT",
];

const SUBJECT_TYPES = [
  { value: "theory", label: "Theory" },
  { value: "practical", label: "Practical" },
];

const fetchSubjects = async ({ queryKey, signal }) => {
  const [, params] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_SUBJECTS, {
    params,
    signal,
  });
  return data;
};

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

const SubjectTypeFilter = memo(function SubjectTypeFilter({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-40"
    >
      <option value="all">All Types</option>
      {SUBJECT_TYPES.map((t) => (
        <option key={t.value} value={t.value}>
          {t.label}
        </option>
      ))}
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

const SubjectTypeBadge = memo(function SubjectTypeBadge({ subjectType }) {
  const isPractical = subjectType === "practical";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
        isPractical
          ? "bg-purple-50 text-purple-600"
          : "bg-blue-50 text-blue-600"
      }`}
    >
      {isPractical ? "Practical" : "Theory"}
    </span>
  );
});

const SubjectRow = memo(function SubjectRow({
  subject,
  onToggleStatus,
  isToggling,
}) {
  const handleClick = useCallback(() => {
    onToggleStatus(subject._id, subject.isActive);
  }, [onToggleStatus, subject._id, subject.isActive]);

  return (
    <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <BookText size={16} />
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-900">
              {subject.name}
            </p>
            <p className="text-xs text-neutral-400">{subject.code}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5 text-sm text-neutral-600">{subject.course}</td>
      <td className="px-4 py-3.5">
        <SubjectTypeBadge subjectType={subject.subjectType} />
      </td>
      <td className="px-4 py-3.5">
        <StatusBadge isActive={subject.isActive} />
      </td>
      <td className="px-4 py-3.5 text-right">
        <button
          type="button"
          onClick={handleClick}
          disabled={isToggling}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            subject.isActive
              ? "border-red-200 text-red-600 hover:bg-red-50"
              : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
          }`}
        >
          {isToggling ? (
            <Loader2 size={13} className="animate-spin" />
          ) : subject.isActive ? (
            "Deactivate"
          ) : (
            "Activate"
          )}
        </button>
      </td>
    </tr>
  );
});

const CreateSubjectModal = memo(function CreateSubjectModal({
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
    defaultValues: { name: "", code: "", course: "", subjectType: "theory" },
  });

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const submitHandler = useCallback(
    (values) => {
      onCreate(values, { onSuccess: () => reset() });
    },
    [onCreate, reset],
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900">Create Subject</h2>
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
              Subject Name
            </label>
            <input
              {...register("name", { required: "Name is required" })}
              placeholder="e.g. Data Structures"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Subject Code
            </label>
            <input
              {...register("code", { required: "Code is required" })}
              placeholder="e.g. CS201"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.code && (
              <p className="mt-1 text-xs text-red-500">{errors.code.message}</p>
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

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Type
            </label>
            <select
              {...register("subjectType", { required: "Type is required" })}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {SUBJECT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            
            {errors.subjectType && (
              <p className="mt-1 text-xs text-red-500">
                {errors.subjectType.message}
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
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

const Subjects = () => {
  const queryClient = useQueryClient();
  const [course, setCourse] = useState("all");
  const [subjectType, setSubjectType] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [createError, setCreateError] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  const queryParams = { course, subjectType, status: "all" };

  const { data, isLoading, isError } = useQuery({
    queryKey: ["subjects", queryParams],
    queryFn: fetchSubjects,
    staleTime: 30_000,
  });

  const createMutation = useMutation({
    mutationFn: (payload) =>
      axiosInstance.post(API_PATHS.CREATE_SUBJECT, payload),
    onMutate: () => setCreateError(""),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      setIsModalOpen(false);
    },
    onError: (error) => {
      setCreateError(
        error?.response?.data?.message || "Failed to create subject.",
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }) =>
      axiosInstance.patch(API_PATHS.UPDATE_SUBJECT_STATUS(id), { isActive }),
    onMutate: async ({ id }) => {
      setTogglingId(id);
    },
    onSettled: () => {
      setTogglingId(null);
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
    },
  });

  const handleCourseChange = useCallback((e) => setCourse(e.target.value), []);
  const handleSubjectTypeChange = useCallback(
    (e) => setSubjectType(e.target.value),
    [],
  );
  const handleOpenModal = useCallback(() => {
    setCreateError("");
    setIsModalOpen(true);
  }, []);
  const handleCloseModal = useCallback(() => setIsModalOpen(false), []);
  const handleCreate = useCallback(
    (values, callbacks) => createMutation.mutate(values, callbacks),
    [createMutation],
  );
  const handleToggleStatus = useCallback(
    (id, currentStatus) =>
      statusMutation.mutate({ id, isActive: !currentStatus }),
    [statusMutation],
  );

  const subjects = data?.data ?? [];

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Subjects</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage subject master used across timetables.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87]"
        >
          <Plus size={16} />
          Add Subject
        </button>
      </div>

      <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center">
        <CourseFilter value={course} onChange={handleCourseChange} />
        <SubjectTypeFilter
          value={subjectType}
          onChange={handleSubjectTypeChange}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Course</th>
              <th className="px-4 py-3">Type</th>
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
                  Loading subjects...
                </td>
              </tr>
            )}
            {isError && !isLoading && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-red-500"
                >
                  Failed to load subjects.
                </td>
              </tr>
            )}
            {!isLoading && !isError && subjects.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-neutral-400"
                >
                  No subjects found.
                </td>
              </tr>
            )}
            {!isLoading &&
              !isError &&
              subjects.map((subject) => (
                <SubjectRow
                  key={subject._id}
                  subject={subject}
                  onToggleStatus={handleToggleStatus}
                  isToggling={togglingId === subject._id}
                />
              ))}
          </tbody>
        </table>
      </div>

      <CreateSubjectModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onCreate={handleCreate}
        isSubmitting={createMutation.isPending}
        serverError={createError}
      />
    </div>
  );
};

export default memo(Subjects);