// import { memo, useCallback } from "react";
// import { useQuery } from "@tanstack/react-query";
// import {
//   ClipboardCheck,
//   GraduationCap,
//   Wallet,
//   FileText,
//   ArrowRight,
//   CalendarDays,
//   UserCircle,
//   BookOpen,
//   Bell,
//   Loader2,
//   Megaphone,
//   Info,
//   Trophy,
//   AlertTriangle,
//   Zap,
//   Star,
//   Target,
//   Mail,
//   ShieldCheck,
//   Rocket,
//   Flame,
//   Download,
// } from "lucide-react";

// import axiosInstance from "../hooks/Authservice";
// import { API_PATHS } from "../apipath";

// const fetchActiveNotifications = async ({ signal }) => {
//   const { data } = await axiosInstance.get(API_PATHS.GET_ACTIVE_NOTIFICATIONS, {
//     signal,
//   });
//   return data;
// };

// // --- UNIQUE ICON LOGIC ---
// const getDynamicIcon = (title = "", index) => {
//   const t = title.toLowerCase();
//   // 1. Contextual Matching
//   if (t.includes("fee") || t.includes("pay")) return Wallet;
//   if (t.includes("exam") || t.includes("result") || t.includes("marks"))
//     return ClipboardCheck;
//   if (t.includes("holiday") || t.includes("leave")) return CalendarDays;
//   if (t.includes("event") || t.includes("fest")) return Trophy;
//   if (t.includes("placement") || t.includes("job")) return Rocket;
//   if (t.includes("alert") || t.includes("urgent")) return AlertTriangle;

//   // 2. Diversification Pool (Ensures every other post looks different)
//   const iconPool = [
//     Megaphone,
//     Info,
//     Zap,
//     Star,
//     Target,
//     Mail,
//     Bell,
//     ShieldCheck,
//     Flame,
//     GraduationCap,
//   ];
//   return iconPool[index % iconPool.length];
// };

// // --- UI COMPONENTS ---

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
//       className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/10 active:scale-95"
//     >
//       <div className="flex items-center gap-4">
//         <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
//           <Icon size={22} strokeWidth={2.5} />
//         </div>
//         <div>
//           <p className="text-[15px] font-bold text-slate-900">{label}</p>
//           <p className="text-xs font-medium text-slate-500 line-clamp-1">
//             {description}
//           </p>
//         </div>
//       </div>
//       <div className="rounded-full bg-slate-50 p-1.5 text-slate-300 transition-all group-hover:bg-indigo-50 group-hover:text-indigo-600 group-hover:translate-x-1">
//         <ArrowRight size={16} />
//       </div>
//     </button>
//   );
// });

// const NotificationCard = memo(function NotificationCard({
//   notification,
//   index,
// }) {
//   const Icon = getDynamicIcon(notification.title, index);

//   // Professional color rotation for icon backgrounds
//   const colors = [
//     "text-blue-600 bg-blue-50",
//     "text-purple-600 bg-purple-50",
//     "text-emerald-600 bg-emerald-50",
//     "text-amber-600 bg-amber-50",
//     "text-rose-600 bg-rose-50",
//     "text-indigo-600 bg-indigo-50",
//   ];
//   const colorClass = colors[index % colors.length];

//   const formattedDate = new Date(notification.createdAt).toLocaleDateString(
//     "en-IN",
//     {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     },
//   );

//   return (
//     <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-300 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5">
//       <div className="flex items-start gap-5">
//         {/* Dynamic Icon with Rotated Colors */}
//         <div
//           className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-500 group-hover:rotate-[360deg] ${colorClass}`}
//         >
//           <Icon size={22} />
//         </div>

//         <div className="min-w-0 flex-1">
//           <div className="flex items-center justify-between gap-4">
//             <h3 className="truncate text-[16px] font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
//               {notification.title}
//             </h3>
//             <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-tight text-slate-500">
//               {formattedDate}
//             </span>
//           </div>

//           {notification.description && (
//             <p className="mt-2 text-sm leading-relaxed text-slate-500  transition-all">
//               {notification.description}
//             </p>
//           )}

//           {notification.attachments?.length > 0 && (
//             <div className="mt-4 flex flex-wrap gap-2">
//               {notification.attachments.map((a) => (
//                 <a
//                   key={a.imagekitFileId}
//                   href={a.fileUrl}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] font-bold text-indigo-600 ring-1 ring-slate-200 transition-all hover:bg-indigo-600 hover:text-white hover:ring-indigo-600"
//                 >
//                   <Download size={13} />
//                   <span className="truncate max-w-[150px]">{a.fileName}</span>
//                 </a>
//               ))}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// });

// const Overview = ({ onNavigate }) => {
//   const { data, isLoading } = useQuery({
//     queryKey: ["active-notifications"],
//     queryFn: fetchActiveNotifications,
//     staleTime: 60_000,
//   });

//   const notifications = data?.data ?? [];

//   // Functionality preserved exactly
//   const nav = (path) => onNavigate?.(path);

//   return (
//     <div className="mx-auto max-w-6xl space-y-10 p-2">
//       {/* Quick Links */}
//       <section>
//         <div className="mb-6 flex items-center gap-4">
//           <h2 className="shrink-0 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
//             Student Services
//           </h2>
//           <div className="h-px w-full bg-slate-100" />
//         </div>

//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2">
//           <QuickLinkCard
//             icon={ClipboardCheck}
//             label="Attendance"
//             description="Check your daily presence"
//             onClick={() => nav("attendance")}
//           />
//           <QuickLinkCard
//             icon={FileText}
//             label="E-Learning"
//             description="Study notes and assignments"
//             onClick={() => nav("content")}
//           />
//           <QuickLinkCard
//             icon={GraduationCap}
//             label="Examination"
//             description="Grade sheets and results"
//             onClick={() => nav("marks")}
//           />
//           <QuickLinkCard
//             icon={Wallet}
//             label="Finance"
//             description="Fee status and receipts"
//             onClick={() => nav("fees")}
//           />
//           <QuickLinkCard
//             icon={CalendarDays}
//             label="Schedule"
//             description="Class and exam timetable"
//             onClick={() => nav("timetable")}
//           />
//           <QuickLinkCard
//             icon={UserCircle}
//             label="Account"
//             description="Manage your profile info"
//             onClick={() => nav("profile")}
//           />
//           <QuickLinkCard
//             icon={Rocket}
//             label="Alumni"
//             description="Connect with the community"
//             onClick={() => nav("alumni")}
//           />
//           <QuickLinkCard
//             icon={BookOpen}
//             label="E-Library"
//             description="Digital books and catalog"
//             onClick={() => nav("library")}
//           />
//         </div>
//       </section>

//       {/* Notifications */}
//       <section>
//         <div className="mb-6 flex items-center gap-4">
//           <h2 className="shrink-0 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
//             University Feed
//           </h2>
//           <div className="h-px w-full bg-slate-100" />
//         </div>

//         {isLoading ? (
//           <div className="flex flex-col items-center justify-center gap-4 rounded-[2rem] border-2 border-dashed border-slate-100 bg-white py-20 text-slate-400">
//             <Loader2 size={32} className="animate-spin text-indigo-500" />
//             <p className="text-xs font-bold uppercase tracking-widest">
//               Loading Live Updates...
//             </p>
//           </div>
//         ) : notifications.length === 0 ? (
//           <div className="flex flex-col items-center justify-center rounded-[2rem] border border-slate-100 bg-white py-20 text-slate-400">
//             <ShieldCheck size={40} className="mb-3 opacity-20" />
//             <p className="text-sm font-medium">No new notices for you today.</p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 gap-4 lg:grid-cols-1">
//             {notifications.map((n, idx) => (
//               <NotificationCard key={n._id} notification={n} index={idx} />
//             ))}
//           </div>
//         )}
//       </section>
//     </div>
//   );
// };

// export default memo(Overview);

import { memo, useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ClipboardCheck,
  GraduationCap,
  Wallet,
  FileText,
  ArrowRight,
  CalendarDays,
  UserCircle,
  BookOpen,
  Bell,
  Loader2,
  Megaphone,
  Info,
  Trophy,
  AlertTriangle,
  Zap,
  Star,
  Target,
  Mail,
  ShieldCheck,
  Rocket,
  Flame,
  Download,
  ChevronDown,
  ChevronUp,
  NotebookPen,
  FilePlus,
  TriangleAlert,
} from "lucide-react";

import axiosInstance from "../hooks/Authservice";
import { API_PATHS } from "../apipath";

const fetchActiveNotifications = async ({ signal }) => {
  const { data } = await axiosInstance.get(API_PATHS.GET_ACTIVE_NOTIFICATIONS, {
    signal,
  });
  return data;
};

const getDynamicIcon = (title = "", index) => {
  const t = title.toLowerCase();
  if (t.includes("fee") || t.includes("pay")) return Wallet;
  if (t.includes("exam") || t.includes("result") || t.includes("marks"))
    return ClipboardCheck;
  if (t.includes("holiday") || t.includes("leave")) return CalendarDays;
  if (t.includes("event") || t.includes("fest")) return Trophy;
  if (t.includes("placement") || t.includes("job")) return Rocket;
  if (t.includes("alert") || t.includes("urgent")) return AlertTriangle;
  if (t.includes("assignment")) return NotebookPen;
  if (t.includes("leave")) return TriangleAlert;

  const iconPool = [
    Megaphone,
    Info,
    Zap,
    Star,
    Target,
    Mail,
    Bell,
    ShieldCheck,
    Flame,
    GraduationCap,
  ];
  return iconPool[index % iconPool.length];
};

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
      className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg active:scale-95"
    >
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
          <Icon
            size={20}
            className="sm:w-[22px] sm:h-[22px]"
            strokeWidth={2.5}
          />
        </div>
        <div className="min-w-0">
          <p className="text-sm sm:text-[15px] font-bold text-slate-900 truncate">
            {label}
          </p>
          <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">
            {description}
          </p>
        </div>
      </div>
      <div className="hidden sm:flex rounded-full bg-slate-50 p-1.5 text-slate-300 transition-all group-hover:bg-indigo-50 group-hover:text-indigo-600 group-hover:translate-x-1">
        <ArrowRight size={16} />
      </div>
    </button>
  );
});

const NotificationCard = memo(function NotificationCard({
  notification,
  index,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const Icon = getDynamicIcon(notification.title, index);

  const colors = [
    "text-blue-600 bg-blue-50",
    "text-purple-600 bg-purple-50",
    "text-emerald-600 bg-emerald-50",
    "text-amber-600 bg-amber-50",
    "text-rose-600 bg-rose-50",
    "text-indigo-600 bg-indigo-50",
  ];
  const colorClass = colors[index % colors.length];

  const formattedDate = new Date(notification.createdAt).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  );

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 transition-all duration-300 hover:border-indigo-200 hover:shadow-md">
      <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5">
        {/* Header: Icon + Title + Date for Mobile */}
        <div className="flex items-center sm:items-start justify-between w-full sm:w-auto">
          <div
            className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-500 group-hover:rotate-12 ${colorClass}`}
          >
            <Icon size={20} className="sm:w-[22px] sm:h-[22px]" />
          </div>
          {/* Mobile Date Badge */}
          <span className="sm:hidden shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-tight text-slate-500">
            {formattedDate}
          </span>
        </div>

        <div className="min-w-0 flex-1 w-full">
          {/* Responsive Heading Container */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
            <h3 className="text-base sm:text-[17px] font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">
              {notification.title}
            </h3>
            <span className="hidden sm:inline-block shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-tight text-slate-500">
              {formattedDate}
            </span>
          </div>

          {notification.description && (
            <div className="mt-3">
              <p
                className={`text-sm leading-relaxed text-slate-600 transition-all duration-300 ${!isExpanded ? "line-clamp-[7]" : ""}`}
              >
                {notification.description}
              </p>
              {/* Toggle Button - only visible if content might be long */}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="mt-2 flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                {isExpanded ? (
                  <>
                    <ChevronUp size={14} /> Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown size={14} /> View Full Notification
                  </>
                )}
              </button>
            </div>
          )}

          {notification.attachments?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {notification.attachments.map((a) => (
                <a
                  key={a.imagekitFileId}
                  href={a.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] font-bold text-indigo-600 ring-1 ring-slate-200 transition-all hover:bg-indigo-600 hover:text-white"
                >
                  <Download size={13} />
                  <span className="truncate max-w-[120px] sm:max-w-[200px]">
                    {a.fileName}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

const Overview = ({ onNavigate }) => {
  const { data, isLoading } = useQuery({
    queryKey: ["active-notifications"],
    queryFn: fetchActiveNotifications,
    staleTime: 60_000,
  });

  const notifications = data?.data ?? [];
  const nav = (path) => onNavigate?.(path);

  return (
    <div className="mx-auto max-w-6xl space-y-8 sm:space-y-12 p-2">
      {/* Quick Links */}
      <section>
        <div className="mb-6 flex items-center gap-4">
          <h2 className="shrink-0 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
            Student Services
          </h2>
          <div className="h-px w-full bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-2">
          <QuickLinkCard
            icon={ClipboardCheck}
            label="Attendance"
            description="Check your daily presence"
            onClick={() => nav("attendance")}
          />
          <QuickLinkCard
            icon={FileText}
            label="E-Learning"
            description="Study notes and assignments"
            onClick={() => nav("content")}
          />
          <QuickLinkCard
            icon={GraduationCap}
            label="Examination"
            description="Grade sheets and results"
            onClick={() => nav("marks")}
          />
          <QuickLinkCard
            icon={Wallet}
            label="Finance"
            description="Fee status and receipts"
            onClick={() => nav("fees")}
          />
          <QuickLinkCard
            icon={CalendarDays}
            label="Schedule"
            description="Class and exam timetable"
            onClick={() => nav("timetable")}
          />
          <QuickLinkCard
            icon={UserCircle}
            label="Account"
            description="Manage your profile info"
            onClick={() => nav("profile")}
          />
          <QuickLinkCard
            icon={Rocket}
            label="Alumni"
            description="Connect with the community"
            onClick={() => nav("alumni")}
          />
          <QuickLinkCard
            icon={BookOpen}
            label="E-Library"
            description="Digital books and catalog"
            onClick={() => nav("library")}
          />
          <QuickLinkCard
            icon={NotebookPen}
            label="Assignments"
            description="Submit your assignments"
            onClick={() => nav("assignments")}
          />
          <QuickLinkCard
            icon={TriangleAlert}
            label="Leave Request"
            description="Request leave for absence"
            onClick={() => nav("leave")}
          />
        </div>
      </section>

      {/* Notifications */}
      <section>
        <div className="mb-6 flex items-center gap-4">
          <h2 className="shrink-0 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
            University Feed
          </h2>
          <div className="h-px w-full bg-slate-100" />
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-[2rem] border-2 border-dashed border-slate-100 bg-white py-20 text-slate-400">
            <Loader2 size={32} className="animate-spin text-indigo-500" />
            <p className="text-xs font-bold uppercase tracking-widest">
              Loading Important Notifications...
            </p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[2rem] border border-slate-100 bg-white py-20 text-slate-400">
            <ShieldCheck size={40} className="mb-3 opacity-20" />
            <p className="text-sm font-medium">No new notices for you today.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {notifications.map((n, idx) => (
              <NotificationCard key={n._id} notification={n} index={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default memo(Overview);