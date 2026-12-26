import { createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import {
  MapPin,
  Users,
  Plus,
  MoreHorizontal,
  IndianRupee,
  X,
  Trash2,
  Edit,
  AlertCircle,
  Calendar,
  Clock,
  Building2,
  Search,
  BriefcaseBusiness,
  GraduationCap,
  ArrowLeft,
  Download,
  Mail,
  BadgeCheck,
  ExternalLink,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { PostJobScreen } from "@/components/PostJobScreen";
import { CandidateProfileScreen } from "@/components/CandidateProfile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  type Applicant,
  type Job,
  APPLICANT_STAGES,
  JOB_TYPES,
  JOB_STATUSES,
  stageTone,
} from "@/lib/finder-data";
import { getJobs, createJob, updateJob, deleteJob } from "@/services/jobsService";
import { getJobApplicants, updateApplicantStage } from "@/services/applicantsService";
import { downloadCsvFile } from "@/services/sessionsService";
import { useAuth } from "@/lib/authContext";
import { getAuthToken } from "@/lib/apiClient";

export const Route = createFileRoute("/jobs")({
  head: () => ({
    meta: [
      { title: "Jobs & Internships — Collabbit Pro" },
      {
        name: "description",
        content:
          "Post internships and jobs, track applicant volume and manage every opening from one board.",
      },
      { property: "og:title", content: "Jobs & Internships — Collabbit Pro" },
      {
        property: "og:description",
        content: "Openings and candidate pipeline in one board.",
      },
    ],
  }),
  component: JobsPage,
});

const statusTone: Record<Job["status"], string> = {
  Open: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Closed: "border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B]",
  Draft: "border-amber-200 bg-amber-50 text-amber-700",
};

function JobCard({
  job,
  onViewApplicants,
  onEdit,
  onDelete,
}: {
  job: Job;
  onViewApplicants: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const isInternship = job.type === JOB_TYPES.INTERNSHIP;
  const visibleSkills = job.skills.slice(0, 4);
  const extraSkills = job.skills.length - visibleSkills.length;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onViewApplicants}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onViewApplicants();
        }
      }}
      className="group flex cursor-pointer flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)] transition-all duration-150 hover:border-[#BFDBFE] hover:shadow-[0_8px_24px_-12px_rgba(37,99,235,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
    >
      <div>
        {/* Top Row: Logo, Title/Company, Menu */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            {job.companyLogoUrl ? (
              <img
                src={job.companyLogoUrl}
                alt={job.company}
                className="size-10 shrink-0 rounded-lg border border-[#E2E8F0] bg-white object-contain p-1"
                onError={(e) => {
                  (e.currentTarget as HTMLElement).style.display = "none";
                }}
              />
            ) : (
              <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                <Building2 className="size-5" />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="truncate font-display text-base font-semibold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                {job.title}
              </h3>
              <p className="truncate text-xs font-medium text-[#64748B]">{job.company}</p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Role actions"
                onClick={(e) => e.stopPropagation()}
                className="size-8 shrink-0 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              >
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem onSelect={onEdit} className="gap-2">
                <Edit className="size-3.5" /> Edit role
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={onDelete}
                className="gap-2 text-destructive focus:bg-destructive/10 focus:text-destructive"
              >
                <Trash2 className="size-3.5" /> Delete role
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Status & Type Pills */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={`text-[11px] font-medium ${statusTone[job.status]}`}>
            {job.status}
          </Badge>
          <span className="inline-flex items-center gap-1 rounded-md bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#475569] border border-[#E2E8F0]">
            {isInternship ? (
              <GraduationCap className="size-3 text-[#2563EB]" />
            ) : (
              <BriefcaseBusiness className="size-3 text-[#2563EB]" />
            )}
            {isInternship ? "Internship" : "Full-time"}
          </span>
          {job.posted && (
            <span className="ml-auto text-[11px] text-[#94A3B8]">{job.posted}</span>
          )}
        </div>

        {/* Metadata */}
        <div className="mt-4 space-y-1.5 text-xs text-[#64748B]">
          <div className="flex items-center gap-2">
            <MapPin className="size-3.5 shrink-0 text-[#94A3B8]" />
            <span className="truncate">{job.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <IndianRupee className="size-3.5 shrink-0 text-[#94A3B8]" />
            <span className="truncate font-medium text-[#334155]">{job.stipend}</span>
          </div>
          {job.durationMonths && (
            <div className="flex items-center gap-2">
              <Clock className="size-3.5 shrink-0 text-[#94A3B8]" />
              <span>
                {job.durationMonths} month{job.durationMonths !== 1 ? "s" : ""}
              </span>
            </div>
          )}
          {job.deadline && (
            <div className="flex items-center gap-2">
              <Calendar className="size-3.5 shrink-0 text-[#94A3B8]" />
              <span>
                Deadline:{" "}
                {new Date(job.deadline).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          )}
        </div>

        {/* Skills */}
        {visibleSkills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleSkills.map((s) => (
              <span
                key={s}
                className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#475569]"
              >
                {s}
              </span>
            ))}
            {extraSkills > 0 && (
              <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] text-[#64748B]">
                +{extraSkills}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#F1F5F9] pt-4">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#475569]">
          <Users className="size-3.5 text-[#2563EB]" />
          <span>
            {job.applicants} applicant{job.applicants === 1 ? "" : "s"}
          </span>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            onViewApplicants();
          }}
          className="h-8 bg-[#EFF6FF] px-3 text-xs font-semibold text-[#2563EB] hover:bg-[#2563EB] hover:text-white"
        >
          View applicants
        </Button>
      </div>
    </article>
  );
}

const stageAccent: Record<Applicant["stage"], string> = {
  Applied: "border-t-blue-500",
  Pending: "border-t-slate-400",
  Reviewing: "border-t-violet-500",
  Shortlisted: "border-t-amber-500",
  Selected: "border-t-emerald-500",
  Rejected: "border-t-rose-500",
};

function JobApplicantsScreen({ job, onClose }: { job: Job; onClose: () => void }) {
  const [people, setPeople] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [stageFilter, setStageFilter] = useState<"all" | Applicant["stage"]>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    getJobApplicants(job.id, job.title)
      .then((data) => {
        if (isMounted) {
          setPeople(data);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [job.id, job.title]);

  const filteredPeople = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return people.filter((p) => {
      const matchesStage = stageFilter === "all" || p.stage === stageFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q);
      return matchesStage && matchesQuery;
    });
  }, [people, stageFilter, searchQuery]);

  const handleStageChange = async (applicant: Applicant, nextStage: Applicant["stage"]) => {
    if (applicant.stage === nextStage) return;
    const previousStage = applicant.stage;

    setUpdatingId(applicant.id);
    setPeople((prev) =>
      prev.map((item) => (item.id === applicant.id ? { ...item, stage: nextStage } : item)),
    );

    const ok = await updateApplicantStage(applicant.id, nextStage);
    setUpdatingId(null);

    if (ok) {
      toast.success(`${applicant.name} moved to ${nextStage}`);
    } else {
      setPeople((prev) =>
        prev.map((item) => (item.id === applicant.id ? { ...item, stage: previousStage } : item)),
      );
      toast.error("Failed to update applicant status. Please try again.");
    }
  };

  const handleExport = () => {
    if (filteredPeople.length === 0) {
      toast.info("No applicants to export.");
      return;
    }
    const headers = ["Name", "Email", "Role", "Status", "Applied", "Job Title"];
    const csvRows = filteredPeople.map((a) =>
      [
        `"${(a.name || "").replace(/"/g, '""')}"`,
        `"${(a.email || "").replace(/"/g, '""')}"`,
        `"${(a.role || "").replace(/"/g, '""')}"`,
        `"${a.stage}"`,
        `"${a.applied || ""}"`,
        `"${(job.title || "").replace(/"/g, '""')}"`,
      ].join(","),
    );
    const content = "\uFEFF" + [headers.join(","), ...csvRows].join("\r\n");
    const safeTitle = job.title.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    downloadCsvFile(content, `${safeTitle}_applicants.csv`);
    toast.success(`Exported ${filteredPeople.length} applicants (CSV)`);
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-200">
      {/* Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white px-6 py-5 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]">
        <div className="flex min-w-0 items-center gap-3.5">
          <Button
            variant="outline"
            size="icon"
            aria-label="Back to jobs"
            onClick={onClose}
            className="size-9 shrink-0 border-[#E2E8F0] bg-white hover:bg-[#F1F5F9]"
          >
            <ArrowLeft className="size-4 text-[#0F172A]" />
          </Button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
                Applicants
              </p>
              <Badge variant="outline" className={`text-[11px] font-medium ${statusTone[job.status]}`}>
                {job.status}
              </Badge>
            </div>
            <h1 className="mt-0.5 truncate font-display text-xl font-semibold text-[#0F172A] sm:text-2xl">
              {job.title}
            </h1>
            <p className="mt-0.5 truncate text-xs text-[#64748B]">
              {job.company} · {job.location} · {people.length} total applicant
              {people.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="gap-1.5 border-[#E2E8F0] bg-white text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
          >
            <Download className="size-3.5" />
            Export CSV
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="gap-1.5 text-xs font-medium text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="size-3.5" />
            Close
          </Button>
        </div>
      </div>

      {/* Pipeline Stage Filter Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          <button
            type="button"
            onClick={() => setStageFilter("all")}
            className={`rounded-xl border border-t-2 border-t-[#2563EB] bg-white p-3.5 text-left transition-all ${
              stageFilter === "all"
                ? "border-[#2563EB] ring-2 ring-[#2563EB]/15 shadow-sm"
                : "border-[#E2E8F0] hover:border-[#CBD5E1]"
            }`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              All
            </p>
            {loading ? (
              <Skeleton className="mt-2 h-7 w-10" />
            ) : (
              <p className="mt-1.5 font-display text-2xl font-semibold text-[#0F172A]">
                {people.length}
              </p>
            )}
          </button>

          {APPLICANT_STAGES.map((stage) => {
            const count = people.filter((p) => p.stage === stage).length;
            const active = stageFilter === stage;
            return (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(active ? "all" : stage)}
                className={`rounded-xl border border-t-2 ${stageAccent[stage]} bg-white p-3.5 text-left transition-all ${
                  active
                    ? "border-[#2563EB] ring-2 ring-[#2563EB]/15 shadow-sm"
                    : "border-[#E2E8F0] hover:border-[#CBD5E1]"
                }`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  {stage}
                </p>
                {loading ? (
                  <Skeleton className="mt-2 h-7 w-10" />
                ) : (
                  <p className="mt-1.5 font-display text-2xl font-semibold text-[#0F172A]">
                    {count}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {/* Applicants Workspace */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-semibold text-[#0F172A]">
                {stageFilter === "all" ? "All Applicants" : `${stageFilter} Applicants`}
              </h2>
              <Badge variant="secondary" className="bg-[#F1F5F9] text-xs font-medium text-[#475569]">
                {filteredPeople.length}
              </Badge>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or email..."
                className="border-[#E2E8F0] bg-[#F8FAFC] pl-9 text-sm focus:bg-white"
              />
            </div>
          </div>

          <div className="p-5">
            {loading ? (
              <div className="space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Skeleton className="size-11 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="h-3 w-56" />
                      </div>
                    </div>
                    <Skeleton className="h-9 w-36 rounded-md" />
                  </div>
                ))}
              </div>
            ) : filteredPeople.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-12 text-center">
                <div className="grid size-12 place-items-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
                  <Users className="size-5" />
                </div>
                <p className="mt-3 font-display text-sm font-semibold text-[#0F172A]">
                  {people.length === 0
                    ? "No applicants yet"
                    : "No applicants match this filter"}
                </p>
                <p className="mt-1 max-w-sm text-xs text-[#64748B]">
                  {people.length === 0
                    ? "When candidates apply to this post from Finder, they will appear here for review."
                    : "Try clearing the search query or switching to a different status tab."}
                </p>
                {stageFilter !== "all" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setStageFilter("all");
                      setSearchQuery("");
                    }}
                    className="mt-4"
                  >
                    Show all applicants
                  </Button>
                )}
              </div>
            ) : (
              <ul className="space-y-3">
                {filteredPeople.map((applicant) => (
                  <li
                    key={applicant.id}
                    onClick={() => setSelectedApplicant(applicant)}
                    className="flex cursor-pointer flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4 transition-all hover:border-[#BFDBFE] hover:shadow-[0_4px_12px_-6px_rgba(37,99,235,0.2)] sm:flex-row sm:items-center sm:justify-between"
                  >
                    {/* Candidate Identity */}
                    <div className="flex min-w-0 items-start gap-3.5">
                      <Avatar className="size-11 shrink-0 border border-[#E2E8F0]">
                        {applicant.avatarUrl && (
                          <AvatarImage src={applicant.avatarUrl} alt={applicant.name} />
                        )}
                        <AvatarFallback className="bg-[#EFF6FF] text-xs font-semibold text-[#2563EB]">
                          {applicant.initials}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate font-display text-sm font-semibold text-[#0F172A] hover:text-[#2563EB]">
                            {applicant.name}
                          </span>
                          {applicant.externalUserId && (
                            <span title="Verified Finder user">
                              <BadgeCheck className="size-4 shrink-0 text-[#2563EB]" />
                            </span>
                          )}
                          <Badge
                            variant="secondary"
                            className={`text-[11px] font-medium ${stageTone[applicant.stage]}`}
                          >
                            {applicant.stage}
                          </Badge>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
                          <span className="truncate">{applicant.email}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3 text-[#94A3B8]" />
                            Applied {applicant.applied}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status Selector & Actions */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex flex-wrap items-center gap-2 sm:shrink-0"
                    >
                      <Select
                        value={applicant.stage}
                        disabled={updatingId === applicant.id}
                        onValueChange={(val) =>
                          handleStageChange(applicant, val as Applicant["stage"])
                        }
                      >
                        <SelectTrigger
                          aria-label={`Status for ${applicant.name}`}
                          className="h-9 w-36 border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#0F172A]"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {APPLICANT_STAGES.map((s) => (
                            <SelectItem key={s} value={s} className="text-xs">
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {applicant.resumeUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="h-9 border-[#E2E8F0] text-xs"
                        >
                          <a
                            href={applicant.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <FileText className="mr-1.5 size-3.5" />
                            Resume
                          </a>
                        </Button>
                      )}

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedApplicant(applicant)}
                        className="h-9 border-[#E2E8F0] text-xs font-medium"
                      >
                        <ExternalLink className="mr-1.5 size-3.5" />
                        Profile
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Email ${applicant.name}`}
                        onClick={() => {
                          window.open(`mailto:${applicant.email}`, "_blank");
                          toast.success(`Email drafted to ${applicant.email}`);
                        }}
                        className="size-9 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                      >
                        <Mail className="size-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

      {selectedApplicant && (
        <CandidateProfileScreen
          applicant={selectedApplicant}
          onClose={() => setSelectedApplicant(null)}
        />
      )}
    </div>
  );
}

function JobsPage() {
  const navigate = useNavigate();
  const hash = useRouterState({ select: (s) => s.location.hash });
  const { isAuthenticated, user } = useAuth();
  const [jobsList, setJobsList] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [composing, setComposing] = useState(hash === "post");
  const [activeTab, setActiveTab] = useState(hash === "internships" ? "internship" : "all");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [applicantsJobId, setApplicantsJobId] = useState<string | null>(null);

  useEffect(() => {
    if (hash === "post") {
      setComposing(true);
    } else if (hash === "internships") {
      setActiveTab("internship");
      setComposing(false);
    }
  }, [hash]);

  useEffect(() => {
    const token = getAuthToken();
    console.log("Auth status - isAuthenticated:", isAuthenticated, "user:", user, "token:", token ? "present" : "missing");
  }, [isAuthenticated, user]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    getJobs()
      .then((data) => {
        if (isMounted) {
          setJobsList(data);
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const editingJob = jobsList.find((j) => j.id === editingJobId) ?? null;
  const activeJob = jobsList.find((j) => j.id === applicantsJobId) ?? null;

  const handleCreate = async (data: Partial<Job>) => {
    if (!isAuthenticated) {
      toast.error("You must be signed in to create jobs");
      navigate({ to: "/auth" });
      return;
    }
    
    try {
      const created = await createJob(data);
      setJobsList((prev) => [created, ...prev]);
      toast.success("Job posted successfully!");
    } catch (error: any) {
      console.error("Failed to create job:", error);
      const errorMessage = error?.message || "Failed to create job. Please check console for details.";
      
      if (errorMessage.includes("401") || errorMessage.includes("403")) {
        toast.error("Authentication required. Please sign in again.");
        navigate({ to: "/auth" });
      } else {
        toast.error(errorMessage);
      }
    }
  };

  const handleUpdate = async (data: Partial<Job>) => {
    if (!editingJobId) return;
    try {
      const updated = await updateJob(editingJobId, data);
      if (updated) {
        setJobsList((prev) => prev.map((j) => (j.id === editingJobId ? updated : j)));
        toast.success("Job updated successfully!");
      }
    } catch (error: any) {
      console.error("Failed to update job:", error);
      toast.error(error?.message || "Failed to update job. Please check console for details.");
    }
  };

  const handleDelete = async (jobId: string, jobTitle: string) => {
    const ok = window.confirm(`Are you sure you want to delete "${jobTitle}"?`);
    if (!ok) return;

    try {
      const success = await deleteJob(jobId);
      if (success) {
        setJobsList((prev) => prev.filter((j) => j.id !== jobId));
        if (editingJobId === jobId) setEditingJobId(null);
        if (applicantsJobId === jobId) setApplicantsJobId(null);
        toast.success(`"${jobTitle}" has been deleted.`);
      } else {
        toast.error("Failed to delete opening.");
      }
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete opening.");
    }
  };

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return jobsList;
    return jobsList.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q) ||
        j.skills.some((s) => s.toLowerCase().includes(q)),
    );
  }, [jobsList, searchQuery]);

  const groups = {
    all: filteredJobs,
    full_time: filteredJobs.filter((j) => j.type === JOB_TYPES.FULL_TIME),
    internship: filteredJobs.filter((j) => j.type === JOB_TYPES.INTERNSHIP),
    open: filteredJobs.filter((j) => j.status === JOB_STATUSES.OPEN),
    draft: filteredJobs.filter((j) => j.status === JOB_STATUSES.DRAFT),
  };

  if (composing) {
    return (
      <PostJobScreen
        onClose={() => {
          setComposing(false);
          if (hash === "post") {
            void navigate({ to: "/jobs" });
          }
        }}
        onSubmit={handleCreate}
      />
    );
  }

  if (editingJob) {
    return (
      <PostJobScreen
        job={editingJob}
        onClose={() => setEditingJobId(null)}
        onSubmit={handleUpdate}
        onDelete={() => handleDelete(editingJob.id, editingJob.title)}
      />
    );
  }

  if (activeJob) {
    return (
      <JobApplicantsScreen
        job={activeJob}
        onClose={() => setApplicantsJobId(null)}
      />
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white px-6 py-5 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
            Recruitment
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#0F172A] sm:text-3xl">
            Jobs &amp; internships
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Manage open roles, track applicant volume, and publish new opportunities.
          </p>
        </div>
        <Button
          onClick={() => setComposing(true)}
          className="gap-2 bg-[#2563EB] px-4 font-medium text-white shadow-[0_4px_14px_0_rgba(37,99,235,0.38)] transition-all hover:bg-[#1D4ED8] hover:shadow-[0_6px_20px_rgba(37,99,235,0.48)]"
        >
          <Plus className="size-4" /> Post a role
        </Button>
      </div>

      {!isAuthenticated && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600" />
            <div className="flex-1">
              <p className="font-medium text-amber-900">Authentication Required</p>
              <p className="mt-1 text-sm text-amber-700">
                You need to sign in to create, edit, or delete jobs. You can view public job listings without signing in.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 bg-white"
                onClick={() => navigate({ to: "/auth" })}
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-2/5" />
              </div>
              <div className="mt-5 flex justify-between border-t border-[#F1F5F9] pt-4">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-28 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TabsList className="h-auto flex-wrap gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1">
              <TabsTrigger
                value="all"
                className="rounded-md px-3 py-1.5 text-xs font-medium data-[state=active]:bg-[#EFF6FF] data-[state=active]:text-[#2563EB] data-[state=active]:shadow-none"
              >
                All ({groups.all.length})
              </TabsTrigger>
              <TabsTrigger
                value="full_time"
                className="rounded-md px-3 py-1.5 text-xs font-medium data-[state=active]:bg-[#EFF6FF] data-[state=active]:text-[#2563EB] data-[state=active]:shadow-none"
              >
                Full-time ({groups.full_time.length})
              </TabsTrigger>
              <TabsTrigger
                value="internship"
                className="rounded-md px-3 py-1.5 text-xs font-medium data-[state=active]:bg-[#EFF6FF] data-[state=active]:text-[#2563EB] data-[state=active]:shadow-none"
              >
                Internships ({groups.internship.length})
              </TabsTrigger>
              <TabsTrigger
                value="open"
                className="rounded-md px-3 py-1.5 text-xs font-medium data-[state=active]:bg-[#EFF6FF] data-[state=active]:text-[#2563EB] data-[state=active]:shadow-none"
              >
                Open ({groups.open.length})
              </TabsTrigger>
              <TabsTrigger
                value="draft"
                className="rounded-md px-3 py-1.5 text-xs font-medium data-[state=active]:bg-[#EFF6FF] data-[state=active]:text-[#2563EB] data-[state=active]:shadow-none"
              >
                Drafts ({groups.draft.length})
              </TabsTrigger>
            </TabsList>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94A3B8]" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search roles, companies, skills..."
                className="border-[#E2E8F0] bg-white pl-9 text-sm"
                aria-label="Search jobs"
              />
            </div>
          </div>

          {(Object.keys(groups) as (keyof typeof groups)[]).map((key) => (
            <TabsContent key={key} value={key} className="mt-0">
              {groups[key].length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-12 text-center">
                  <div className="mx-auto grid size-12 place-items-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                    <BriefcaseBusiness className="size-6" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-[#0F172A]">
                    No openings found
                  </h3>
                  <p className="mt-1 text-sm text-[#64748B]">
                    {searchQuery
                      ? "Try adjusting your search or switching tabs."
                      : "Publish a role to start receiving applications on Collabbit Pro."}
                  </p>
                  <Button
                    onClick={() => setComposing(true)}
                    className="mt-5 gap-2 bg-[#2563EB] text-white shadow-[0_4px_14px_0_rgba(37,99,235,0.38)] hover:bg-[#1D4ED8]"
                  >
                    <Plus className="size-4" /> Post a role
                  </Button>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {groups[key].map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      onViewApplicants={() => setApplicantsJobId(job.id)}
                      onEdit={() => setEditingJobId(job.id)}
                      onDelete={() => handleDelete(job.id, job.title)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
