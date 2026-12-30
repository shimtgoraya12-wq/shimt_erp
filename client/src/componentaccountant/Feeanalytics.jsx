// import { memo } from "react";
// import { useQuery } from "@tanstack/react-query";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
//   CartesianGrid,
// } from "recharts";
// import { Loader2, IndianRupee, TrendingUp, TrendingDown } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// const fetchFeeAnalytics = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_FEE_ANALYTICS, {
//     signal,
//   });
//   return data;
// };

// const formatCurrency = (value) => `₹${value.toLocaleString("en-IN")}`;

// const SummaryCard = memo(function SummaryCard({
//   icon: Icon,
//   label,
//   value,
//   tone,
// }) {
//   const toneClasses = {
//     blue: "bg-blue-50 text-[#0038a8]",
//     emerald: "bg-emerald-50 text-emerald-600",
//     red: "bg-red-50 text-red-600",
//   };

//   return (
//     <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
//       <div className="flex items-center gap-3">
//         <div
//           className={`flex h-10 w-10 items-center justify-center rounded-xl ${toneClasses[tone]}`}
//         >
//           <Icon size={18} />
//         </div>
//         <div>
//           <p className="text-xs font-medium text-neutral-400">{label}</p>
//           <p className="text-lg font-bold text-neutral-900">
//             {formatCurrency(value)}
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// });

// const CustomTooltip = ({ active, payload, label }) => {
//   if (!active || !payload?.length) return null;

//   return (
//     <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs shadow-sm">
//       <p className="font-semibold text-neutral-700">{label}</p>
//       <p className="text-[#0038a8]">{formatCurrency(payload[0].value)}</p>
//     </div>
//   );
// };

// const YearlyRow = memo(function YearlyRow({ entry }) {
//   return (
//     <div className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm">
//       <span className="font-medium text-neutral-700">{entry.year}</span>
//       <span className="font-semibold text-emerald-600">
//         {formatCurrency(entry.amount)}
//       </span>
//     </div>
//   );
// });

// const FeeAnalytics = () => {
//   const { data, isLoading, isError } = useQuery({
//     queryKey: ["fee-analytics"],
//     queryFn: fetchFeeAnalytics,
//     staleTime: 30_000,
//   });

//   const analytics = data?.data;

//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center gap-2 rounded-2xl border border-neutral-200 bg-white p-16 text-sm text-neutral-400 shadow-sm">
//         <Loader2 size={16} className="animate-spin" />
//         Loading fee analytics...
//       </div>
//     );
//   }

//   if (isError || !analytics) {
//     return (
//       <div className="rounded-2xl border border-neutral-200 bg-white p-16 text-center text-sm text-red-500 shadow-sm">
//         Failed to load analytics. Please try again.
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
//         <SummaryCard
//           icon={IndianRupee}
//           label="Total Fee Amount"
//           value={analytics.totalAmount}
//           tone="blue"
//         />
//         <SummaryCard
//           icon={TrendingUp}
//           label="Total Collected"
//           value={analytics.totalPaid}
//           tone="emerald"
//         />
//         <SummaryCard
//           icon={TrendingDown}
//           label="Total Pending"
//           value={analytics.totalPending}
//           tone="red"
//         />
//       </div>

//       <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
//         <h2 className="mb-4 text-sm font-bold text-neutral-900">
//           Monthly Collection — {analytics.currentYear}
//         </h2>

//         <div className="h-72 w-full">
//           <ResponsiveContainer width="100%" height="100%">
//             <BarChart
//               data={analytics.monthly}
//               margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
//             >
//               <CartesianGrid
//                 strokeDasharray="3 3"
//                 vertical={false}
//                 stroke="#f0f0f0"
//               />
//               <XAxis
//                 dataKey="month"
//                 tick={{ fontSize: 12, fill: "#a3a3a3" }}
//                 axisLine={false}
//                 tickLine={false}
//               />
//               <YAxis
//                 tick={{ fontSize: 12, fill: "#a3a3a3" }}
//                 axisLine={false}
//                 tickLine={false}
//               />
//               <Tooltip
//                 content={<CustomTooltip />}
//                 cursor={{ fill: "#f5f5f5" }}
//               />
//               <Bar dataKey="amount" fill="#0038a8" radius={[6, 6, 0, 0]} />
//             </BarChart>
//           </ResponsiveContainer>
//         </div>
//       </div>

//       <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
//         <h2 className="mb-3 text-sm font-bold text-neutral-900">
//           Yearly Collection
//         </h2>

//         {analytics.yearly.length === 0 ? (
//           <p className="py-6 text-center text-sm text-neutral-400">
//             No payment records yet.
//           </p>
//         ) : (
//           <div className="divide-y divide-neutral-100">
//             {analytics.yearly.map((entry) => (
//               <YearlyRow key={entry.year} entry={entry} />
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default memo(FeeAnalytics);

import { memo, useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Loader2, IndianRupee, TrendingUp, TrendingDown } from "lucide-react";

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

// const COURSE_TOTAL_SEMESTERS = {
//   BCA: 6,
//   BBM: 6,
//   BCOM: 6,
//   BSCFD: 6,
//   BHMCT: 8,
//   BMLS: 8,
//   COSMETOLOGY_1M: 1,
//   COSMETOLOGY_3M: 1,
//   COSMETOLOGY_6M: 1,
//   HOTEL_MGMT_3M: 1,
//   HOTEL_MGMT_6M: 1,
//   FASHION_DESIGN_3M: 1,
//   FASHION_DESIGN_6M: 1,
//   COMPUTER_3M: 1,
//   COMPUTER_6M: 1,
// };

const COURSE_TOTAL_SEMESTERS = {
  BCA: 6,
  "BCA DIPLOMA 6 MONTH": 1,
  "BCA DIPLOMA 1 YEAR": 2,
  "B.COM (H)": 6,
  BBA: 6,
  "B.SC (FD)": 6,
  BHMCT: 8,
};

const fetchFeeAnalytics = async ({ queryKey, signal }) => {
  const [, params] = queryKey;
  const { data } = await axiosInstance.get(API_PATHS.GET_FEE_ANALYTICS, {
    params,
    signal,
  });
  return data;
};

const formatCurrency = (value) => `₹${value.toLocaleString("en-IN")}`;

/* ---------------------------------------------------------
   Sub-components
--------------------------------------------------------- */

const CourseFilter = memo(function CourseFilter({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-56"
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

const SemesterFilter = memo(function SemesterFilter({
  value,
  onChange,
  totalSemesters,
}) {
  const options = Array.from({ length: totalSemesters }, (_, i) => i + 1);

  return (
    <select
      value={value}
      onChange={onChange}
      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-44"
    >
      <option value="all">All Semesters</option>
      {options.map((s) => (
        <option key={s} value={s}>
          Semester {s}
        </option>
      ))}
    </select>
  );
});

const SummaryCard = memo(function SummaryCard({
  icon: Icon,
  label,
  value,
  tone,
}) {
  const toneClasses = {
    blue: "bg-blue-50 text-[#0038a8]",
    emerald: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${toneClasses[tone]}`}
        >
          <Icon size={18} />
        </div>
        <div>
          <p className="text-xs font-medium text-neutral-400">{label}</p>
          <p className="text-lg font-bold text-neutral-900">
            {formatCurrency(value)}
          </p>
        </div>
      </div>
    </div>
  );
});

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs shadow-sm">
      <p className="font-semibold text-neutral-700">{label}</p>
      <p className="text-[#0038a8]">{formatCurrency(payload[0].value)}</p>
    </div>
  );
};

const YearlyRow = memo(function YearlyRow({ entry }) {
  return (
    <div className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm">
      <span className="font-medium text-neutral-700">{entry.year}</span>
      <span className="font-semibold text-emerald-600">
        {formatCurrency(entry.amount)}
      </span>
    </div>
  );
});

const BreakdownRow = memo(function BreakdownRow({ label, entry, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="grid w-full grid-cols-4 items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs transition hover:bg-neutral-50"
    >
      <span className="font-semibold text-neutral-800">{label}</span>
      <span className="text-neutral-500">
        {formatCurrency(entry.totalAmount)}
      </span>
      <span className="text-emerald-600">
        {formatCurrency(entry.totalPaid)}
      </span>
      <span className="text-red-500">{formatCurrency(entry.totalPending)}</span>
    </button>
  );
});

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */
const FeeAnalytics = () => {
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [selectedSemester, setSelectedSemester] = useState("all");

  const queryParams = useMemo(
    () => ({
      ...(selectedCourse !== "all" && { course: selectedCourse }),
      ...(selectedSemester !== "all" && { semester: selectedSemester }),
    }),
    [selectedCourse, selectedSemester],
  );

  const { data, isLoading, isError } = useQuery({
    queryKey: ["fee-analytics", queryParams],
    queryFn: fetchFeeAnalytics,
    staleTime: 30_000,
  });

  const analytics = data?.data;

  const totalSemestersForCourse =
    selectedCourse !== "all"
      ? (COURSE_TOTAL_SEMESTERS[selectedCourse] ?? 1)
      : 1;

  const handleCourseChange = useCallback((e) => {
    setSelectedCourse(e.target.value);
    setSelectedSemester("all"); // semester options depend on the course
  }, []);

  const handleSemesterChange = useCallback((e) => {
    setSelectedSemester(e.target.value);
  }, []);

  const handleCourseRowClick = useCallback((course) => {
    setSelectedCourse(course);
    setSelectedSemester("all");
  }, []);

  const handleSemesterRowClick = useCallback((semester) => {
    setSelectedSemester(String(semester));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <CourseFilter value={selectedCourse} onChange={handleCourseChange} />
        {selectedCourse !== "all" && (
          <SemesterFilter
            value={selectedSemester}
            onChange={handleSemesterChange}
            totalSemesters={totalSemestersForCourse}
          />
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-neutral-200 bg-white p-16 text-sm text-neutral-400 shadow-sm">
          <Loader2 size={16} className="animate-spin" />
          Loading fee analytics...
        </div>
      ) : isError || !analytics ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-16 text-center text-sm text-red-500 shadow-sm">
          Failed to load analytics. Please try again.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SummaryCard
              icon={IndianRupee}
              label="Total Fee Amount"
              value={analytics.totalAmount}
              tone="blue"
            />
            <SummaryCard
              icon={TrendingUp}
              label="Total Collected"
              value={analytics.totalPaid}
              tone="emerald"
            />
            <SummaryCard
              icon={TrendingDown}
              label="Total Pending"
              value={analytics.totalPending}
              tone="red"
            />
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-sm font-bold text-neutral-900">
              Monthly Collection — {analytics.currentYear}
              {analytics.selectedCourse && ` · ${analytics.selectedCourse}`}
              {analytics.selectedSemester &&
                ` · Sem ${analytics.selectedSemester}`}
            </h2>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.monthly}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f0f0f0"
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: "#a3a3a3" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#a3a3a3" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: "#f5f5f5" }}
                  />
                  <Bar dataKey="amount" fill="#0038a8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-sm font-bold text-neutral-900">
              Yearly Collection
            </h2>

            {analytics.yearly.length === 0 ? (
              <p className="py-6 text-center text-sm text-neutral-400">
                No payment records yet.
              </p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {analytics.yearly.map((entry) => (
                  <YearlyRow key={entry.year} entry={entry} />
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="mb-1 text-sm font-bold text-neutral-900">
              Course-wise Breakdown
            </h2>
            <p className="mb-3 text-xs text-neutral-400">
              Click a course to filter above.
            </p>

            <div className="grid grid-cols-4 gap-2 border-b border-neutral-100 pb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
              <span>Course</span>
              <span>Total</span>
              <span>Collected</span>
              <span>Pending</span>
            </div>

            {analytics.courseWise.length === 0 ? (
              <p className="py-6 text-center text-sm text-neutral-400">
                No fee structures created yet.
              </p>
            ) : (
              <div className="divide-y divide-neutral-100">
                {analytics.courseWise.map((entry) => (
                  <BreakdownRow
                    key={entry.course}
                    label={entry.course}
                    entry={entry}
                    onClick={() => handleCourseRowClick(entry.course)}
                  />
                ))}
              </div>
            )}
          </div>

          {selectedCourse !== "all" && analytics.semesterWise.length > 0 && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
              <h2 className="mb-1 text-sm font-bold text-neutral-900">
                Semester-wise Breakdown — {analytics.selectedCourse}
              </h2>
              <p className="mb-3 text-xs text-neutral-400">
                Click a semester to filter above.
              </p>

              <div className="grid grid-cols-4 gap-2 border-b border-neutral-100 pb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                <span>Semester</span>
                <span>Total</span>
                <span>Collected</span>
                <span>Pending</span>
              </div>

              <div className="divide-y divide-neutral-100">
                {analytics.semesterWise.map((entry) => (
                  <BreakdownRow
                    key={entry.semester}
                    label={`Sem ${entry.semester}`}
                    entry={entry}
                    onClick={() => handleSemesterRowClick(entry.semester)}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default memo(FeeAnalytics);