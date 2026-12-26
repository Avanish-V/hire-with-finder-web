import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BriefcaseBusiness, Radio, Users, ArrowRight, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { stageTone, type Applicant, type LiveSession } from "@/lib/finder-data";
import { getDashboardData, type DashboardStats } from "@/services/dashboardService";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/authContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Collabbit Overview — Hiring & Live Sessions Dashboard" },
      {
        name: "description",
        content:
          "Track open roles, live skill sessions and incoming applicants across your Collabbit workspace.",
      },
      { property: "og:title", content: "Collabbit Overview — Hiring Dashboard" },
      {
        property: "og:description",
        content: "Roles, live sessions and applicant pipeline at a glance.",
      },
    ],
  }),
  component: Overview,
});

function Overview() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState<DashboardStats>({
    activePosts: 0,
    liveSessions: 0,
    applicants: 0,
    hireRate: "0%",
  });
  const [liveNow, setLiveNow] = useState<LiveSession | null>(null);
  const [recentApplicants, setRecentApplicants] = useState<Applicant[]>([]);

  useEffect(() => {
    let isMounted = true;
    getDashboardData()
      .then((data) => {
        if (isMounted) {
          setStatsData(data.stats);
          setLiveNow(data.liveNowSession);
          setRecentApplicants(data.recentApplicants);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const stats = [
    { label: "Active posts", value: String(statsData.activePosts), icon: BriefcaseBusiness },
    { label: "Live sessions", value: String(statsData.liveSessions), icon: Radio },
    { label: "Applicants", value: String(statsData.applicants), icon: Users },
  ];

  const displayName = user?.name ? user.name.split(" ")[0] : "Recruiter";

  return (
    <div className="w-full space-y-6">
      {/* Header Card */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white px-6 py-5 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
          Workspace
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-[#0F172A] sm:text-3xl">
          Welcome back, {displayName}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Here&apos;s an overview of your active posts, live skill sessions, and recent applicants.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#64748B]">{s.label}</p>
              <span className="grid size-9 place-items-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                <s.icon className="size-4.5" />
              </span>
            </div>
            {loading ? (
              <Skeleton className="mt-3 h-8 w-16" />
            ) : (
              <p className="mt-3 font-display text-3xl font-semibold text-[#0F172A]">
                {s.value}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Live Now Banner */}
      {liveNow && (
        <div className="flex flex-wrap items-center gap-5 rounded-xl border border-[#BFDBFE] bg-white p-6 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
            <Video className="size-5" />
          </span>
          <div className="min-w-[16rem] flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-700 border border-rose-200">
                <span className="size-1.5 animate-pulse rounded-full bg-rose-600" /> Live now
              </span>
              {liveNow.isJoinLinkEnabled === false && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-700">
                  Link Disabled for Candidates
                </span>
              )}
              <span className="text-xs text-[#64748B]">{liveNow.enrolled} joined</span>
            </div>
            <h2 className="mt-1.5 font-display text-lg font-semibold text-[#0F172A]">
              {liveNow.title}
            </h2>
            <p className="text-sm text-[#64748B]">
              Hosted by {liveNow.host} · {liveNow.meetLink}
            </p>
          </div>
          <Link to="/sessions">
            <Button className="bg-[#2563EB] text-white shadow-[0_4px_14px_0_rgba(37,99,235,0.38)] hover:bg-[#1D4ED8]">
              Open Sessions
            </Button>
          </Link>
        </div>
      )}

      {/* Recent Applicants */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]">
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-[#F1F5F9] pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0F172A]">
              Recent applicants
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Latest candidates who applied to your roles or enrolled in live sessions.
            </p>
          </div>
          <Link
            to="/applicants"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-[#2563EB] hover:text-white"
          >
            View all <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 py-1">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        ) : recentApplicants.length === 0 ? (
          <div className="py-12 text-center">
            <div className="mx-auto grid size-11 place-items-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
              <Users className="size-5" />
            </div>
            <p className="mt-3 text-sm font-medium text-[#0F172A]">No applicants yet</p>
            <p className="mt-1 text-xs text-[#64748B]">
              Incoming applications will appear here as candidates apply.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#F1F5F9]">
            {(recentApplicants || []).map((a) => (
              <li key={a.id} className="flex items-center gap-3.5 py-3.5">
                <Avatar className="size-9 border border-[#E2E8F0]">
                  <AvatarFallback className="bg-[#EFF6FF] text-xs font-semibold text-[#2563EB]">
                    {a.initials || "AP"}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#0F172A]">{a.name}</p>
                  <p className="truncate text-xs text-[#64748B]">{a.target}</p>
                </div>
                <Badge
                  variant="secondary"
                  className={stageTone[a.stage] || "bg-[#F1F5F9] text-[#475569]"}
                >
                  {a.stage || "New"}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
