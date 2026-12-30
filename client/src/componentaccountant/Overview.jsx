import { memo, useCallback } from "react";
import { IndianRupee, BarChart3, ArrowRight } from "lucide-react";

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

const Overview = ({ onNavigate }) => {
  const navigateFees = useCallback(() => {
    onNavigate?.("fees");
  }, [onNavigate]);

  const navigateAnalytics = useCallback(() => {
    onNavigate?.("analytics");
  }, [onNavigate]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-400">
          Quick Access
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <QuickLinkCard
            icon={IndianRupee}
            label="Fee Management"
            description="Collect, update and manage student fee records"
            onClick={navigateFees}
          />

          <QuickLinkCard
            icon={BarChart3}
            label="Fee Analytics"
            description="View fee collection reports and statistics"
            onClick={navigateAnalytics}
          />
        </div>
      </div>
    </div>
  );
};

export default memo(Overview);
