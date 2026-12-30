// import { memo, useCallback, useEffect, useMemo, useState } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import {
//   Loader2,
//   UserRound,
//   CheckCircle2,
//   XCircle,
//   CalendarOff,
//   History,
// } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// const todayStr = () => new Date().toISOString().slice(0, 10);

// const STATUS_CYCLE = ["present", "absent", "leave"];

// const STATUS_CONFIG = {
//   present: {
//     label: "Present",
//     icon: CheckCircle2,
//     border: "border-emerald-200",
//     bg: "bg-emerald-50/50",
//     text: "text-emerald-600",
//   },
//   absent: {
//     label: "Absent",
//     icon: XCircle,
//     border: "border-red-200",
//     bg: "bg-red-50/50",
//     text: "text-red-600",
//   },
//   leave: {
//     label: "Leave",
//     icon: CalendarOff,
//     border: "border-amber-200",
//     bg: "bg-amber-50/50",
//     text: "text-amber-600",
//   },
// };

// /* ---------------------------------------------------------
//    API calls
// --------------------------------------------------------- */
// const fetchMySections = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_MY_SECTIONS, {
//     signal,
//   });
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

// const fetchSectionStudents = async ({ queryKey, signal }) => {
//   const [, sectionId] = queryKey;
//   const { data } = await axiosInstance.get(
//     API_PATHS.GET_SECTION_STUDENTS(sectionId),
//     { signal },
//   );
//   return data;
// };

// const fetchAttendanceByDate = async ({ queryKey, signal }) => {
//   const [, section, subject, date] = queryKey;
//   const { data } = await axiosInstance.get(API_PATHS.GET_ATTENDANCE_BY_DATE, {
//     params: { section, subject, date },
//     signal,
//   });
//   return data;
// };

// const fetchAttendanceHistory = async ({ queryKey, signal }) => {
//   const [, section, subject] = queryKey;
//   const { data } = await axiosInstance.get(API_PATHS.GET_ATTENDANCE_HISTORY, {
//     params: { section, subject, page: 1, limit: 8 },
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

// const SubjectSelect = memo(function SubjectSelect({
//   value,
//   onChange,
//   subjects,
//   isLoading,
// }) {
//   return (
//     <select
//       value={value}
//       onChange={onChange}
//       disabled={isLoading}
//       className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60 sm:w-64"
//     >
//       <option value="">
//         {isLoading ? "Loading subjects..." : "Select a subject"}
//       </option>
//       {subjects.map((s) => (
//         <option key={s._id} value={s._id}>
//           {s.name} ({s.code})
//         </option>
//       ))}
//     </select>
//   );
// });

// const DateInput = memo(function DateInput({ value, onChange }) {
//   return (
//     <input
//       type="date"
//       value={value}
//       max={todayStr()}
//       onChange={onChange}
//       className="rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//     />
//   );
// });

// const StudentAttendanceRow = memo(function StudentAttendanceRow({
//   student,
//   status,
//   onToggle,
// }) {
//   const handleToggle = useCallback(() => {
//     onToggle(student._id);
//   }, [onToggle, student._id]);

//   const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.present;
//   const Icon = config.icon;

//   return (
//     <button
//       type="button"
//       onClick={handleToggle}
//       className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${config.border} ${config.bg}`}
//     >
//       <div className="flex min-w-0 items-center gap-3">
//         <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-neutral-500 shadow-sm">
//           <UserRound size={16} />
//         </div>
//         <div className="min-w-0">
//           <p className="truncate text-sm font-semibold text-neutral-900">
//             {student.name}
//           </p>
//           <p className="truncate text-xs text-neutral-400">{student.loginId}</p>
//         </div>
//       </div>

//       <span
//         className={`flex shrink-0 items-center gap-1.5 text-xs font-bold ${config.text}`}
//       >
//         <Icon size={16} />
//         {config.label}
//       </span>
//     </button>
//   );
// });

// const HistoryRow = memo(function HistoryRow({ entry, onSelectDate }) {
//   const handleClick = useCallback(() => {
//     onSelectDate(new Date(entry.date).toISOString().slice(0, 10));
//   }, [onSelectDate, entry.date]);

//   const formattedDate = useMemo(
//     () =>
//       new Date(entry.date).toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       }),
//     [entry.date],
//   );

//   return (
//     <button
//       type="button"
//       onClick={handleClick}
//       className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-neutral-50"
//     >
//       <span className="font-medium text-neutral-700">{formattedDate}</span>
//       <span className="text-xs text-neutral-400">
//         <span className="font-semibold text-emerald-600">
//           {entry.presentCount}
//         </span>{" "}
//         P ·{" "}
//         <span className="font-semibold text-red-500">{entry.absentCount}</span>{" "}
//         A ·{" "}
//         <span className="font-semibold text-amber-500">{entry.leaveCount}</span>{" "}
//         L
//       </span>
//     </button>
//   );
// });

// /* ---------------------------------------------------------
//    Main component
// --------------------------------------------------------- */
// const Attendance = () => {
//   const queryClient = useQueryClient();

//   const [selectedCourse, setSelectedCourse] = useState(null);
//   const [selectedSectionId, setSelectedSectionId] = useState(null);
//   const [selectedSubjectId, setSelectedSubjectId] = useState("");
//   const [selectedDate, setSelectedDate] = useState(todayStr());
//   const [attendanceMap, setAttendanceMap] = useState(() => new Map());
//   const [saveError, setSaveError] = useState("");
//   const [saveSuccess, setSaveSuccess] = useState("");

//   const { data: sectionsData, isLoading: isSectionsLoading } = useQuery({
//     queryKey: ["my-sections"],
//     queryFn: fetchMySections,
//     staleTime: 60_000,
//   });

//   const sections = sectionsData?.data ?? [];

//   const { data: subjectsData, isLoading: isSubjectsLoading } = useQuery({
//     queryKey: ["subjects-for-attendance", selectedCourse],
//     queryFn: fetchSubjects,
//     enabled: Boolean(selectedSectionId) && Boolean(selectedCourse),
//     staleTime: 60_000,
//   });

//   const { data: studentsData, isLoading: isStudentsLoading } = useQuery({
//     queryKey: ["section-students-attendance", selectedSectionId],
//     queryFn: fetchSectionStudents,
//     enabled: Boolean(selectedSectionId),
//     staleTime: 30_000,
//   });

//   const { data: attendanceData, isLoading: isAttendanceLoading } = useQuery({
//     queryKey: [
//       "attendance-by-date",
//       selectedSectionId,
//       selectedSubjectId,
//       selectedDate,
//     ],
//     queryFn: fetchAttendanceByDate,
//     enabled:
//       Boolean(selectedSectionId) &&
//       Boolean(selectedSubjectId) &&
//       Boolean(selectedDate),
//     staleTime: 10_000,
//   });

//   const { data: historyData, isLoading: isHistoryLoading } = useQuery({
//     queryKey: ["attendance-history", selectedSectionId, selectedSubjectId],
//     queryFn: fetchAttendanceHistory,
//     enabled: Boolean(selectedSectionId) && Boolean(selectedSubjectId),
//     staleTime: 15_000,
//   });

//   const saveMutation = useMutation({
//     mutationFn: (payload) =>
//       axiosInstance.post(API_PATHS.MARK_ATTENDANCE, payload),
//     onMutate: () => {
//       setSaveError("");
//       setSaveSuccess("");
//     },
//     onSuccess: (res) => {
//       setSaveSuccess(res?.data?.message || "Attendance saved successfully.");
//       queryClient.invalidateQueries({
//         queryKey: [
//           "attendance-by-date",
//           selectedSectionId,
//           selectedSubjectId,
//           selectedDate,
//         ],
//       });
//       queryClient.invalidateQueries({
//         queryKey: ["attendance-history", selectedSectionId, selectedSubjectId],
//       });
//     },
//     onError: (error) => {
//       setSaveError(
//         error?.response?.data?.message || "Failed to save attendance.",
//       );
//     },
//   });

//   const sectionStudents = useMemo(
//     () => (studentsData?.data ?? []).map((a) => a.student).filter(Boolean),
//     [studentsData],
//   );

//   // Rebuild the editable attendance map whenever the underlying source
//   // (assigned students, or a previously-saved sheet for this date) changes.
//   useEffect(() => {
//     if (sectionStudents.length === 0) {
//       setAttendanceMap(new Map());
//       return;
//     }

//     const existingStatusByStudent = new Map();
//     (attendanceData?.data?.records ?? []).forEach((r) => {
//       existingStatusByStudent.set(r.student, r.status);
//     });

//     const nextMap = new Map();
//     sectionStudents.forEach((student) => {
//       nextMap.set(
//         student._id,
//         existingStatusByStudent.get(student._id) || "present",
//       );
//     });

//     setAttendanceMap(nextMap);
//   }, [sectionStudents, attendanceData]);

//   const handleSelectSection = useCallback((id, course) => {
//     setSelectedSectionId(id);
//     setSelectedCourse(course);
//     setSelectedSubjectId("");
//     setSaveError("");
//     setSaveSuccess("");
//   }, []);

//   const handleSubjectChange = useCallback((e) => {
//     setSelectedSubjectId(e.target.value);
//     setSaveError("");
//     setSaveSuccess("");
//   }, []);

//   const handleDateChange = useCallback((e) => {
//     setSelectedDate(e.target.value);
//     setSaveError("");
//     setSaveSuccess("");
//   }, []);

//   const handleToggleStudent = useCallback((studentId) => {
//     setAttendanceMap((prev) => {
//       const next = new Map(prev);
//       const current = next.get(studentId) ?? "present";
//       const currentIndex = STATUS_CYCLE.indexOf(current);
//       const nextStatus = STATUS_CYCLE[(currentIndex + 1) % STATUS_CYCLE.length];
//       next.set(studentId, nextStatus);
//       return next;
//     });
//   }, []);

//   const handleMarkAllPresent = useCallback(() => {
//     setAttendanceMap((prev) => {
//       const next = new Map();
//       prev.forEach((_, id) => next.set(id, "present"));
//       return next;
//     });
//   }, []);

//   const handleMarkAllAbsent = useCallback(() => {
//     setAttendanceMap((prev) => {
//       const next = new Map();
//       prev.forEach((_, id) => next.set(id, "absent"));
//       return next;
//     });
//   }, []);

//   const handleMarkAllLeave = useCallback(() => {
//     setAttendanceMap((prev) => {
//       const next = new Map();
//       prev.forEach((_, id) => next.set(id, "leave"));
//       return next;
//     });
//   }, []);

//   const handleSave = useCallback(() => {
//     if (!selectedSectionId || !selectedSubjectId || !selectedDate) return;

//     const records = Array.from(attendanceMap.entries()).map(
//       ([student, status]) => ({
//         student,
//         status,
//       }),
//     );

//     saveMutation.mutate({
//       section: selectedSectionId,
//       subject: selectedSubjectId,
//       date: selectedDate,
//       records,
//     });
//   }, [
//     saveMutation,
//     selectedSectionId,
//     selectedSubjectId,
//     selectedDate,
//     attendanceMap,
//   ]);

//   const handleSelectHistoryDate = useCallback((date) => {
//     setSelectedDate(date);
//   }, []);

//   const subjects = subjectsData?.data ?? [];
//   const history = historyData?.data ?? [];

//   const presentCount = Array.from(attendanceMap.values()).filter(
//     (s) => s === "present",
//   ).length;
//   const absentCount = Array.from(attendanceMap.values()).filter(
//     (s) => s === "absent",
//   ).length;
//   const leaveCount = Array.from(attendanceMap.values()).filter(
//     (s) => s === "leave",
//   ).length;
//   const totalCount = attendanceMap.size;

//   const canMark = Boolean(
//     selectedSectionId && selectedSubjectId && selectedDate,
//   );

//   return (
//     <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
//       <div className="border-b border-neutral-100 p-6">
//         <h1 className="text-xl font-bold text-neutral-900">Attendance</h1>
//         <p className="mt-1 text-sm text-neutral-500">
//           Select your section, subject and date to mark attendance.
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
//         <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:items-center">
//           <SubjectSelect
//             value={selectedSubjectId}
//             onChange={handleSubjectChange}
//             subjects={subjects}
//             isLoading={isSubjectsLoading}
//           />
//           <DateInput value={selectedDate} onChange={handleDateChange} />
//         </div>
//       )}

//       {canMark && (
//         <div className="grid grid-cols-1 gap-0 md:grid-cols-3">
//           <div className="border-b border-neutral-100 p-6 md:col-span-2 md:border-b-0 md:border-r">
//             <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
//               <h3 className="text-sm font-bold text-neutral-900">
//                 Students{" "}
//                 {totalCount > 0 && (
//                   <span className="font-normal text-neutral-400">
//                     ({presentCount} present · {absentCount} absent ·{" "}
//                     {leaveCount} leave)
//                   </span>
//                 )}
//               </h3>
//               <div className="flex flex-wrap gap-2">
//                 <button
//                   type="button"
//                   onClick={handleMarkAllPresent}
//                   className="rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50"
//                 >
//                   Mark All Present
//                 </button>
//                 <button
//                   type="button"
//                   onClick={handleMarkAllAbsent}
//                   className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
//                 >
//                   Mark All Absent
//                 </button>
//                 <button
//                   type="button"
//                   onClick={handleMarkAllLeave}
//                   className="rounded-lg border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-600 transition hover:bg-amber-50"
//                 >
//                   Mark All Leave
//                 </button>
//               </div>
//             </div>

//             <div className="max-h-[28rem] space-y-2 overflow-y-auto">
//               {isStudentsLoading || isAttendanceLoading ? (
//                 <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
//                   <Loader2 size={16} className="animate-spin" />
//                   Loading students...
//                 </div>
//               ) : sectionStudents.length === 0 ? (
//                 <p className="py-10 text-center text-sm text-neutral-400">
//                   No students assigned to this section yet.
//                 </p>
//               ) : (
//                 sectionStudents.map((student) => (
//                   <StudentAttendanceRow
//                     key={student._id}
//                     student={student}
//                     status={attendanceMap.get(student._id) ?? "present"}
//                     onToggle={handleToggleStudent}
//                   />
//                 ))
//               )}
//             </div>

//             <div className="mt-4 flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
//               <div>
//                 {saveError && (
//                   <p className="text-xs font-medium text-red-600">
//                     {saveError}
//                   </p>
//                 )}
//                 {saveSuccess && (
//                   <p className="text-xs font-medium text-emerald-600">
//                     {saveSuccess}
//                   </p>
//                 )}
//               </div>

//               <button
//                 type="button"
//                 onClick={handleSave}
//                 disabled={
//                   sectionStudents.length === 0 || saveMutation.isPending
//                 }
//                 className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-50"
//               >
//                 {saveMutation.isPending && (
//                   <Loader2 size={14} className="animate-spin" />
//                 )}
//                 Save Attendance
//               </button>
//             </div>
//           </div>

//           <div className="p-6">
//             <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-neutral-900">
//               <History size={16} />
//               Recent Sheets
//             </h3>

//             {isHistoryLoading ? (
//               <div className="flex items-center gap-2 text-sm text-neutral-400">
//                 <Loader2 size={14} className="animate-spin" />
//                 Loading...
//               </div>
//             ) : history.length === 0 ? (
//               <p className="text-sm text-neutral-400">
//                 No attendance marked yet.
//               </p>
//             ) : (
//               <div className="space-y-1">
//                 {history.map((entry) => (
//                   <HistoryRow
//                     key={entry._id}
//                     entry={entry}
//                     onSelectDate={handleSelectHistoryDate}
//                   />
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default memo(Attendance);

import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Loader2,
  UserRound,
  CheckCircle2,
  XCircle,
  CalendarOff,
  History,
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const todayStr = () => new Date().toISOString().slice(0, 10);

const STATUS_CYCLE = ["present", "absent", "leave"];

const STATUS_CONFIG = {
  present: {
    label: "Present",
    icon: CheckCircle2,
    border: "border-emerald-200",
    bg: "bg-emerald-50/50",
    text: "text-emerald-600",
  },
  absent: {
    label: "Absent",
    icon: XCircle,
    border: "border-red-200",
    bg: "bg-red-50/50",
    text: "text-red-600",
  },
  leave: {
    label: "Leave",
    icon: CalendarOff,
    border: "border-amber-200",
    bg: "bg-amber-50/50",
    text: "text-amber-600",
  },
};

/* ---------------------------------------------------------
   API calls
--------------------------------------------------------- */
const fetchMySections = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_MY_SECTIONS, {
    signal,
  });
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

const fetchSectionStudents = async ({ queryKey, signal }) => {
  const [, sectionId] = queryKey;
  const { data } = await axiosInstance.get(
    API_PATHS.GET_SECTION_STUDENTS(sectionId),
    { signal },
  );
  return data;
};

const fetchAvailablePeriods = async ({ queryKey, signal }) => {
  const [, section, subject, date] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_ATTENDANCE_PERIODS, {
    params: { section, subject, date },
    signal,
  });
  return data;
};

const fetchAttendanceByDate = async ({ queryKey, signal }) => {
  const [, section, subject, date, period] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_ATTENDANCE_BY_DATE, {
    params: { section, subject, date, period },
    signal,
  });
  return data;
};

const fetchAttendanceHistory = async ({ queryKey, signal }) => {
  const [, section, subject] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_ATTENDANCE_HISTORY, {
    params: { section, subject, page: 1, limit: 8 },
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

const SubjectSelect = memo(function SubjectSelect({
  value,
  onChange,
  subjects,
  isLoading,
}) {
  return (
    <select
      value={value}
      onChange={onChange}
      disabled={isLoading}
      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60 sm:w-64"
    >
      <option value="">
        {isLoading ? "Loading subjects..." : "Select a subject"}
      </option>
      {subjects.map((s) => (
        <option key={s._id} value={s._id}>
          {s.name} ({s.code})
        </option>
      ))}
    </select>
  );
});

const DateInput = memo(function DateInput({ value, onChange }) {
  return (
    <input
      type="date"
      value={value}
      max={todayStr()}
      onChange={onChange}
      className="rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    />
  );
});

const PeriodSelector = memo(function PeriodSelector({
  periods,
  selected,
  onSelect,
  isLoading,
}) {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-neutral-400">
        <Loader2 size={16} className="animate-spin" />
        Loading periods...
      </div>
    );
  }

  if (periods.length === 0) {
    return (
      <p className="text-sm text-amber-600">
        No lecture scheduled for this subject on this day.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {periods.map((p) => (
        <button
          key={p.period}
          type="button"
          onClick={() => onSelect(p.period)}
          className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
            selected === p.period
              ? "border-[#0038a8] bg-blue-50/70 text-[#0038a8]"
              : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
          }`}
        >
          Period {p.period}
          {p.location && (
            <span className="ml-1 text-xs font-normal text-neutral-400">
              ({p.location})
            </span>
          )}
          {p.isMarked && (
            <span className="ml-1.5 text-xs text-emerald-600">✓</span>
          )}
        </button>
      ))}
    </div>
  );
});

const StudentAttendanceRow = memo(function StudentAttendanceRow({
  student,
  status,
  onToggle,
}) {
  const handleToggle = useCallback(() => {
    onToggle(student._id);
  }, [onToggle, student._id]);

  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.present;
  const Icon = config.icon;

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${config.border} ${config.bg}`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-neutral-500 shadow-sm">
          <UserRound size={16} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-neutral-900">
            {student.name}
          </p>
          <p className="truncate text-xs text-neutral-400">{student.loginId}</p>
        </div>
      </div>

      <span
        className={`flex shrink-0 items-center gap-1.5 text-xs font-bold ${config.text}`}
      >
        <Icon size={16} />
        {config.label}
      </span>
    </button>
  );
});

const HistoryRow = memo(function HistoryRow({ entry, onSelectDate }) {
  const handleClick = useCallback(() => {
    onSelectDate(new Date(entry.date).toISOString().slice(0, 10));
  }, [onSelectDate, entry.date]);

  const formattedDate = useMemo(
    () =>
      new Date(entry.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    [entry.date],
  );

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-neutral-50"
    >
      <span className="font-medium text-neutral-700">
        {formattedDate}{" "}
        <span className="text-xs font-normal text-neutral-400">
          (Period {entry.period})
        </span>
      </span>
      <span className="text-xs text-neutral-400">
        <span className="font-semibold text-emerald-600">
          {entry.presentCount}
        </span>{" "}
        P ·{" "}
        <span className="font-semibold text-red-500">{entry.absentCount}</span>{" "}
        A ·{" "}
        <span className="font-semibold text-amber-500">{entry.leaveCount}</span>{" "}
        L
      </span>
    </button>
  );
});

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */
const Attendance = () => {
  const queryClient = useQueryClient();

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [attendanceMap, setAttendanceMap] = useState(() => new Map());
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  const { data: sectionsData, isLoading: isSectionsLoading } = useQuery({
    queryKey: ["my-sections"],
    queryFn: fetchMySections,
    staleTime: 60_000,
  });

  const sections = sectionsData?.data ?? [];

  const { data: subjectsData, isLoading: isSubjectsLoading } = useQuery({
    queryKey: ["subjects-for-attendance", selectedCourse],
    queryFn: fetchSubjects,
    enabled: Boolean(selectedSectionId) && Boolean(selectedCourse),
    staleTime: 60_000,
  });

  const { data: studentsData, isLoading: isStudentsLoading } = useQuery({
    queryKey: ["section-students-attendance", selectedSectionId],
    queryFn: fetchSectionStudents,
    enabled: Boolean(selectedSectionId),
    staleTime: 30_000,
  });

  const { data: periodsData, isLoading: isPeriodsLoading } = useQuery({
    queryKey: [
      "attendance-periods",
      selectedSectionId,
      selectedSubjectId,
      selectedDate,
    ],
    queryFn: fetchAvailablePeriods,
    enabled:
      Boolean(selectedSectionId) &&
      Boolean(selectedSubjectId) &&
      Boolean(selectedDate),
    staleTime: 10_000,
  });

  const availablePeriods = periodsData?.data?.periods ?? [];

  const { data: attendanceData, isLoading: isAttendanceLoading } = useQuery({
    queryKey: [
      "attendance-by-date",
      selectedSectionId,
      selectedSubjectId,
      selectedDate,
      selectedPeriod,
    ],
    queryFn: fetchAttendanceByDate,
    enabled:
      Boolean(selectedSectionId) &&
      Boolean(selectedSubjectId) &&
      Boolean(selectedDate) &&
      Boolean(selectedPeriod),
    staleTime: 10_000,
  });

  const { data: historyData, isLoading: isHistoryLoading } = useQuery({
    queryKey: ["attendance-history", selectedSectionId, selectedSubjectId],
    queryFn: fetchAttendanceHistory,
    enabled: Boolean(selectedSectionId) && Boolean(selectedSubjectId),
    staleTime: 15_000,
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      axiosInstance.post(API_PATHS.MARK_ATTENDANCE, payload),
    onMutate: () => {
      setSaveError("");
      setSaveSuccess("");
    },
    onSuccess: (res) => {
      setSaveSuccess(res?.data?.message || "Attendance saved successfully.");
      queryClient.invalidateQueries({
        queryKey: [
          "attendance-by-date",
          selectedSectionId,
          selectedSubjectId,
          selectedDate,
          selectedPeriod,
        ],
      });
      queryClient.invalidateQueries({
        queryKey: [
          "attendance-periods",
          selectedSectionId,
          selectedSubjectId,
          selectedDate,
        ],
      });
      queryClient.invalidateQueries({
        queryKey: ["attendance-history", selectedSectionId, selectedSubjectId],
      });
    },
    onError: (error) => {
      setSaveError(
        error?.response?.data?.message || "Failed to save attendance.",
      );
    },
  });

  const sectionStudents = useMemo(
    () => (studentsData?.data ?? []).map((a) => a.student).filter(Boolean),
    [studentsData],
  );

  // Rebuild the editable attendance map whenever the underlying source
  // (assigned students, or a previously-saved sheet for this date+period)
  // changes.
  useEffect(() => {
    if (sectionStudents.length === 0) {
      setAttendanceMap(new Map());
      return;
    }

    const existingStatusByStudent = new Map();
    (attendanceData?.data?.records ?? []).forEach((r) => {
      existingStatusByStudent.set(r.student, r.status);
    });

    const nextMap = new Map();
    sectionStudents.forEach((student) => {
      nextMap.set(
        student._id,
        existingStatusByStudent.get(student._id) || "present",
      );
    });

    setAttendanceMap(nextMap);
  }, [sectionStudents, attendanceData]);

  const handleSelectSection = useCallback((id, course) => {
    setSelectedSectionId(id);
    setSelectedCourse(course);
    setSelectedSubjectId("");
    setSelectedPeriod(null);
    setSaveError("");
    setSaveSuccess("");
  }, []);

  const handleSubjectChange = useCallback((e) => {
    setSelectedSubjectId(e.target.value);
    setSelectedPeriod(null);
    setSaveError("");
    setSaveSuccess("");
  }, []);

  const handleDateChange = useCallback((e) => {
    setSelectedDate(e.target.value);
    setSelectedPeriod(null);
    setSaveError("");
    setSaveSuccess("");
  }, []);

  const handlePeriodSelect = useCallback((period) => {
    setSelectedPeriod(period);
    setSaveError("");
    setSaveSuccess("");
  }, []);

  const handleToggleStudent = useCallback((studentId) => {
    setAttendanceMap((prev) => {
      const next = new Map(prev);
      const current = next.get(studentId) ?? "present";
      const currentIndex = STATUS_CYCLE.indexOf(current);
      const nextStatus = STATUS_CYCLE[(currentIndex + 1) % STATUS_CYCLE.length];
      next.set(studentId, nextStatus);
      return next;
    });
  }, []);

  const handleMarkAllPresent = useCallback(() => {
    setAttendanceMap((prev) => {
      const next = new Map();
      prev.forEach((_, id) => next.set(id, "present"));
      return next;
    });
  }, []);

  const handleMarkAllAbsent = useCallback(() => {
    setAttendanceMap((prev) => {
      const next = new Map();
      prev.forEach((_, id) => next.set(id, "absent"));
      return next;
    });
  }, []);

  const handleMarkAllLeave = useCallback(() => {
    setAttendanceMap((prev) => {
      const next = new Map();
      prev.forEach((_, id) => next.set(id, "leave"));
      return next;
    });
  }, []);

  const handleSave = useCallback(() => {
    if (
      !selectedSectionId ||
      !selectedSubjectId ||
      !selectedDate ||
      !selectedPeriod
    )
      return;

    const records = Array.from(attendanceMap.entries()).map(
      ([student, status]) => ({
        student,
        status,
      }),
    );

    saveMutation.mutate({
      section: selectedSectionId,
      subject: selectedSubjectId,
      date: selectedDate,
      period: selectedPeriod,
      records,
    });
  }, [
    saveMutation,
    selectedSectionId,
    selectedSubjectId,
    selectedDate,
    selectedPeriod,
    attendanceMap,
  ]);

  const handleSelectHistoryDate = useCallback((date) => {
    setSelectedDate(date);
    setSelectedPeriod(null);
  }, []);

  const subjects = subjectsData?.data ?? [];
  const history = historyData?.data ?? [];

  const presentCount = Array.from(attendanceMap.values()).filter(
    (s) => s === "present",
  ).length;
  const absentCount = Array.from(attendanceMap.values()).filter(
    (s) => s === "absent",
  ).length;
  const leaveCount = Array.from(attendanceMap.values()).filter(
    (s) => s === "leave",
  ).length;
  const totalCount = attendanceMap.size;

  const canMark = Boolean(
    selectedSectionId && selectedSubjectId && selectedDate && selectedPeriod,
  );

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 p-6">
        <h1 className="text-xl font-bold text-neutral-900">Attendance</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Select your section, subject, date and period to mark attendance.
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
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-6 sm:flex-row sm:items-center">
          <SubjectSelect
            value={selectedSubjectId}
            onChange={handleSubjectChange}
            subjects={subjects}
            isLoading={isSubjectsLoading}
          />
          <DateInput value={selectedDate} onChange={handleDateChange} />
        </div>
      )}

      {selectedSectionId && selectedSubjectId && selectedDate && (
        <div className="border-b border-neutral-100 p-6">
          <h3 className="mb-2 text-sm font-bold text-neutral-900">
            Select Period
          </h3>
          <PeriodSelector
            periods={availablePeriods}
            selected={selectedPeriod}
            onSelect={handlePeriodSelect}
            isLoading={isPeriodsLoading}
          />
        </div>
      )}

      {canMark && (
        <div className="grid grid-cols-1 gap-0 md:grid-cols-3">
          <div className="border-b border-neutral-100 p-6 md:col-span-2 md:border-b-0 md:border-r">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-neutral-900">
                Students{" "}
                {totalCount > 0 && (
                  <span className="font-normal text-neutral-400">
                    ({presentCount} present · {absentCount} absent ·{" "}
                    {leaveCount} leave)
                  </span>
                )}
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleMarkAllPresent}
                  className="rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50"
                >
                  Mark All Present
                </button>
                <button
                  type="button"
                  onClick={handleMarkAllAbsent}
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                >
                  Mark All Absent
                </button>
                <button
                  type="button"
                  onClick={handleMarkAllLeave}
                  className="rounded-lg border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-600 transition hover:bg-amber-50"
                >
                  Mark All Leave
                </button>
              </div>
            </div>

            <div className="max-h-[28rem] space-y-2 overflow-y-auto">
              {isStudentsLoading || isAttendanceLoading ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
                  <Loader2 size={16} className="animate-spin" />
                  Loading students...
                </div>
              ) : sectionStudents.length === 0 ? (
                <p className="py-10 text-center text-sm text-neutral-400">
                  No students assigned to this section yet.
                </p>
              ) : (
                sectionStudents.map((student) => (
                  <StudentAttendanceRow
                    key={student._id}
                    student={student}
                    status={attendanceMap.get(student._id) ?? "present"}
                    onToggle={handleToggleStudent}
                  />
                ))
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
              <div>
                {saveError && (
                  <p className="text-xs font-medium text-red-600">
                    {saveError}
                  </p>
                )}
                {saveSuccess && (
                  <p className="text-xs font-medium text-emerald-600">
                    {saveSuccess}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={
                  sectionStudents.length === 0 || saveMutation.isPending
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0038a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002d87] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saveMutation.isPending && (
                  <Loader2 size={14} className="animate-spin" />
                )}
                Save Attendance
              </button>
            </div>
          </div>

          <div className="p-6">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-neutral-900">
              <History size={16} />
              Recent Sheets
            </h3>

            {isHistoryLoading ? (
              <div className="flex items-center gap-2 text-sm text-neutral-400">
                <Loader2 size={14} className="animate-spin" />
                Loading...
              </div>
            ) : history.length === 0 ? (
              <p className="text-sm text-neutral-400">
                No attendance marked yet.
              </p>
            ) : (
              <div className="space-y-1">
                {history.map((entry) => (
                  <HistoryRow
                    key={entry._id}
                    entry={entry}
                    onSelectDate={handleSelectHistoryDate}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default memo(Attendance);