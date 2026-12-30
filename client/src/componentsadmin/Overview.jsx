// import { memo, useCallback } from "react";
// import { useQuery } from "@tanstack/react-query";
// import {
//   Users,
//   GraduationCap,
//   BookOpen,
//   UserCog,
//   Wallet,
//   Loader2,
//   ArrowRight,
//   UserPlus,
//   Boxes,
// } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// const fetchAdminStats = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_ADMIN_STATS, {
//     signal,
//   });
//   return data;
// };

// /* ---------------------------------------------------------
//    Sub-components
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
//         <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0038a8]">
//           <Icon size={20} />
//         </div>
//         <div>
//           <p className="text-sm font-bold text-neutral-900">{label}</p>
//           <p className="mt-0.5 text-xs text-neutral-500">{description}</p>
//         </div>
//       </div>
//       <ArrowRight
//         size={18}
//         className="shrink-0 text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-[#0038a8]"
//       />
//     </button>
//   );
// });

// const StatCard = memo(function StatCard({ icon: Icon, label, value, tone }) {
//   const toneClasses = {
//     blue: "bg-blue-50 text-blue-600",
//     emerald: "bg-emerald-50 text-emerald-600",
//     amber: "bg-amber-50 text-amber-600",
//     violet: "bg-violet-50 text-violet-600",
//   };

//   return (
//     <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
//       <div className="flex items-center justify-between">
//         <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
//           {label}
//         </p>
//         <div
//           className={`flex h-8 w-8 items-center justify-center rounded-lg ${toneClasses[tone]}`}
//         >
//           <Icon size={16} />
//         </div>
//       </div>
//       <p className="mt-3 text-2xl font-bold text-neutral-900">{value}</p>
//     </div>
//   );
// });

// /* ---------------------------------------------------------
//    Main component
// --------------------------------------------------------- */
// const Overview = ({ onNavigate }) => {
//   const { data, isLoading, isError } = useQuery({
//     queryKey: ["admin-stats"],
//     queryFn: fetchAdminStats,
//     staleTime: 30_000,
//   });

//   const stats = data?.data;

//   const handleNavigateUsers = useCallback(() => {
//     onNavigate?.("users");
//   }, [onNavigate]);

//   const handleNavigateSections = useCallback(() => {
//     onNavigate?.("sections");
//   }, [onNavigate]);

//   return (
//     <div className="space-y-6">
//       {/* Quick links */}
//       <div>
//         <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-400">
//           Quick Actions
//         </h2>
//         <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//           <QuickLinkCard
//             icon={UserPlus}
//             label="Manage Users"
//             description="Create, view, and activate/deactivate users"
//             onClick={handleNavigateUsers}
//           />
//           <QuickLinkCard
//             icon={Boxes}
//             label="Manage Sections"
//             description="Create sections and assign mentors"
//             onClick={handleNavigateSections}
//           />
//         </div>
//       </div>

//       {/* Stats */}
//       <div>
//         <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-400">
//           People &amp; Academics
//         </h2>

//         {isLoading ? (
//           <div className="flex items-center justify-center gap-2 rounded-2xl border border-neutral-200 bg-white py-16 text-sm text-neutral-400 shadow-sm">
//             <Loader2 size={16} className="animate-spin" />
//             Loading stats...
//           </div>
//         ) : isError || !stats ? (
//           <div className="rounded-2xl border border-neutral-200 bg-white py-16 text-center text-sm text-red-500 shadow-sm">
//             Failed to load stats. Please try again.
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
//             <StatCard
//               icon={Users}
//               label="Total Users"
//               value={stats.totalUsers}
//               tone="blue"
//             />
//             <StatCard
//               icon={GraduationCap}
//               label="Students"
//               value={stats.students}
//               tone="blue"
//             />
//             <StatCard
//               icon={BookOpen}
//               label="Teachers"
//               value={stats.teachers}
//               tone="amber"
//             />
//             <StatCard
//               icon={UserCog}
//               label="Mentors"
//               value={stats.mentors}
//               tone="violet"
//             />
//             <StatCard
//               icon={Wallet}
//               label="Accountants"
//               value={stats.accountants}
//               tone="emerald"
//             />
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default memo(Overview);

import { memo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  GraduationCap,
  BookOpen,
  UserCog,
  Wallet,
  Library,
  Loader2,
  ArrowRight,
  UserPlus,
  Boxes,
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const fetchAdminStats = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_ADMIN_STATS, {
    signal,
  });
  return data;
};

/* ---------------------------------------------------------
   Sub-components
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
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0038a8]">
          <Icon size={20} />
        </div>
        <div>
          <p className="text-sm font-bold text-neutral-900">{label}</p>
          <p className="mt-0.5 text-xs text-neutral-500">{description}</p>
        </div>
      </div>
      <ArrowRight
        size={18}
        className="shrink-0 text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-[#0038a8]"
      />
    </button>
  );
});

const StatCard = memo(function StatCard({ icon: Icon, label, value, tone }) {
  const toneClasses = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
    rose: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
          {label}
        </p>
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${toneClasses[tone]}`}
        >
          <Icon size={16} />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-neutral-900">{value}</p>
    </div>
  );
});

/* ---------------------------------------------------------
   Main component
--------------------------------------------------------- */
const Overview = ({ onNavigate }) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: fetchAdminStats,
    staleTime: 30_000,
  });

  const stats = data?.data;

  const handleNavigateUsers = useCallback(() => {
    onNavigate?.("users");
  }, [onNavigate]);

  const handleNavigateSections = useCallback(() => {
    onNavigate?.("sections");
  }, [onNavigate]);

  return (
    <div className="space-y-6">
      {/* Quick links */}
      <div>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-400">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <QuickLinkCard
            icon={UserPlus}
            label="Manage Users"
            description="Create, view, and activate/deactivate users"
            onClick={handleNavigateUsers}
          />
          <QuickLinkCard
            icon={Boxes}
            label="Manage Sections"
            description="Create sections and assign mentors"
            onClick={handleNavigateSections}
          />
        </div>
      </div>

      {/* Stats */}
      <div>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-400">
          People &amp; Academics
        </h2>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-neutral-200 bg-white py-16 text-sm text-neutral-400 shadow-sm">
            <Loader2 size={16} className="animate-spin" />
            Loading stats...
          </div>
        ) : isError || !stats ? (
          <div className="rounded-2xl border border-neutral-200 bg-white py-16 text-center text-sm text-red-500 shadow-sm">
            Failed to load stats. Please try again.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              icon={Users}
              label="Total Users"
              value={stats.totalUsers}
              tone="blue"
            />
            <StatCard
              icon={GraduationCap}
              label="Students"
              value={stats.students}
              tone="blue"
            />
            <StatCard
              icon={BookOpen}
              label="Teachers"
              value={stats.teachers}
              tone="amber"
            />
            <StatCard
              icon={UserCog}
              label="Mentors"
              value={stats.mentors}
              tone="violet"
            />
            <StatCard
              icon={Wallet}
              label="Accountants"
              value={stats.accountants}
              tone="emerald"
            />
            <StatCard
              icon={Library}
              label="Librarians"
              value={stats.librarians}
              tone="rose"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(Overview);