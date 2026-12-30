// import { useCallback, useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   LayoutGrid,
//   IndianRupee,
//   LogOut,
//   Menu,
//   X,
//   GraduationCap,
//   BarChart3,
// } from "lucide-react";

// import Overview from "../componentaccountant/Overview";
// import Fees from "../componentaccountant/Fees";
// import FeeAnalytics from "../componentaccountant/Feeanalytics";

// const TAB_COMPONENTS = {
//   overview: Overview,
//   fees: Fees,
//   analytics: FeeAnalytics,
// };

// const AccountantDashboard = () => {
//   const navigate = useNavigate();
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [activeTab, setActiveTab] = useState("overview");

//   const toggleMobileMenu = useCallback(() => {
//     setMobileMenuOpen((prev) => !prev);
//   }, []);

//   const closeMobileMenu = useCallback(() => {
//     setMobileMenuOpen(false);
//   }, []);

//   const handleTabClick = useCallback((id) => {
//     setActiveTab(id);
//     setMobileMenuOpen(false);
//   }, []);

//   const handleLogout = useCallback(() => {
//     sessionStorage.clear();
//     navigate("/");
//   }, [navigate]);

//   useEffect(() => {
//     if (!mobileMenuOpen) {
//       document.body.style.overflow = "";
//       return;
//     }

//     const handleEscape = (event) => {
//       if (event.key === "Escape") setMobileMenuOpen(false);
//     };

//     document.body.style.overflow = "hidden";
//     document.addEventListener("keydown", handleEscape);

//     return () => {
//       document.body.style.overflow = "";
//       document.removeEventListener("keydown", handleEscape);
//     };
//   }, [mobileMenuOpen]);

//   const navItems = useMemo(
//     () => [
//       { id: "overview", label: "Overview", icon: LayoutGrid },
//       { id: "fees", label: "Fees", icon: IndianRupee },
//       { id: "analytics", label: "Fee Analytics", icon: BarChart3 },
//     ],
//     [],
//   );

//   const renderNavButton = useCallback(
//     (item) => {
//       const Icon = item.icon;
//       const isActive = activeTab === item.id;

//       return (
//         <button
//           key={item.id}
//           type="button"
//           onClick={() => handleTabClick(item.id)}
//           aria-pressed={isActive}
//           className={`group flex items-center gap-3 mx-[5px] w-[calc(100%-10px)] px-4 py-3 text-sm font-semibold transition-all border-l-4 rounded-xl ${
//             isActive
//               ? "bg-blue-50/70 text-blue-700 border-[#0038a8]"
//               : "text-neutral-500 border-transparent hover:bg-neutral-50 hover:text-neutral-900"
//           }`}
//         >
//           <Icon
//             size={18}
//             className={`transition-colors ${
//               isActive
//                 ? "text-[#0038a8]"
//                 : "text-neutral-400 group-hover:text-neutral-600"
//             }`}
//           />
//           <span>{item.label}</span>
//         </button>
//       );
//     },
//     [activeTab, handleTabClick],
//   );

//   const ActiveTabComponent = TAB_COMPONENTS[activeTab];

//   return (
//     <div className="relative min-h-screen w-full bg-neutral-50">
//       <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-neutral-200/80 bg-white md:flex">
//         <div className="flex items-center gap-3 border-b border-neutral-100 px-6 py-5">
//           <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0038a8] text-white shadow-sm shadow-[#0038a8]/20">
//             <GraduationCap size={22} className="stroke-[1.8]" />
//           </div>
//           <div>
//             <h2 className="leading-none tracking-tight text-neutral-900 text-base font-bold">
//               SHIMT
//             </h2>
//             <span className="mt-1.5 block text-[9.5px] font-bold uppercase tracking-widest text-neutral-400">
//               Accountant
//             </span>
//           </div>
//         </div>

//         <nav className="flex-1 space-y-1 py-6" aria-label="Sidebar navigation">
//           {navItems.map((item) => renderNavButton(item))}
//         </nav>

//         <div className="space-y-1 border-t border-neutral-100 p-4">
//           <button
//             type="button"
//             onClick={handleLogout}
//             className="flex w-full items-center gap-3 rounded-lg px-2 py-3.5 text-sm font-semibold text-neutral-500 transition-colors hover:bg-red-50/30 hover:text-red-600"
//           >
//             <LogOut size={18} className="rotate-180" />
//             <span>Sign out</span>
//           </button>
//         </div>
//       </aside>

//       <div
//         className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 md:hidden ${
//           mobileMenuOpen
//             ? "pointer-events-auto opacity-100"
//             : "pointer-events-none opacity-0"
//         }`}
//         aria-hidden={!mobileMenuOpen}
//         onClick={closeMobileMenu}
//       />

//       <aside
//         className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-neutral-200 bg-white transition-transform duration-200 ease-out md:hidden ${
//           mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
//         }`}
//         role="dialog"
//         aria-modal="true"
//         aria-label="Mobile navigation menu"
//       >
//         <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
//           <div className="flex items-center gap-3">
//             <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0038a8] text-white">
//               <GraduationCap size={18} />
//             </div>
//             <div>
//               <h2 className="text-sm font-bold leading-none tracking-tight text-neutral-900">
//                 SHIMT
//               </h2>
//               <span className="mt-1 block text-[8px] font-bold uppercase tracking-widest text-neutral-400">
//                 Accountant
//               </span>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={closeMobileMenu}
//             aria-label="Close navigation menu"
//             className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         <nav className="flex-1 space-y-1 py-4" aria-label="Mobile navigation">
//           {navItems.map((item) => renderNavButton(item))}
//         </nav>

//         <div className="border-t border-neutral-100 p-4">
//           <button
//             type="button"
//             onClick={handleLogout}
//             className="flex w-full items-center gap-3 px-2 py-3 text-sm font-semibold text-neutral-500 transition-colors hover:text-red-600"
//           >
//             <LogOut size={16} className="rotate-180" />
//             <span>Sign out</span>
//           </button>
//         </div>
//       </aside>

//       <div className="flex flex-1 flex-col md:pl-64">
//         <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-neutral-200 bg-white px-4 md:hidden">
//           <div className="flex items-center gap-2">
//             <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0038a8] text-white">
//               <GraduationCap size={16} />
//             </div>
//             <span className="text-sm font-bold text-neutral-900">SHIMT</span>
//           </div>

//           <button
//             type="button"
//             onClick={toggleMobileMenu}
//             aria-label="Open navigation menu"
//             aria-expanded={mobileMenuOpen}
//             className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-50"
//           >
//             <Menu size={18} />
//           </button>
//         </header>

//         <main className="mx-auto w-full max-w-7xl flex-1 p-6 sm:p-10">
//           <ActiveTabComponent onNavigate={handleTabClick} />
//         </main>
//       </div>
//     </div>
//   );
// };

// export default AccountantDashboard;

import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutListIcon } from "@/components/ui/layout-list-icon";
import { IndianRupeeIcon } from "@/components/ui/indian-rupee";
import { ChartColumnIncreasingIcon } from "@/components/ui/chart-column-increasing";
import { LogOut, Menu, X, GraduationCap } from "lucide-react";

import Overview from "../componentaccountant/Overview";
import Fees from "../componentaccountant/Fees";
import FeeAnalytics from "../componentaccountant/Feeanalytics";

const TAB_COMPONENTS = {
  overview: Overview,
  fees: Fees,
  analytics: FeeAnalytics,
};

const AccountantDashboard = () => {
  const navIconRefs = useRef({});
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const handleTabClick = useCallback((id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  }, []);

  const handleLogout = useCallback(() => {
    sessionStorage.clear();
    navigate("/");
  }, [navigate]);

  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = "";
      return;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleEscape);
    };
  }, [mobileMenuOpen]);

  const navItems = useMemo(
    () => [
      { id: "overview", label: "Overview", icon: LayoutListIcon },
      { id: "fees", label: "Fees", icon: IndianRupeeIcon },
      {
        id: "analytics",
        label: "Fee Analytics",
        icon: ChartColumnIncreasingIcon,
      },
    ],
    [],
  );

  // variant ("desktop" | "mobile") taaki dono sidebars ke icon-refs
  // aapas me overwrite na hon
  const renderNavButton = useCallback(
    (item, variant = "desktop") => {
      const Icon = item.icon;
      const isActive = activeTab === item.id;
      const refKey = `${variant}-${item.id}`;

      if (!navIconRefs.current[refKey]) {
        navIconRefs.current[refKey] = { current: null };
      }
      const iconRef = navIconRefs.current[refKey];

      return (
        <button
          key={item.id}
          type="button"
          onClick={() => handleTabClick(item.id)}
          onMouseEnter={() => iconRef.current?.startAnimation?.()}
          onMouseLeave={() => iconRef.current?.stopAnimation?.()}
          aria-pressed={isActive}
          className={`group flex items-center gap-3 mx-[5px] w-[calc(100%-10px)] px-4 py-3 text-sm font-semibold transition-all border-l-4 rounded-xl ${
            isActive
              ? "bg-blue-50/70 text-blue-700 border-[#0038a8]"
              : "text-neutral-500 border-transparent hover:bg-neutral-50 hover:text-neutral-900"
          }`}
        >
          <Icon
            ref={iconRef}
            size={18}
            className={`transition-colors ${
              isActive
                ? "text-[#0038a8]"
                : "text-neutral-400 group-hover:text-neutral-600"
            }`}
          />
          <span>{item.label}</span>
        </button>
      );
    },
    [activeTab, handleTabClick],
  );

  const ActiveTabComponent = TAB_COMPONENTS[activeTab];

  return (
    <div className="relative min-h-screen w-full bg-neutral-50">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-neutral-200/80 bg-white md:flex">
        <div className="flex items-center gap-3 border-b border-neutral-100 px-6 py-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0038a8] text-white shadow-sm shadow-[#0038a8]/20">
            <GraduationCap size={22} className="stroke-[1.8]" />
          </div>
          <div>
            <h2 className="leading-none tracking-tight text-neutral-900 text-base font-bold">
              SHIMT
            </h2>
            <span className="mt-1.5 block text-[9.5px] font-bold uppercase tracking-widest text-neutral-400">
              Accountant
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 py-6" aria-label="Sidebar navigation">
          {navItems.map((item) => renderNavButton(item, "desktop"))}
        </nav>

        <div className="space-y-1 border-t border-neutral-100 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-3.5 text-sm font-semibold text-neutral-500 transition-colors hover:bg-red-50/30 hover:text-red-600"
          >
            <LogOut size={18} className="rotate-180" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 md:hidden ${
          mobileMenuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!mobileMenuOpen}
        onClick={closeMobileMenu}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-neutral-200 bg-white transition-transform duration-200 ease-out md:hidden ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
      >
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0038a8] text-white">
              <GraduationCap size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold leading-none tracking-tight text-neutral-900">
                SHIMT
              </h2>
              <span className="mt-1 block text-[8px] font-bold uppercase tracking-widest text-neutral-400">
                Accountant
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
            className="rounded-md p-1 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 py-4" aria-label="Mobile navigation">
          {navItems.map((item) => renderNavButton(item, "mobile"))}
        </nav>

        <div className="border-t border-neutral-100 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-2 py-3 text-sm font-semibold text-neutral-500 transition-colors hover:text-red-600"
          >
            <LogOut size={16} className="rotate-180" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col md:pl-64">
        <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-neutral-200 bg-white px-4 md:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0038a8] text-white">
              <GraduationCap size={16} />
            </div>
            <span className="text-sm font-bold text-neutral-900">SHIMT</span>
          </div>

          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-50"
          >
            <Menu size={18} />
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-6 sm:p-10">
          <ActiveTabComponent onNavigate={handleTabClick} />
        </main>
      </div>
    </div>
  );
};

export default AccountantDashboard;