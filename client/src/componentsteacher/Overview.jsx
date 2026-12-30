// import { memo, useCallback } from "react";
// import {
//   CalendarDays,
//   ClipboardCheck,
//   GraduationCap,
//   FileText,
//   ArrowRight,
//   NotebookPen,
// } from "lucide-react";

// const QuickLinkCard = memo(function QuickLinkCard({
//   icon: Icon,
//   label,
//   description,
//   onClick,
// }) {
//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       className="group flex items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-200 hover:bg-blue-50/30"
//     >
//       <div className="flex items-center gap-3.5">
//         <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0038a8]">
//           <Icon size={20} />
//         </div>

//         <div>
//           <p className="text-sm font-bold text-neutral-900">{label}</p>
//           <p className="mt-0.5 text-xs text-neutral-500">{description}</p>
//         </div>
//       </div>

//       <ArrowRight
//         size={18}
//         className="text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-[#0038a8]"
//       />
//     </button>
//   );
// });

// const Overview = ({ onNavigate }) => {
//   const navigateTimetable = useCallback(() => {
//     onNavigate?.("timetable");
//   }, [onNavigate]);

//   const navigateAttendance = useCallback(() => {
//     onNavigate?.("attendance");
//   }, [onNavigate]);

//   const navigateMarks = useCallback(() => {
//     onNavigate?.("marks");
//   }, [onNavigate]);

//   const navigateContent = useCallback(() => {
//     onNavigate?.("content");
//   }, [onNavigate]);

//  const navigateAssignment = useCallback(() => {
//     onNavigate?.("assignment");
//   }, [onNavigate]);

//   return (
//     <div className="space-y-6">
//       <div>
//         <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-400">
//           Quick Access
//         </h2>

//         <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//           <QuickLinkCard
//             icon={CalendarDays}
//             label="My Timetable"
//             description="View your teaching schedule"
//             onClick={navigateTimetable}
//           />

//           <QuickLinkCard
//             icon={ClipboardCheck}
//             label="Attendance"
//             description="Mark and manage student attendance"
//             onClick={navigateAttendance}
//           />

//           <QuickLinkCard
//             icon={GraduationCap}
//             label="Marks"
//             description="Manage student marks and results"
//             onClick={navigateMarks}
//           />

//           <QuickLinkCard
//             icon={FileText}
//             label="Upload Content"
//             description="Upload notes and study materials"
//             onClick={navigateContent}
//           />

//           <QuickLinkCard
//             icon={NotebookPen}
//             label="Assignments"
//             description="Manage student assignments"
//             onClick={navigateAssignment}
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default memo(Overview);

// import { memo, useCallback, useMemo, useState } from "react";
// import { useQuery } from "@tanstack/react-query";
// import {
//   CalendarDays,
//   ClipboardCheck,
//   GraduationCap,
//   FileText,
//   ArrowRight,
//   NotebookPen,
//   Loader2,
//   UserRound,
// } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// /* ---------------------------------------------------------
//    Quick Access
// --------------------------------------------------------- */

// const QuickLinkCard = memo(function QuickLinkCard({
//   icon: Icon,
//   label,
//   description,
//   onClick,
// }) {
//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       className="group flex items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-200 hover:bg-blue-50/30"
//     >
//       <div className="flex items-center gap-3.5">
//         <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0038a8]">
//           <Icon size={20} />
//         </div>

//         <div>
//           <p className="text-sm font-bold text-neutral-900">{label}</p>
//           <p className="mt-0.5 text-xs text-neutral-500">{description}</p>
//         </div>
//       </div>

//       <ArrowRight
//         size={18}
//         className="text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-[#0038a8]"
//       />
//     </button>
//   );
// });

// /* ---------------------------------------------------------
//    Attendance Analytics — self-contained, embedded below Quick Access
// --------------------------------------------------------- */

// // Teacher has no "my sections" endpoint — sections are derived from
// // their teaching timetable, same pattern used in Marks.jsx / leave
// // requests for the teacher role.
// const fetchTeacherSections = async ({ signal }) => {
//   const { data } = await axiosInstance.get(
//     API_PATHS.GET_MY_TEACHING_TIMETABLE,
//     {
//       signal,
//     },
//   );
//   return data;
// };

// const fetchSectionAttendanceAnalytics = async ({ queryKey, signal }) => {
//   const [, sectionId] = queryKey;
//   const { data } = await axiosInstance.get(API_PATHS.GET_ATTENDANCE_ANALYTICS, {
//     params: { section: sectionId },
//     signal,
//   });
//   return data;
// };

// const percentageColor = (pct) => {
//   if (pct >= 75) return "text-emerald-600";
//   if (pct >= 60) return "text-amber-600";
//   return "text-red-600";
// };

// const AnalyticsSectionTabs = memo(function AnalyticsSectionTabs({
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
//           onClick={() => onSelect(s._id)}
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

// const StudentAnalyticsRow = memo(function StudentAnalyticsRow({ entry }) {
//   return (
//     <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
//       <td className="px-3 py-2.5">
//         <div className="flex items-center gap-2.5">
//           <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
//             <UserRound size={14} />
//           </div>
//           <div className="min-w-0">
//             <p className="truncate text-sm font-semibold text-neutral-900">
//               {entry.student?.name}
//             </p>
//             <p className="truncate text-xs text-neutral-400">
//               {entry.student?.loginId}
//             </p>
//           </div>
//         </div>
//       </td>

//       {entry.subjectWise.map((sw) => (
//         <td
//           key={sw.subject?._id ?? sw.subject}
//           className={`px-3 py-2.5 text-center text-sm font-semibold ${percentageColor(sw.percentage)}`}
//         >
//           {sw.totalClasses === 0 ? "--" : `${sw.percentage}%`}
//         </td>
//       ))}

//       <td
//         className={`px-3 py-2.5 text-center text-sm font-bold ${percentageColor(entry.overall.percentage)}`}
//       >
//         {entry.overall.totalClasses === 0
//           ? "--"
//           : `${entry.overall.percentage}%`}
//       </td>
//     </tr>
//   );
// });

// const AttendanceAnalytics = () => {
//   const [selectedSectionId, setSelectedSectionId] = useState(null);

//   const { data: timetableData, isLoading: isSectionsLoading } = useQuery({
//     queryKey: ["teacher-sections-analytics"],
//     queryFn: fetchTeacherSections,
//     staleTime: 60_000,
//   });

//   // Derive the distinct list of sections this teacher teaches from their
//   // timetable slots — same dedup pattern as Marks.jsx.
//   const sections = useMemo(() => {
//     const slots = timetableData?.data ?? [];
//     const seen = new Set();
//     const list = [];
//     slots.forEach((slot) => {
//       const sec = slot.section;
//       if (sec?._id && !seen.has(sec._id)) {
//         seen.add(sec._id);
//         list.push(sec);
//       }
//     });
//     return list;
//   }, [timetableData]);

//   const {
//     data: analyticsData,
//     isLoading: isAnalyticsLoading,
//     isError,
//   } = useQuery({
//     queryKey: ["attendance-analytics", selectedSectionId],
//     queryFn: fetchSectionAttendanceAnalytics,
//     enabled: Boolean(selectedSectionId),
//     staleTime: 30_000,
//   });

//   const handleSelectSection = useCallback((id) => {
//     setSelectedSectionId(id);
//   }, []);

//   const subjects = useMemo(
//     () => analyticsData?.data?.subjects ?? [],
//     [analyticsData],
//   );
//   const students = useMemo(
//     () => analyticsData?.data?.students ?? [],
//     [analyticsData],
//   );

//   return (
//     <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
//       <div className="border-b border-neutral-100 p-6">
//         <h2 className="text-sm font-bold text-neutral-900">
//           Attendance Analytics
//         </h2>
//         <p className="mt-1 text-xs text-neutral-500">
//           Subject-wise and overall attendance percentage for every student in a
//           section you teach.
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
//             No lectures assigned to you in the timetable yet.
//           </p>
//         ) : (
//           <AnalyticsSectionTabs
//             sections={sections}
//             selectedId={selectedSectionId}
//             onSelect={handleSelectSection}
//           />
//         )}
//       </div>

//       {selectedSectionId && (
//         <div className="p-6">
//           <div className="overflow-x-auto">
//             {isAnalyticsLoading ? (
//               <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
//                 <Loader2 size={16} className="animate-spin" />
//                 Loading attendance analytics...
//               </div>
//             ) : isError ? (
//               <p className="py-10 text-center text-sm text-red-500">
//                 Failed to load analytics. Please try again.
//               </p>
//             ) : students.length === 0 ? (
//               <p className="py-10 text-center text-sm text-neutral-400">
//                 No students assigned to this section yet.
//               </p>
//             ) : subjects.length === 0 ? (
//               <p className="py-10 text-center text-sm text-neutral-400">
//                 No subjects scheduled for you in this section's timetable yet.
//               </p>
//             ) : (
//               <table className="w-full min-w-[560px]">
//                 <thead>
//                   <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
//                     <th className="px-3 py-3">Student</th>
//                     {subjects.map((subj) => (
//                       <th key={subj._id} className="px-3 py-3 text-center">
//                         {subj.code}
//                       </th>
//                     ))}
//                     <th className="px-3 py-3 text-center">Overall</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {students.map((entry) => (
//                     <StudentAnalyticsRow
//                       key={entry.student?._id ?? entry.student}
//                       entry={entry}
//                     />
//                   ))}
//                 </tbody>
//               </table>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// /* ---------------------------------------------------------
//    Main component
// --------------------------------------------------------- */

// const Overview = ({ onNavigate }) => {
//   const navigateTimetable = useCallback(() => {
//     onNavigate?.("timetable");
//   }, [onNavigate]);

//   const navigateAttendance = useCallback(() => {
//     onNavigate?.("attendance");
//   }, [onNavigate]);

//   const navigateMarks = useCallback(() => {
//     onNavigate?.("marks");
//   }, [onNavigate]);

//   const navigateContent = useCallback(() => {
//     onNavigate?.("content");
//   }, [onNavigate]);

//   const navigateAssignment = useCallback(() => {
//     onNavigate?.("assignment");
//   }, [onNavigate]);

//   return (
//     <div className="space-y-6">
//       <div>
//         <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-400">
//           Quick Access
//         </h2>

//         <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//           <QuickLinkCard
//             icon={CalendarDays}
//             label="My Timetable"
//             description="View your teaching schedule"
//             onClick={navigateTimetable}
//           />

//           <QuickLinkCard
//             icon={ClipboardCheck}
//             label="Attendance"
//             description="Mark and manage student attendance"
//             onClick={navigateAttendance}
//           />

//           <QuickLinkCard
//             icon={GraduationCap}
//             label="Marks"
//             description="Manage student marks and results"
//             onClick={navigateMarks}
//           />

//           <QuickLinkCard
//             icon={FileText}
//             label="Upload Content"
//             description="Upload notes and study materials"
//             onClick={navigateContent}
//           />

//           <QuickLinkCard
//             icon={NotebookPen}
//             label="Assignments"
//             description="Manage student assignments"
//             onClick={navigateAssignment}
//           />
//         </div>
//       </div>

//       <AttendanceAnalytics />
//     </div>
//   );
// };

// export default memo(Overview);

import { memo, useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  FileText,
  ArrowRight,
  NotebookPen,
  Loader2,
  UserRound,
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";
import DownloadAttendance from "./Downloadattendance.jsx";

/* ---------------------------------------------------------
   Quick Access
--------------------------------------------------------- */

const QuickLinkCard = memo(function QuickLinkCard({
  icon: Icon,
  label,
  description,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-200 hover:bg-blue-50/30"
    >
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0038a8]">
          <Icon size={20} />
        </div>

        <div>
          <p className="text-sm font-bold text-neutral-900">{label}</p>
          <p className="mt-0.5 text-xs text-neutral-500">{description}</p>
        </div>
      </div>

      <ArrowRight
        size={18}
        className="text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-[#0038a8]"
      />
    </button>
  );
});

/* ---------------------------------------------------------
   Attendance Analytics — self-contained, embedded below Quick Access
--------------------------------------------------------- */

// Teacher has no "my sections" endpoint — sections are derived from
// their teaching timetable, same pattern used in Marks.jsx / leave
// requests for the teacher role.
const fetchTeacherSections = async ({ signal }) => {
  const { data } = await axiosInstance.get(
    API_PATHS.GET_MY_TEACHING_TIMETABLE,
    {
      signal,
    },
  );
  return data;
};

const fetchSectionAttendanceAnalytics = async ({ queryKey, signal }) => {
  const [, sectionId] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_ATTENDANCE_ANALYTICS, {
    params: { section: sectionId },
    signal,
  });
  return data;
};

const percentageColor = (pct) => {
  if (pct >= 75) return "text-emerald-600";
  if (pct >= 60) return "text-amber-600";
  return "text-red-600";
};

const AnalyticsSectionTabs = memo(function AnalyticsSectionTabs({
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
          onClick={() => onSelect(s._id)}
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

const StudentAnalyticsRow = memo(function StudentAnalyticsRow({ entry }) {
  return (
    <tr className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60">
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <UserRound size={14} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-neutral-900">
              {entry.student?.name}
            </p>
            <p className="truncate text-xs text-neutral-400">
              {entry.student?.loginId}
            </p>
          </div>
        </div>
      </td>

      {entry.subjectWise.map((sw) => (
        <td
          key={sw.subject?._id ?? sw.subject}
          className={`px-3 py-2.5 text-center text-sm font-semibold ${percentageColor(sw.percentage)}`}
        >
          {sw.totalClasses === 0 ? "--" : `${sw.percentage}%`}
        </td>
      ))}

      <td
        className={`px-3 py-2.5 text-center text-sm font-bold ${percentageColor(entry.overall.percentage)}`}
      >
        {entry.overall.totalClasses === 0
          ? "--"
          : `${entry.overall.percentage}%`}
      </td>
    </tr>
  );
});

const AttendanceAnalytics = () => {
  const [selectedSectionId, setSelectedSectionId] = useState(null);

  const { data: timetableData, isLoading: isSectionsLoading } = useQuery({
    queryKey: ["teacher-sections-analytics"],
    queryFn: fetchTeacherSections,
    staleTime: 60_000,
  });

  // Derive the distinct list of sections this teacher teaches from their
  // timetable slots — same dedup pattern as Marks.jsx.
  const sections = useMemo(() => {
    const slots = timetableData?.data ?? [];
    const seen = new Set();
    const list = [];
    slots.forEach((slot) => {
      const sec = slot.section;
      if (sec?._id && !seen.has(sec._id)) {
        seen.add(sec._id);
        list.push(sec);
      }
    });
    return list;
  }, [timetableData]);

  const selectedSection = useMemo(
    () => sections.find((s) => s._id === selectedSectionId) ?? null,
    [sections, selectedSectionId],
  );

  const {
    data: analyticsData,
    isLoading: isAnalyticsLoading,
    isError,
  } = useQuery({
    queryKey: ["attendance-analytics", selectedSectionId],
    queryFn: fetchSectionAttendanceAnalytics,
    enabled: Boolean(selectedSectionId),
    staleTime: 30_000,
  });

  const handleSelectSection = useCallback((id) => {
    setSelectedSectionId(id);
  }, []);

  const subjects = useMemo(
    () => analyticsData?.data?.subjects ?? [],
    [analyticsData],
  );
  const students = useMemo(
    () => analyticsData?.data?.students ?? [],
    [analyticsData],
  );

  const canDownload =
    Boolean(selectedSectionId) &&
    !isAnalyticsLoading &&
    !isError &&
    subjects.length > 0 &&
    students.length > 0;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-neutral-100 p-6">
        <div>
          <h2 className="text-sm font-bold text-neutral-900">
            Attendance Analytics
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Subject-wise and overall attendance percentage for every student in
            a section you teach.
          </p>
        </div>

        {canDownload && (
          <DownloadAttendance
            section={selectedSection}
            subjects={subjects}
            students={students}
          />
        )}
      </div>

      <div className="border-b border-neutral-100 p-6">
        {isSectionsLoading ? (
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your sections...
          </div>
        ) : sections.length === 0 ? (
          <p className="text-sm text-neutral-400">
            No lectures assigned to you in the timetable yet.
          </p>
        ) : (
          <AnalyticsSectionTabs
            sections={sections}
            selectedId={selectedSectionId}
            onSelect={handleSelectSection}
          />
        )}
      </div>

      {selectedSectionId && (
        <div className="p-6">
          <div className="overflow-x-auto">
            {isAnalyticsLoading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
                <Loader2 size={16} className="animate-spin" />
                Loading attendance analytics...
              </div>
            ) : isError ? (
              <p className="py-10 text-center text-sm text-red-500">
                Failed to load analytics. Please try again.
              </p>
            ) : students.length === 0 ? (
              <p className="py-10 text-center text-sm text-neutral-400">
                No students assigned to this section yet.
              </p>
            ) : subjects.length === 0 ? (
              <p className="py-10 text-center text-sm text-neutral-400">
                No subjects scheduled for you in this section's timetable yet.
              </p>
            ) : (
              <table className="w-full min-w-[560px]">
                <thead>
                  <tr className="border-b border-neutral-100 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
                    <th className="px-3 py-3">Student</th>
                    {subjects.map((subj) => (
                      <th key={subj._id} className="px-3 py-3 text-center">
                        {subj.code}
                      </th>
                    ))}
                    <th className="px-3 py-3 text-center">Overall</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((entry) => (
                    <StudentAnalyticsRow
                      key={entry.student?._id ?? entry.student}
                      entry={entry}
                    />
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */

const Overview = ({ onNavigate }) => {
  const navigateTimetable = useCallback(() => {
    onNavigate?.("timetable");
  }, [onNavigate]);

  const navigateAttendance = useCallback(() => {
    onNavigate?.("attendance");
  }, [onNavigate]);

  const navigateMarks = useCallback(() => {
    onNavigate?.("marks");
  }, [onNavigate]);

  const navigateContent = useCallback(() => {
    onNavigate?.("content");
  }, [onNavigate]);

  const navigateAssignment = useCallback(() => {
    onNavigate?.("assignment");
  }, [onNavigate]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-400">
          Quick Access
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <QuickLinkCard
            icon={CalendarDays}
            label="My Timetable"
            description="View your teaching schedule"
            onClick={navigateTimetable}
          />

          <QuickLinkCard
            icon={ClipboardCheck}
            label="Attendance"
            description="Mark and manage student attendance"
            onClick={navigateAttendance}
          />

          <QuickLinkCard
            icon={GraduationCap}
            label="Marks"
            description="Manage student marks and results"
            onClick={navigateMarks}
          />

          <QuickLinkCard
            icon={FileText}
            label="Upload Content"
            description="Upload notes and study materials"
            onClick={navigateContent}
          />

          <QuickLinkCard
            icon={NotebookPen}
            label="Assignments"
            description="Manage student assignments"
            onClick={navigateAssignment}
          />
        </div>
      </div>

      <AttendanceAnalytics />
    </div>
  );
};

export default memo(Overview);