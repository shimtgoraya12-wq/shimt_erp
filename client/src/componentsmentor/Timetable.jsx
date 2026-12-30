// import { memo, useCallback, useMemo, useState } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { useForm } from "react-hook-form";
// import { X, Loader2, Plus } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

// /* ---------------------------------------------------------
//    API calls
// --------------------------------------------------------- */
// const fetchMySections = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_MY_SECTIONS, {
//     signal,
//   });
//   return data;
// };

// const fetchTimetable = async ({ queryKey, signal }) => {
//   const [, sectionId] = queryKey;
//   const { data } = await axiosInstance.get(
//     API_PATHS.GET_SECTION_TIMETABLE(sectionId),
//     { signal },
//   );
//   return data;
// };

// const fetchSubjects = async ({ queryKey, signal }) => {
//   const [, course] = queryKey;
//   const { data } = await axiosInstance.get(API_PATHS.GET_SUBJECTS, {
//     params: { course, status: "true" },
//     signal,
//   });
//   return data;
// };

// const fetchTeachers = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_USERS, {
//     params: { role: "teacher", status: "true", limit: 100 },
//     signal,
//   });
//   return data;
// };

// /* ---------------------------------------------------------
//    Sub-components
// --------------------------------------------------------- */

// const SectionTabs = memo(function SectionTabs({
//   sections,
//   selectedId,
//   onSelect,
// }) {
//   return (
//     <div className="flex flex-wrap gap-2">
//       {sections.map((s) => (
//         <button
//           key={s._id}
//           type="button"
//           onClick={() => onSelect(s._id, s.course)}
//           className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
//             selectedId === s._id
//               ? "border-[#0038a8] bg-blue-50/70 text-[#0038a8]"
//               : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
//           }`}
//         >
//           {s.sectionName}
//           <span className="ml-1.5 text-xs font-medium text-neutral-400">
//             {s.course}
//           </span>
//         </button>
//       ))}
//     </div>
//   );
// });

// const LectureCell = memo(function LectureCell({ slot, onClick }) {
//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       className={`flex h-20 w-full flex-col items-start justify-center gap-0.5 rounded-lg border px-2.5 py-2 text-left transition ${
//         slot
//           ? "border-blue-100 bg-blue-50/60 hover:bg-blue-50"
//           : "border-dashed border-neutral-200 text-neutral-300 hover:border-neutral-300 hover:bg-neutral-50"
//       }`}
//     >
//       {slot ? (
//         <>
//           <span className="truncate text-xs font-bold text-[#0038a8]">
//             {slot.subject?.code}
//           </span>
//           <span className="truncate text-[11px] text-neutral-500">
//             {slot.teacher?.name}
//           </span>
//         </>
//       ) : (
//         <Plus size={16} className="mx-auto" />
//       )}
//     </button>
//   );
// });

// const SlotEditorModal = memo(function SlotEditorModal({
//   isOpen,
//   onClose,
//   onSave,
//   isSaving,
//   serverError,
//   day,
//   period,
//   subjects,
//   teachers,
//   isSubjectsLoading,
//   isTeachersLoading,
//   initialSubjectId,
//   initialTeacherId,
// }) {
//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm({
//     defaultValues: {
//       subject: initialSubjectId ?? "",
//       teacher: initialTeacherId ?? "",
//     },
//   });

//   const submitHandler = useCallback(
//     (values) => {
//       onSave(values);
//     },
//     [onSave],
//   );

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
//       <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
//         <div className="mb-5 flex items-center justify-between">
//           <h2 className="text-lg font-bold text-neutral-900">
//             {day} · Period {period}
//           </h2>
//           <button
//             type="button"
//             onClick={onClose}
//             className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
//           <div>
//             <label className="mb-1 block text-xs font-semibold text-neutral-600">
//               Subject
//             </label>
//             <select
//               {...register("subject", { required: "Subject is required" })}
//               disabled={isSubjectsLoading}
//               className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
//             >
//               <option value="">
//                 {isSubjectsLoading ? "Loading subjects..." : "Select a subject"}
//               </option>
//               {subjects.map((s) => (
//                 <option key={s._id} value={s._id}>
//                   {s.name} ({s.code})
//                 </option>
//               ))}
//             </select>
//             {errors.subject && (
//               <p className="mt-1 text-xs text-red-500">
//                 {errors.subject.message}
//               </p>
//             )}
//             {!isSubjectsLoading && subjects.length === 0 && (
//               <p className="mt-1 text-xs text-amber-600">
//                 No active subjects found for this course.
//               </p>
//             )}
//           </div>

//           <div>
//             <label className="mb-1 block text-xs font-semibold text-neutral-600">
//               Teacher
//             </label>
//             <select
//               {...register("teacher", { required: "Teacher is required" })}
//               disabled={isTeachersLoading}
//               className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
//             >
//               <option value="">
//                 {isTeachersLoading ? "Loading teachers..." : "Select a teacher"}
//               </option>
//               {teachers.map((t) => (
//                 <option key={t._id} value={t._id}>
//                   {t.name} ({t.loginId})
//                 </option>
//               ))}
//             </select>
//             {errors.teacher && (
//               <p className="mt-1 text-xs text-red-500">
//                 {errors.teacher.message}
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
//               onClick={onClose}
//               className="flex-1 rounded-xl border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={
//                 isSaving || subjects.length === 0 || teachers.length === 0
//               }
//               className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               {isSaving && <Loader2 size={14} className="animate-spin" />}
//               Save
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// });

// /* ---------------------------------------------------------
//    Main component
// --------------------------------------------------------- */
// const Timetable = () => {
//   const queryClient = useQueryClient();

//   const [selectedSectionId, setSelectedSectionId] = useState(null);
//   const [selectedCourse, setSelectedCourse] = useState(null);
//   const [activeCell, setActiveCell] = useState(null); // { day, period, slot }
//   const [saveError, setSaveError] = useState("");

//   const { data: sectionsData, isLoading: isSectionsLoading } = useQuery({
//     queryKey: ["my-sections"],
//     queryFn: fetchMySections,
//     staleTime: 60_000,
//   });

//   const sections = sectionsData?.data ?? [];

//   const { data: timetableData, isLoading: isTimetableLoading } = useQuery({
//     queryKey: ["timetable", selectedSectionId],
//     queryFn: fetchTimetable,
//     enabled: Boolean(selectedSectionId),
//     staleTime: 15_000,
//   });

//   // Subjects/teachers only fetched once the edit modal is actually open
//   const { data: subjectsData, isLoading: isSubjectsLoading } = useQuery({
//     queryKey: ["subjects-for-timetable", selectedCourse],
//     queryFn: fetchSubjects,
//     enabled: Boolean(activeCell) && Boolean(selectedCourse),
//     staleTime: 60_000,
//   });

//   const { data: teachersData, isLoading: isTeachersLoading } = useQuery({
//     queryKey: ["teachers-active"],
//     queryFn: fetchTeachers,
//     enabled: Boolean(activeCell),
//     staleTime: 5 * 60_000,
//   });

//   const saveMutation = useMutation({
//     mutationFn: (payload) =>
//       axiosInstance.post(API_PATHS.UPSERT_TIMETABLE_SLOT, payload),
//     onMutate: () => setSaveError(""),
//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["timetable", selectedSectionId],
//       });
//       setActiveCell(null);
//     },
//     onError: (error) => {
//       setSaveError(error?.response?.data?.message || "Failed to save lecture.");
//     },
//   });

//   const slotsByKey = useMemo(() => {
//     const map = new Map();
//     (timetableData?.data ?? []).forEach((slot) => {
//       map.set(`${slot.day}-${slot.period}`, slot);
//     });
//     return map;
//   }, [timetableData]);

//   const handleSelectSection = useCallback((id, course) => {
//     setSelectedSectionId(id);
//     setSelectedCourse(course);
//   }, []);

//   const handleCellClick = useCallback(
//     (day, period) => {
//       const slot = slotsByKey.get(`${day}-${period}`) ?? null;
//       setSaveError("");
//       setActiveCell({ day, period, slot });
//     },
//     [slotsByKey],
//   );

//   const handleCloseModal = useCallback(() => {
//     setActiveCell(null);
//   }, []);

//   const handleSaveSlot = useCallback(
//     (values) => {
//       if (!selectedSectionId || !activeCell) return;

//       saveMutation.mutate({
//         section: selectedSectionId,
//         day: activeCell.day,
//         period: activeCell.period,
//         subject: values.subject,
//         teacher: values.teacher,
//       });
//     },
//     [saveMutation, selectedSectionId, activeCell],
//   );

//   const subjects = subjectsData?.data ?? [];
//   const teachers = teachersData?.data ?? [];

//   return (
//     <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
//       <div className="border-b border-neutral-100 p-6">
//         <h1 className="text-xl font-bold text-neutral-900">Timetable</h1>
//         <p className="mt-1 text-sm text-neutral-500">
//           Select a section, then click a slot to assign a lecture.
//         </p>
//       </div>

//       <div className="border-b border-neutral-100 p-6">
//         {isSectionsLoading ? (
//           <div className="flex items-center gap-2 text-sm text-neutral-400">
//             <Loader2 size={16} className="animate-spin" />
//             Loading your sections...
//           </div>
//         ) : sections.length === 0 ? (
//           <p className="text-sm text-neutral-400">
//             No sections assigned to you yet.
//           </p>
//         ) : (
//           <SectionTabs
//             sections={sections}
//             selectedId={selectedSectionId}
//             onSelect={handleSelectSection}
//           />
//         )}
//       </div>

//       {selectedSectionId && (
//         <div className="overflow-x-auto p-6">
//           {isTimetableLoading ? (
//             <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
//               <Loader2 size={16} className="animate-spin" />
//               Loading timetable...
//             </div>
//           ) : (
//             <table className="w-full border-separate border-spacing-2">
//               <thead>
//                 <tr>
//                   <th className="w-16 text-xs font-semibold uppercase text-neutral-400">
//                     Period
//                   </th>
//                   {DAYS.map((day) => (
//                     <th
//                       key={day}
//                       className="text-xs font-semibold uppercase text-neutral-400"
//                     >
//                       {day}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody>
//                 {PERIODS.map((period) => (
//                   <tr key={period}>
//                     <td className="text-center text-sm font-semibold text-neutral-500">
//                       {period}
//                     </td>
//                     {DAYS.map((day) => (
//                       <td key={`${day}-${period}`}>
//                         <LectureCell
//                           slot={slotsByKey.get(`${day}-${period}`) ?? null}
//                           onClick={() => handleCellClick(day, period)}
//                         />
//                       </td>
//                     ))}
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           )}
//         </div>
//       )}

//       {activeCell && (
//         <SlotEditorModal
//           isOpen={Boolean(activeCell)}
//           onClose={handleCloseModal}
//           onSave={handleSaveSlot}
//           isSaving={saveMutation.isPending}
//           serverError={saveError}
//           day={activeCell.day}
//           period={activeCell.period}
//           subjects={subjects}
//           teachers={teachers}
//           isSubjectsLoading={isSubjectsLoading}
//           isTeachersLoading={isTeachersLoading}
//           initialSubjectId={activeCell.slot?.subject?._id}
//           initialTeacherId={activeCell.slot?.teacher?._id}
//         />
//       )}
//     </div>
//   );
// };

// export default memo(Timetable);

import { memo, useCallback, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { X, Loader2, Plus, MapPin } from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

/* ---------------------------------------------------------
   API calls
--------------------------------------------------------- */
const fetchMySections = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_SECTIONS, {
    signal,
  });
  return data;
};

const fetchTimetable = async ({ queryKey, signal }) => {
  const [, sectionId] = queryKey;
  const { data } = await axiosInstance.get(
    API_PATHS.GET_SECTION_TIMETABLE(sectionId),
    { signal },
  );
  return data;
};

const fetchSubjects = async ({ queryKey, signal }) => {
  const [, course] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_SUBJECTS, {
    params: { course, status: "true" },
    signal,
  });
  return data;
};

const fetchTeachers = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_USERS, {
    params: { role: "teacher", status: "true", limit: 100 },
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
          onClick={() => onSelect(s._id, s.course)}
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

const LectureCell = memo(function LectureCell({ slot, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-20 w-full flex-col items-start justify-center gap-0.5 rounded-lg border px-2.5 py-2 text-left transition ${
        slot
          ? "border-blue-100 bg-blue-50/60 hover:bg-blue-50"
          : "border-dashed border-neutral-200 text-neutral-300 hover:border-neutral-300 hover:bg-neutral-50"
      }`}
    >
      {slot ? (
        <>
          <span className="truncate text-xs font-bold text-[#0038a8]">
            {slot.subject?.code}
          </span>
          <span className="truncate text-[11px] text-neutral-500">
            {slot.teacher?.name}
          </span>
          {slot.location && (
            <span className="flex items-center gap-0.5 truncate text-[10px] text-neutral-400">
              <MapPin size={9} />
              {slot.location}
            </span>
          )}
        </>
      ) : (
        <Plus size={16} className="mx-auto" />
      )}
    </button>
  );
});

const SlotEditorModal = memo(function SlotEditorModal({
  isOpen,
  onClose,
  onSave,
  isSaving,
  serverError,
  day,
  period,
  subjects,
  teachers,
  isSubjectsLoading,
  isTeachersLoading,
  initialSubjectId,
  initialTeacherId,
  initialLocation,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      subject: initialSubjectId ?? "",
      teacher: initialTeacherId ?? "",
      location: initialLocation ?? "",
    },
  });

  const submitHandler = useCallback(
    (values) => {
      onSave(values);
    },
    [onSave],
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900">
            {day} · Period {period}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Subject
            </label>
            <select
              {...register("subject", { required: "Subject is required" })}
              disabled={isSubjectsLoading}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
            >
              <option value="">
                {isSubjectsLoading ? "Loading subjects..." : "Select a subject"}
              </option>
              {subjects.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
            {errors.subject && (
              <p className="mt-1 text-xs text-red-500">
                {errors.subject.message}
              </p>
            )}
            {!isSubjectsLoading && subjects.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                No active subjects found for this course.
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Teacher
            </label>
            <select
              {...register("teacher", { required: "Teacher is required" })}
              disabled={isTeachersLoading}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
            >
              <option value="">
                {isTeachersLoading ? "Loading teachers..." : "Select a teacher"}
              </option>
              {teachers.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} ({t.loginId})
                </option>
              ))}
            </select>
            {errors.teacher && (
              <p className="mt-1 text-xs text-red-500">
                {errors.teacher.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Location{" "}
              <span className="font-normal text-neutral-400">(optional)</span>
            </label>
            <input
              type="text"
              {...register("location", {
                maxLength: { value: 50, message: "Max 50 characters" },
              })}
              placeholder="e.g. Block A, Room 515"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.location && (
              <p className="mt-1 text-xs text-red-500">
                {errors.location.message}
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
              onClick={onClose}
              className="flex-1 rounded-xl border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isSaving || subjects.length === 0 || teachers.length === 0
              }
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0038a8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving && <Loader2 size={14} className="animate-spin" />}
              Save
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
const Timetable = () => {
  const queryClient = useQueryClient();

  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [activeCell, setActiveCell] = useState(null); // { day, period, slot }
  const [saveError, setSaveError] = useState("");

  const { data: sectionsData, isLoading: isSectionsLoading } = useQuery({
    queryKey: ["my-sections"],
    queryFn: fetchMySections,
    staleTime: 60_000,
  });

  const sections = sectionsData?.data ?? [];

  const { data: timetableData, isLoading: isTimetableLoading } = useQuery({
    queryKey: ["timetable", selectedSectionId],
    queryFn: fetchTimetable,
    enabled: Boolean(selectedSectionId),
    staleTime: 15_000,
  });

  // Subjects/teachers only fetched once the edit modal is actually open
  const { data: subjectsData, isLoading: isSubjectsLoading } = useQuery({
    queryKey: ["subjects-for-timetable", selectedCourse],
    queryFn: fetchSubjects,
    enabled: Boolean(activeCell) && Boolean(selectedCourse),
    staleTime: 60_000,
  });

  const { data: teachersData, isLoading: isTeachersLoading } = useQuery({
    queryKey: ["teachers-active"],
    queryFn: fetchTeachers,
    enabled: Boolean(activeCell),
    staleTime: 5 * 60_000,
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      axiosInstance.post(API_PATHS.UPSERT_TIMETABLE_SLOT, payload),
    onMutate: () => setSaveError(""),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["timetable", selectedSectionId],
      });
      setActiveCell(null);
    },
    onError: (error) => {
      setSaveError(error?.response?.data?.message || "Failed to save lecture.");
    },
  });

  const slotsByKey = useMemo(() => {
    const map = new Map();
    (timetableData?.data ?? []).forEach((slot) => {
      map.set(`${slot.day}-${slot.period}`, slot);
    });
    return map;
  }, [timetableData]);

  const handleSelectSection = useCallback((id, course) => {
    setSelectedSectionId(id);
    setSelectedCourse(course);
  }, []);

  const handleCellClick = useCallback(
    (day, period) => {
      const slot = slotsByKey.get(`${day}-${period}`) ?? null;
      setSaveError("");
      setActiveCell({ day, period, slot });
    },
    [slotsByKey],
  );

  const handleCloseModal = useCallback(() => {
    setActiveCell(null);
  }, []);

  const handleSaveSlot = useCallback(
    (values) => {
      if (!selectedSectionId || !activeCell) return;

      saveMutation.mutate({
        section: selectedSectionId,
        day: activeCell.day,
        period: activeCell.period,
        subject: values.subject,
        teacher: values.teacher,
        location: values.location,
      });
    },
    [saveMutation, selectedSectionId, activeCell],
  );

  const subjects = subjectsData?.data ?? [];
  const teachers = teachersData?.data ?? [];

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 p-6">
        <h1 className="text-xl font-bold text-neutral-900">Timetable</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Select a section, then click a slot to assign a lecture.
        </p>
      </div>

      <div className="border-b border-neutral-100 p-6">
        {isSectionsLoading ? (
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your sections...
          </div>
        ) : sections.length === 0 ? (
          <p className="text-sm text-neutral-400">
            No sections assigned to you yet.
          </p>
        ) : (
          <SectionTabs
            sections={sections}
            selectedId={selectedSectionId}
            onSelect={handleSelectSection}
          />
        )}
      </div>

      {selectedSectionId && (
        <div className="overflow-x-auto p-6">
          {isTimetableLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
              <Loader2 size={16} className="animate-spin" />
              Loading timetable...
            </div>
          ) : (
            <table className="w-full border-separate border-spacing-2">
              <thead>
                <tr>
                  <th className="w-16 text-xs font-semibold uppercase text-neutral-400">
                    Period
                  </th>
                  {DAYS.map((day) => (
                    <th
                      key={day}
                      className="text-xs font-semibold uppercase text-neutral-400"
                    >
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERIODS.map((period) => (
                  <tr key={period}>
                    <td className="text-center text-sm font-semibold text-neutral-500">
                      {period}
                    </td>
                    {DAYS.map((day) => (
                      <td key={`${day}-${period}`}>
                        <LectureCell
                          slot={slotsByKey.get(`${day}-${period}`) ?? null}
                          onClick={() => handleCellClick(day, period)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeCell && (
        <SlotEditorModal
          isOpen={Boolean(activeCell)}
          onClose={handleCloseModal}
          onSave={handleSaveSlot}
          isSaving={saveMutation.isPending}
          serverError={saveError}
          day={activeCell.day}
          period={activeCell.period}
          subjects={subjects}
          teachers={teachers}
          isSubjectsLoading={isSubjectsLoading}
          isTeachersLoading={isTeachersLoading}
          initialSubjectId={activeCell.slot?.subject?._id}
          initialTeacherId={activeCell.slot?.teacher?._id}
          initialLocation={activeCell.slot?.location}
        />
      )}
    </div>
  );
};

export default memo(Timetable);