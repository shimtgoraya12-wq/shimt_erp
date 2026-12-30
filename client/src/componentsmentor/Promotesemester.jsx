// import { memo, useCallback, useState } from "react";
// import { useForm } from "react-hook-form";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { Loader2, ArrowUpCircle, AlertTriangle, X } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// const fetchMySections = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_MY_SECTIONS, {
//     signal,
//   });
//   return data;
// };

// const SectionCard = memo(function SectionCard({
//   section,
//   onRequestPromote,
//   isPromoting,
// }) {
//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm({
//     defaultValues: { year: section.year, semester: section.semester + 1 },
//   });

//   const submitHandler = useCallback(
//     (values) => {
//       onRequestPromote(section, Number(values.year), Number(values.semester));
//     },
//     [onRequestPromote, section],
//   );

//   return (
//     <div className="rounded-xl border border-neutral-200 p-5">
//       <div className="mb-3">
//         <p className="text-sm font-bold text-neutral-900">
//           {section.sectionName}
//         </p>
//         <p className="text-xs text-neutral-400">
//           {section.course} · Currently Year {section.year}, Semester{" "}
//           {section.semester}
//         </p>
//       </div>

//       <form
//         onSubmit={handleSubmit(submitHandler)}
//         className="flex flex-wrap items-end gap-3"
//       >
//         <div>
//           <label className="mb-1 block text-xs font-semibold text-neutral-600">
//             Year
//           </label>
//           <input
//             type="number"
//             min={1}
//             {...register("year", { required: true, min: 1 })}
//             className="w-20 rounded-lg border border-neutral-200 px-2 py-1.5 text-center text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//           />
//         </div>
//         <div>
//           <label className="mb-1 block text-xs font-semibold text-neutral-600">
//             Semester
//           </label>
//           <input
//             type="number"
//             min={1}
//             {...register("semester", { required: true, min: 1 })}
//             className="w-20 rounded-lg border border-neutral-200 px-2 py-1.5 text-center text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//           />
//         </div>
//         <button
//           type="submit"
//           disabled={isPromoting}
//           className="flex items-center gap-2 rounded-xl bg-[#0038a8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-50"
//         >
//           {isPromoting && <Loader2 size={14} className="animate-spin" />}
//           <ArrowUpCircle size={15} />
//           Promote
//         </button>
//       </form>
//       {(errors.year || errors.semester) && (
//         <p className="mt-1 text-xs text-red-500">
//           Year and semester are required.
//         </p>
//       )}
//     </div>
//   );
// });

// const ConfirmPromoteToast = memo(function ConfirmPromoteToast({
//   pending,
//   onConfirm,
//   onCancel,
//   isPromoting,
// }) {
//   if (!pending) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center">
//       <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-5 shadow-xl">
//         <div className="mb-3 flex items-start justify-between gap-3">
//           <div className="flex items-start gap-3">
//             <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
//               <AlertTriangle size={18} />
//             </div>
//             <div>
//               <h3 className="text-sm font-bold text-neutral-900">
//                 Promote {pending.section.sectionName}?
//               </h3>
//               <p className="mt-1 text-xs text-neutral-500">
//                 Moving to Year {pending.year}, Semester {pending.semester} will
//                 clear this section's current timetable (all subject/teacher
//                 lectures). Students stay assigned.
//               </p>
//             </div>
//           </div>
//           <button
//             type="button"
//             onClick={onCancel}
//             disabled={isPromoting}
//             className="shrink-0 rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600 disabled:opacity-50"
//           >
//             <X size={16} />
//           </button>
//         </div>

//         <div className="flex items-center gap-3 pt-1">
//           <button
//             type="button"
//             onClick={onCancel}
//             disabled={isPromoting}
//             className="flex-1 rounded-xl border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-60"
//           >
//             No, cancel
//           </button>
//           <button
//             type="button"
//             onClick={onConfirm}
//             disabled={isPromoting}
//             className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-60"
//           >
//             {isPromoting && <Loader2 size={14} className="animate-spin" />}
//             Yes, promote
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// });

// const PromoteSemester = () => {
//   const queryClient = useQueryClient();
//   const [promoteError, setPromoteError] = useState("");
//   const [promoteSuccess, setPromoteSuccess] = useState("");
//   const [pendingPromote, setPendingPromote] = useState(null);

//   const { data, isLoading } = useQuery({
//     queryKey: ["my-sections"],
//     queryFn: fetchMySections,
//     staleTime: 60_000,
//   });

//   const promoteMutation = useMutation({
//     mutationFn: ({ id, year, semester }) =>
//       axiosInstance.patch(API_PATHS.PROMOTE_SECTION_SEMESTER(id), {
//         year,
//         semester,
//       }),
//     onMutate: () => {
//       setPromoteError("");
//       setPromoteSuccess("");
//     },
//     onSuccess: (res) => {
//       setPromoteSuccess(res?.data?.message || "Section promoted successfully.");
//       queryClient.invalidateQueries({ queryKey: ["my-sections"] });
//       setPendingPromote(null);
//     },
//     onError: (error) => {
//       setPromoteError(
//         error?.response?.data?.message || "Failed to promote section.",
//       );
//       setPendingPromote(null);
//     },
//   });

//   const handleRequestPromote = useCallback((section, year, semester) => {
//     setPendingPromote({ section, year, semester });
//   }, []);

//   const handleCancelPromote = useCallback(() => {
//     setPendingPromote(null);
//   }, []);

//   const handleConfirmPromote = useCallback(() => {
//     if (!pendingPromote) return;

//     promoteMutation.mutate({
//       id: pendingPromote.section._id,
//       year: pendingPromote.year,
//       semester: pendingPromote.semester,
//     });
//   }, [promoteMutation, pendingPromote]);

//   const sections = data?.data ?? [];

//   return (
//     <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
//       <div className="border-b border-neutral-100 p-6">
//         <h1 className="text-xl font-bold text-neutral-900">Promote Semester</h1>
//         <p className="mt-1 text-sm text-neutral-500">
//           Move your section to the next year/semester. Students stay the same;
//           the current timetable will be cleared for fresh lecture assignment.
//         </p>
//       </div>

//       <div className="space-y-3 p-6">
//         {isLoading ? (
//           <div className="flex items-center gap-2 text-sm text-neutral-400">
//             <Loader2 size={16} className="animate-spin" />
//             Loading your sections...
//           </div>
//         ) : sections.length === 0 ? (
//           <p className="text-sm text-neutral-400">
//             No sections assigned to you yet.
//           </p>
//         ) : (
//           sections.map((section) => (
//             <SectionCard
//               key={section._id}
//               section={section}
//               onRequestPromote={handleRequestPromote}
//               isPromoting={
//                 promoteMutation.isPending &&
//                 pendingPromote?.section._id === section._id
//               }
//             />
//           ))
//         )}

//         {promoteError && (
//           <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
//             <AlertTriangle size={13} />
//             {promoteError}
//           </p>
//         )}
//         {promoteSuccess && (
//           <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-600">
//             {promoteSuccess}
//           </p>
//         )}
//       </div>

//       <ConfirmPromoteToast
//         pending={pendingPromote}
//         onConfirm={handleConfirmPromote}
//         onCancel={handleCancelPromote}
//         isPromoting={promoteMutation.isPending}
//       />
//     </div>
//   );
// };

// export default memo(PromoteSemester);


import { memo, useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Loader2,
  ArrowUpCircle,
  AlertTriangle,
  X,
  CheckCircle2,
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

// Keep this in sync with the backend's COURSE_TOTAL_SEMESTERS map
// (controllers/sections.js). Used only to decide whether to disable
// the Promote button — the backend remains the source of truth.
const COURSE_TOTAL_SEMESTERS = {
  BCA: 6,
  "BCA DIPLOMA 6 MONTH": 1,
  "BCA DIPLOMA 1 YEAR": 2,
  "B.COM (H)": 6,
  BBA: 6,
  "B.SC (FD)": 6,
  BHMCT: 8,
};

const fetchMySections = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_SECTIONS, {
    signal,
  });
  return data;
};

// Sem 1,2 -> Year 1; Sem 3,4 -> Year 2; Sem 5,6 -> Year 3; Sem 7,8 -> Year 4.
// Also correct for the 1-year diploma (Sem 1 and Sem 2 both fall in Year 1).
const yearForSemester = (semester) => Math.ceil(Number(semester) / 2);

const SectionCard = memo(function SectionCard({
  section,
  onRequestPromote,
  isPromoting,
}) {
  const totalSemesters = COURSE_TOTAL_SEMESTERS[section.course];
  const isFinalSemester =
    !!totalSemesters && section.semester >= totalSemesters;

  const nextSemester = isFinalSemester
    ? section.semester
    : section.semester + 1;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: { semester: nextSemester },
  });

  const watchedSemester = watch("semester");
  const derivedYear = yearForSemester(watchedSemester || nextSemester);

  const submitHandler = useCallback(
    (values) => {
      onRequestPromote(
        section,
        yearForSemester(values.semester),
        Number(values.semester),
      );
    },
    [onRequestPromote, section],
  );

  if (isFinalSemester) {
    return (
      <div className="rounded-xl border border-neutral-200 p-5">
        <div className="mb-3">
          <p className="text-sm font-bold text-neutral-900">
            {section.sectionName}
          </p>
          <p className="text-xs text-neutral-400">
            {section.course} · Currently Year {section.year}, Semester{" "}
            {section.semester}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-neutral-50 px-3 py-2.5 text-xs font-medium text-neutral-500">
          <CheckCircle2 size={14} className="text-neutral-400" />
          This section is already at the final semester for {section.course} (
          {totalSemesters} semester
          {totalSemesters > 1 ? "s" : ""} total). No further promotion
          available.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-neutral-200 p-5">
      <div className="mb-3">
        <p className="text-sm font-bold text-neutral-900">
          {section.sectionName}
        </p>
        <p className="text-xs text-neutral-400">
          {section.course} · Currently Year {section.year}, Semester{" "}
          {section.semester}
        </p>
      </div>

      <form
        onSubmit={handleSubmit(submitHandler)}
        className="flex flex-wrap items-end gap-3"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-600">
            Year
          </label>
          <input
            type="number"
            value={derivedYear}
            readOnly
            disabled
            title="Year is derived automatically from the semester."
            className="w-20 cursor-not-allowed rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1.5 text-center text-sm text-neutral-500 outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-600">
            Semester
          </label>
          <input
            type="number"
            min={1}
            max={totalSemesters || undefined}
            {...register("semester", {
              required: true,
              min: 1,
              max: totalSemesters || undefined,
              validate: (v) =>
                Number(v) > section.semester ||
                "Semester must be greater than the current semester.",
            })}
            className="w-20 rounded-lg border border-neutral-200 px-2 py-1.5 text-center text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <button
          type="submit"
          disabled={isPromoting}
          className="flex items-center gap-2 rounded-xl bg-[#0038a8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPromoting && <Loader2 size={14} className="animate-spin" />}
          <ArrowUpCircle size={15} />
          Promote
        </button>
      </form>
      {errors.semester && (
        <p className="mt-1 text-xs text-red-500">
          {errors.semester.message || "Semester is required."}
        </p>
      )}
    </div>
  );
});

const ConfirmPromoteToast = memo(function ConfirmPromoteToast({
  pending,
  onConfirm,
  onCancel,
  isPromoting,
}) {
  if (!pending) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center">
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-neutral-900">
                Promote {pending.section.sectionName}?
              </h3>
              <p className="mt-1 text-xs text-neutral-500">
                Moving to Year {pending.year}, Semester {pending.semester} will
                clear this section's current timetable (all subject/teacher
                lectures). Students stay assigned.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isPromoting}
            className="shrink-0 rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600 disabled:opacity-50"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onCancel}
            disabled={isPromoting}
            className="flex-1 rounded-xl border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-60"
          >
            No, cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPromoting}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPromoting && <Loader2 size={14} className="animate-spin" />}
            Yes, promote
          </button>
        </div>
      </div>
    </div>
  );
});

const PromoteSemester = () => {
  const queryClient = useQueryClient();
  const [promoteError, setPromoteError] = useState("");
  const [promoteSuccess, setPromoteSuccess] = useState("");
  const [pendingPromote, setPendingPromote] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["my-sections"],
    queryFn: fetchMySections,
    staleTime: 60_000,
  });

  const promoteMutation = useMutation({
    mutationFn: ({ id, year, semester }) =>
      axiosInstance.patch(API_PATHS.PROMOTE_SECTION_SEMESTER(id), {
        year,
        semester,
      }),
    onMutate: () => {
      setPromoteError("");
      setPromoteSuccess("");
    },
    onSuccess: (res) => {
      setPromoteSuccess(res?.data?.message || "Section promoted successfully.");
      queryClient.invalidateQueries({ queryKey: ["my-sections"] });
      setPendingPromote(null);
    },
    onError: (error) => {
      setPromoteError(
        error?.response?.data?.message || "Failed to promote section.",
      );
      setPendingPromote(null);
    },
  });

  const handleRequestPromote = useCallback((section, year, semester) => {
    setPendingPromote({ section, year, semester });
  }, []);

  const handleCancelPromote = useCallback(() => {
    setPendingPromote(null);
  }, []);

  const handleConfirmPromote = useCallback(() => {
    if (!pendingPromote) return;

    promoteMutation.mutate({
      id: pendingPromote.section._id,
      year: pendingPromote.year,
      semester: pendingPromote.semester,
    });
  }, [promoteMutation, pendingPromote]);

  const sections = data?.data ?? [];

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 p-6">
        <h1 className="text-xl font-bold text-neutral-900">Promote Semester</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Move your section to the next year/semester. Students stay the same;
          the current timetable will be cleared for fresh lecture assignment.
        </p>
      </div>

      <div className="space-y-3 p-6">
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your sections...
          </div>
        ) : sections.length === 0 ? (
          <p className="text-sm text-neutral-400">
            No sections assigned to you yet.
          </p>
        ) : (
          sections.map((section) => (
            <SectionCard
              key={section._id}
              section={section}
              onRequestPromote={handleRequestPromote}
              isPromoting={
                promoteMutation.isPending &&
                pendingPromote?.section._id === section._id
              }
            />
          ))
        )}

        {promoteError && (
          <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
            <AlertTriangle size={13} />
            {promoteError}
          </p>
        )}
        {promoteSuccess && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-600">
            {promoteSuccess}
          </p>
        )}
      </div>

      <ConfirmPromoteToast
        pending={pendingPromote}
        onConfirm={handleConfirmPromote}
        onCancel={handleCancelPromote}
        isPromoting={promoteMutation.isPending}
      />
    </div>
  );
};

export default memo(PromoteSemester);