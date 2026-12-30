// import { memo, useMemo } from "react";
// import { useQuery } from "@tanstack/react-query";
// import { Loader2, BookOpen } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

// const fetchMyTeachingTimetable = async ({ signal }) => {
//   const { data } = await axiosInstance.get(
//     API_PATHS.GET_MY_TEACHING_TIMETABLE,
//     {
//       signal,
//     },
//   );
//   return data;
// };

// const LectureCell = memo(function LectureCell({ slot }) {
//   if (!slot) {
//     return (
//       <div className="flex h-20 w-full items-center justify-center rounded-lg border border-dashed border-neutral-200" />
//     );
//   }

//   return (
//     <div className="flex h-20 w-full flex-col items-start justify-center gap-0.5 rounded-lg border border-blue-100 bg-blue-50/60 px-2.5 py-2">
//       <span className="truncate text-xs font-bold text-[#0038a8]">
//         {slot.subject?.code}
//       </span>
//       <span className="truncate text-[11px] text-neutral-500">
//         {slot.section?.sectionName} · {slot.section?.course}
//       </span>
//       <span className="truncate text-[10px] text-neutral-400">
//         Y{slot.section?.year} S{slot.section?.semester}
//       </span>
//     </div>
//   );
// });

// const Timetable = () => {
//   const { data, isLoading, isError } = useQuery({
//     queryKey: ["my-teaching-timetable"],
//     queryFn: fetchMyTeachingTimetable,
//     staleTime: 60_000,
//   });

//   const slotsByKey = useMemo(() => {
//     const map = new Map();
//     (data?.data ?? []).forEach((slot) => {
//       map.set(`${slot.day}-${slot.period}`, slot);
//     });
//     return map;
//   }, [data]);

//   const hasAnyLectures = (data?.data ?? []).length > 0;

//   return (
//     <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
//       <div className="border-b border-neutral-100 p-6">
//         <h1 className="text-xl font-bold text-neutral-900">My Timetable</h1>
//         <p className="mt-1 text-sm text-neutral-500">
//           Your assigned lectures across all sections.
//         </p>
//       </div>

//       <div className="overflow-x-auto p-6">
//         {isLoading ? (
//           <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
//             <Loader2 size={16} className="animate-spin" />
//             Loading your timetable...
//           </div>
//         ) : isError ? (
//           <p className="py-10 text-center text-sm text-red-500">
//             Failed to load timetable. Please try again.
//           </p>
//         ) : !hasAnyLectures ? (
//           <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-neutral-400">
//             <BookOpen size={24} className="text-neutral-300" />
//             No lectures assigned to you yet.
//           </div>
//         ) : (
//           <table className="w-full border-separate border-spacing-2">
//             <thead>
//               <tr>
//                 <th className="w-16 text-xs font-semibold uppercase text-neutral-400">
//                   Period
//                 </th>
//                 {DAYS.map((day) => (
//                   <th
//                     key={day}
//                     className="text-xs font-semibold uppercase text-neutral-400"
//                   >
//                     {day}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               {PERIODS.map((period) => (
//                 <tr key={period}>
//                   <td className="text-center text-sm font-semibold text-neutral-500">
//                     {period}
//                   </td>
//                   {DAYS.map((day) => (
//                     <td key={`${day}-${period}`}>
//                       <LectureCell
//                         slot={slotsByKey.get(`${day}-${period}`) ?? null}
//                       />
//                     </td>
//                   ))}
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         )}
//       </div>
//     </div>
//   );
// };

// export default memo(Timetable);

import { memo, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, BookOpen, MapPin } from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

const fetchMyTeachingTimetable = async ({ signal }) => {
  const { data } = await axiosInstance.get(
    API_PATHS.GET_MY_TEACHING_TIMETABLE,
    {
      signal,
    },
  );
  return data;
};

const LectureCell = memo(function LectureCell({ slot }) {
  if (!slot) {
    return (
      <div className="flex h-20 w-full items-center justify-center rounded-lg border border-dashed border-neutral-200" />
    );
  }

  return (
    <div className="flex h-20 w-full flex-col items-start justify-center gap-0.5 rounded-lg border border-blue-100 bg-blue-50/60 px-2.5 py-2">
      <span className="truncate text-xs font-bold text-[#0038a8]">
        {slot.subject?.code}
      </span>
      <span className="truncate text-[11px] text-neutral-500">
        {slot.section?.sectionName} · {slot.section?.course}
      </span>
      <span className="truncate text-[10px] text-neutral-400">
        Y{slot.section?.year} S{slot.section?.semester}
      </span>
      {slot.location && (
        <span className="flex items-center gap-0.5 truncate text-[10px] font-medium text-neutral-500">
          <MapPin size={9} />
          {slot.location}
        </span>
      )}
    </div>
  );
});

const Timetable = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-teaching-timetable"],
    queryFn: fetchMyTeachingTimetable,
    staleTime: 60_000,
  });

  const slotsByKey = useMemo(() => {
    const map = new Map();
    (data?.data ?? []).forEach((slot) => {
      map.set(`${slot.day}-${slot.period}`, slot);
    });
    return map;
  }, [data]);

  const hasAnyLectures = (data?.data ?? []).length > 0;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 p-6">
        <h1 className="text-xl font-bold text-neutral-900">My Timetable</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Your assigned lectures across all sections.
        </p>
      </div>

      <div className="overflow-x-auto p-6">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-neutral-400">
            <Loader2 size={16} className="animate-spin" />
            Loading your timetable...
          </div>
        ) : isError ? (
          <p className="py-10 text-center text-sm text-red-500">
            Failed to load timetable. Please try again.
          </p>
        ) : !hasAnyLectures ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-neutral-400">
            <BookOpen size={24} className="text-neutral-300" />
            No lectures assigned to you yet.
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
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default memo(Timetable);