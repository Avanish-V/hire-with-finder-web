import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type Job } from "@/lib/finder-data";
import { getAuthToken } from "@/lib/apiClient";
import { uploadToS3 } from "@/services/mediaService";

interface PostJobScreenProps {
  job?: Job;
  onClose: () => void;
  onSubmit: (data: Partial<Job>) => void | Promise<void>;
  onDelete?: () => void;
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)] sm:p-6">
      <div className="mb-4">
        <h2 className="font-display text-base font-semibold text-[#0F172A]">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-[#64748B]">{description}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function PostJobScreen({ job, onClose, onSubmit, onDelete }: PostJobScreenProps) {
  const navigate = useNavigate();
  const editing = Boolean(job);

  // Core opportunity state
  const [selectedType, setSelectedType] = useState<"Job" | "Internship">(
    job?.type === "Job" || job?.type === "Full-time" ? "Job" : "Internship",
  );
  const [companyIdentityType, setCompanyIdentityType] = useState<
    "OWN_COMPANY" | "EXTERNAL_COMPANY"
  >(job?.companyIdentityType === "EXTERNAL_COMPANY" ? "EXTERNAL_COMPANY" : "OWN_COMPANY");

  // Role fields
  const [title, setTitle] = useState(job?.title || "");
  const [location, setLocation] = useState(job?.location || "");
  const [deadline, setDeadline] = useState(job?.deadline || "");
  const [skillsInput, setSkillsInput] = useState(job?.skills.join(", ") || "");
  const [description, setDescription] = useState(job?.description || "");

  // Compensation & duration
  const [compensationType, setCompensationType] = useState<"PAID" | "UNPAID">(
    job?.internshipCompensationType === "UNPAID" ? "UNPAID" : "PAID",
  );
  const [payInput, setPayInput] = useState(job?.stipend || "");
  const [durationValue, setDurationValue] = useState(job?.durationValue?.toString() || "");
  const [durationUnit, setDurationUnit] = useState<"MONTHS" | "YEARS">(
    (job?.durationUnit as "MONTHS" | "YEARS") || "MONTHS",
  );

  // Own company profile check
  const [hasCompanyProfile, setHasCompanyProfile] = useState<boolean | null>(null);
  const [companyProfileData, setCompanyProfileData] = useState<{
    name: string;
    logoUrl?: string;
  } | null>(null);
  const [checkingCompany, setCheckingCompany] = useState(false);

  // External company fields
  const [externalCompanyLogo, setExternalCompanyLogo] = useState<string | null>(
    job?.companyLogoUrl || null,
  );
  const [extName, setExtName] = useState(job?.companyName || "");
  const [extLocation, setExtLocation] = useState(job?.companyLocation || "");
  const [extIndustry, setExtIndustry] = useState(job?.companyIndustry || "");
  const [extApplyUrl, setExtApplyUrl] = useState(job?.applyUrl || "");
  const [extWebsite, setExtWebsite] = useState(job?.companyWebsite || "");
  const [extLinkedIn, setExtLinkedIn] = useState(job?.companyLinkedInUrl || "");
  const [extSize, setExtSize] = useState(job?.companySize || "");
  const [extEmail, setExtEmail] = useState(job?.companyContactEmail || "");
  const [showOptionalExt, setShowOptionalExt] = useState(
    Boolean(
      job?.companyWebsite ||
        job?.companyLinkedInUrl ||
        job?.companySize ||
        job?.companyContactEmail,
    ),
  );

  const [submitting, setSubmitting] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    const checkCompanyProfile = async () => {
      setCheckingCompany(true);
      try {
        const token = getAuthToken();
        const apiBase = (
          import.meta.env.VITE_API_URL ||
          "https://bmo6sd3nhbgp4akoqmgoamd3ja0cmyyn.lambda-url.ap-south-1.on.aws"
        ).replace(/\/+$/, "");
        const response = await fetch(
          `${apiBase}/api/company/profile`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          },
        );

        if (response.ok) {
          const data = await response.json();
          setHasCompanyProfile(true);
          setCompanyProfileData({
            name: data.name || "My Company",
            logoUrl: data.logoUrl || "",
          });
        } else {
          setHasCompanyProfile(false);
        }
      } catch (error) {
        console.error("Error checking company profile:", error);
        setHasCompanyProfile(false);
      } finally {
        setCheckingCompany(false);
      }
    };

    checkCompanyProfile();
  }, []);

  const parsedSkills = skillsInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const handleLogoUpload = async (file: File) => {
    setUploadingLogo(true);
    try {
      const url = await uploadToS3(file, "companies/external-logos");
      setExternalCompanyLogo(url || URL.createObjectURL(file));
      toast.success("Logo uploaded successfully");
    } catch (error) {
      console.error("Logo upload failed, using local preview:", error);
      const localPreview = URL.createObjectURL(file);
      setExternalCompanyLogo(localPreview);
      toast.warning("Backend upload unavailable — using local preview", {
        description: "Start the backend on port 8081 or switch VITE_API_URL in .env.local to upload to S3.",
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      companyIdentityType === "OWN_COMPANY" &&
      (hasCompanyProfile === false || hasCompanyProfile === null)
    ) {
      toast.error("Company profile is required", {
        description: "You must create a company profile before you can post under 'My Company'.",
      });
      return;
    }

    if (companyIdentityType === "EXTERNAL_COMPANY") {
      if (!extName.trim() || !externalCompanyLogo || !extLocation.trim() || !extIndustry.trim()) {
        toast.error("Missing required external company fields", {
          description: "Company name, logo, location, and industry are required.",
        });
        return;
      }

      if (!extApplyUrl.trim()) {
        toast.error("Apply URL is required", {
          description: "You must provide an application URL for external company opportunities.",
        });
        return;
      }
    }

    if (selectedType === "Internship") {
      if (compensationType === "PAID" && !payInput.trim()) {
        toast.error("Stipend required", {
          description: "Please enter a stipend amount for paid internships.",
        });
        return;
      }

      if (!durationValue || parseInt(durationValue, 10) <= 0) {
        toast.error("Duration required", {
          description: "Please enter a valid duration for the internship.",
        });
        return;
      }
    }

    const skills = parsedSkills.length > 0 ? parsedSkills : ["React"];

    const payload: Record<string, unknown> = {
      title:
        title.trim() ||
        (selectedType === "Internship" ? "Frontend Engineering Intern" : "Software Engineer"),
      type: selectedType,
      location: location.trim() || "Remote · India",
      skills,
      status: "Open" as const,
      description,
      companyIdentityType,
      deadline: deadline || undefined,
    };

    if (selectedType === "Internship") {
      payload.internshipCompensationType = compensationType;
      payload.durationValue = parseInt(durationValue, 10);
      payload.durationUnit = durationUnit;

      if (compensationType === "PAID") {
        payload.stipend = payInput.trim() || "₹25,000 / mo";
      }
    } else {
      payload.salary = payInput.trim() || "₹10 - ₹15 LPA";
    }

    if (companyIdentityType === "OWN_COMPANY") {
      payload.posterType = "COMPANY_PROFILE";
      payload.company = companyProfileData?.name;
    } else {
      payload.externalCompanyName = extName.trim();
      payload.externalCompanyLogoUrl = externalCompanyLogo;
      payload.externalCompanyLocation = extLocation.trim();
      payload.externalCompanyIndustry = extIndustry.trim();
      payload.externalCompanyWebsite = extWebsite.trim() || undefined;
      payload.externalCompanyLinkedInUrl = extLinkedIn.trim() || undefined;
      payload.externalCompanySize = extSize || undefined;
      payload.externalCompanyContactEmail = extEmail.trim() || undefined;
      payload.applyUrl = extApplyUrl.trim();
    }

    try {
      setSubmitting(true);
      await onSubmit(payload as Partial<Job>);
      onClose();
    } catch (err) {
      console.error("Failed to submit opening:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full animate-in fade-in duration-150">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white px-5 py-4 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              type="button"
              aria-label="Back to jobs"
              onClick={onClose}
              className="size-9 shrink-0 border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:bg-white hover:text-[#0F172A]"
            >
              <ArrowLeft className="size-4" />
            </Button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-xl font-semibold text-[#0F172A]">
                {editing ? `Edit · ${job!.title}` : "Post a new role"}
              </h1>
              <p className="truncate text-xs text-[#64748B]">
                {editing
                  ? "Updates go live on the Collabbit Pro board immediately."
                  : "Fill in the details below to publish on the Collabbit Pro board."}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {editing && onDelete && (
              <Button
                variant="ghost"
                type="button"
                size="sm"
                onClick={onDelete}
                className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
                <span className="hidden sm:inline">Delete</span>
              </Button>
            )}
            <Button
              variant="outline"
              type="button"
              size="sm"
              onClick={onClose}
              className="border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={submitting}
              className="bg-[#2563EB] px-4 font-medium text-white shadow-[0_4px_14px_0_rgba(37,99,235,0.38)] transition-all hover:bg-[#1D4ED8] hover:shadow-[0_6px_20px_rgba(37,99,235,0.48)]"
            >
              {submitting && <Loader2 className="mr-1.5 size-3.5 animate-spin" />}
              {submitting ? "Saving..." : editing ? "Save changes" : "Publish role"}
            </Button>
          </div>
        </div>

        {/* Form Sections */}
        <div className="space-y-6">
              {/* 1. Posting Identity */}
              <SectionCard
                title="Posting identity"
                description="Select which company profile this opportunity belongs to."
              >
                <div className="grid grid-cols-2 gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (hasCompanyProfile === false) {
                        toast.error("Company profile required", {
                          description:
                            "You must create a company profile first to post under 'My Company'.",
                        });
                        return;
                      }
                      setCompanyIdentityType("OWN_COMPANY");
                    }}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all",
                      companyIdentityType === "OWN_COMPANY"
                        ? "border border-[#BFDBFE] bg-white text-[#2563EB] shadow-[0_2px_8px_rgba(37,99,235,0.12)]"
                        : "text-[#64748B] hover:text-[#0F172A]",
                    )}
                  >
                    <Building2 className="size-4" />
                    <span>My Company</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompanyIdentityType("EXTERNAL_COMPANY")}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all",
                      companyIdentityType === "EXTERNAL_COMPANY"
                        ? "border border-[#BFDBFE] bg-white text-[#2563EB] shadow-[0_2px_8px_rgba(37,99,235,0.12)]"
                        : "text-[#64748B] hover:text-[#0F172A]",
                    )}
                  >
                    <Globe className="size-4" />
                    <span>Another Company</span>
                  </button>
                </div>

                {companyIdentityType === "OWN_COMPANY" && (
                  <>
                    {checkingCompany ? (
                      <div className="flex items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 text-xs text-[#64748B]">
                        <Loader2 className="size-4 animate-spin text-[#2563EB]" />
                        <span>Verifying your company profile...</span>
                      </div>
                    ) : hasCompanyProfile ? (
                      <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
                        <div className="flex min-w-0 items-center gap-3">
                          {companyProfileData?.logoUrl ? (
                            <img
                              src={companyProfileData.logoUrl}
                              alt={companyProfileData.name}
                              className="size-9 shrink-0 rounded-lg border border-[#E5E7EB] bg-white object-contain p-1"
                            />
                          ) : (
                            <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                              <Building2 className="size-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#111827]">
                              {companyProfileData?.name}
                            </p>
                            <p className="text-xs text-[#64748B]">Registered company profile</p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="shrink-0 gap-1 border-emerald-200 bg-emerald-50 text-xs font-medium text-emerald-700"
                        >
                          <CheckCircle2 className="size-3" /> Verified
                        </Badge>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50/80 p-3.5">
                        <div className="flex items-start gap-2.5">
                          <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                          <div>
                            <p className="text-sm font-medium text-amber-900">
                              Company profile required
                            </p>
                            <p className="text-xs text-amber-700">
                              Set up your company profile before posting under My Company.
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            onClose();
                            navigate({ to: "/profile" });
                          }}
                        >
                          Create Profile
                        </Button>
                      </div>
                    )}
                  </>
                )}

                {companyIdentityType === "EXTERNAL_COMPANY" && (
                  <div className="space-y-4 border-t border-[#E5E7EB] pt-4">
                    {/* Logo + Name */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F8FAFC]">
                        {externalCompanyLogo ? (
                          <img
                            src={externalCompanyLogo}
                            alt="Company logo"
                            className="size-full object-contain p-1"
                          />
                        ) : (
                          <ImageIcon className="size-6 text-[#94A3B8]" />
                        )}
                      </div>
                      <div className="flex-1 space-y-1.5">
                        <Label className="text-xs font-medium text-[#111827]">
                          Company logo <span className="text-destructive">*</span>
                        </Label>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] transition-colors hover:bg-[#F8FAFC]">
                            {uploadingLogo ? (
                              <>
                                <Loader2 className="size-3.5 animate-spin text-[#2563EB]" />
                                <span>Uploading...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="size-3.5 text-[#64748B]" />
                                <span>{externalCompanyLogo ? "Change logo" : "Upload logo"}</span>
                              </>
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleLogoUpload(file);
                                e.target.value = "";
                              }}
                              disabled={uploadingLogo}
                            />
                          </label>
                          <span className="text-[11px] text-[#64748B]">
                            PNG, JPG or WebP (square)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="ext-company-name" className="text-xs font-medium">
                          Company name <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="ext-company-name"
                          placeholder="e.g., Acme Corporation"
                          value={extName}
                          onChange={(e) => setExtName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="ext-company-industry" className="text-xs font-medium">
                          Industry <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="ext-company-industry"
                          placeholder="e.g., SaaS, Fintech"
                          value={extIndustry}
                          onChange={(e) => setExtIndustry(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="ext-company-location" className="text-xs font-medium">
                          Headquarters / Location <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="ext-company-location"
                          placeholder="e.g., Bengaluru, India"
                          value={extLocation}
                          onChange={(e) => setExtLocation(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="ext-apply-url" className="text-xs font-medium">
                          Application URL <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="ext-apply-url"
                          type="url"
                          placeholder="https://company.com/careers/apply"
                          value={extApplyUrl}
                          onChange={(e) => setExtApplyUrl(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    {/* Collapsible optional details */}
                    <div>
                      <button
                        type="button"
                        onClick={() => setShowOptionalExt((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline"
                      >
                        {showOptionalExt ? (
                          <>
                            <ChevronUp className="size-3.5" />
                            Hide optional company details
                          </>
                        ) : (
                          <>
                            <ChevronDown className="size-3.5" />
                            Add optional company details (website, LinkedIn, size, email)
                          </>
                        )}
                      </button>

                      {showOptionalExt && (
                        <div className="mt-3 grid gap-4 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-4 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label htmlFor="ext-company-website" className="text-xs font-medium">
                              Company website
                            </Label>
                            <Input
                              id="ext-company-website"
                              type="url"
                              placeholder="https://company.com"
                              value={extWebsite}
                              onChange={(e) => setExtWebsite(e.target.value)}
                              className="bg-white"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="ext-company-linkedin" className="text-xs font-medium">
                              LinkedIn URL
                            </Label>
                            <Input
                              id="ext-company-linkedin"
                              type="url"
                              placeholder="https://linkedin.com/company/..."
                              value={extLinkedIn}
                              onChange={(e) => setExtLinkedIn(e.target.value)}
                              className="bg-white"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="ext-company-size" className="text-xs font-medium">
                              Company size
                            </Label>
                            <Select value={extSize} onValueChange={setExtSize}>
                              <SelectTrigger id="ext-company-size" className="bg-white">
                                <SelectValue placeholder="Select size" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1-10">1-10 employees</SelectItem>
                                <SelectItem value="11-50">11-50 employees</SelectItem>
                                <SelectItem value="51-200">51-200 employees</SelectItem>
                                <SelectItem value="201-500">201-500 employees</SelectItem>
                                <SelectItem value="500+">500+ employees</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="ext-company-email" className="text-xs font-medium">
                              Contact email
                            </Label>
                            <Input
                              id="ext-company-email"
                              type="email"
                              placeholder="hiring@company.com"
                              value={extEmail}
                              onChange={(e) => setExtEmail(e.target.value)}
                              className="bg-white"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </SectionCard>

              {/* 2. Role Details */}
              <SectionCard
                title="Role details"
                description="Define the opportunity type, title, location, and application window."
              >
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-[#0F172A]">Opportunity type</Label>
                  <div className="grid grid-cols-2 gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                    <button
                      type="button"
                      onClick={() => setSelectedType("Job")}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all",
                        selectedType === "Job"
                          ? "border border-[#BFDBFE] bg-white text-[#2563EB] shadow-[0_2px_8px_rgba(37,99,235,0.12)]"
                          : "text-[#64748B] hover:text-[#0F172A]",
                      )}
                    >
                      <BriefcaseBusiness className="size-4" />
                      <span>Full-time Job</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedType("Internship")}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all",
                        selectedType === "Internship"
                          ? "border border-[#BFDBFE] bg-white text-[#2563EB] shadow-[0_2px_8px_rgba(37,99,235,0.12)]"
                          : "text-[#64748B] hover:text-[#0F172A]",
                      )}
                    >
                      <GraduationCap className="size-4" />
                      <span>Internship</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="job-title" className="text-xs font-medium">
                    Role title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="job-title"
                    placeholder={
                      selectedType === "Job"
                        ? "e.g., Senior Frontend Engineer"
                        : "e.g., Product Design Intern"
                    }
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="job-location" className="text-xs font-medium">
                      Work location
                    </Label>
                    <Input
                      id="job-location"
                      placeholder="e.g., Remote · India, or Bengaluru"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="job-deadline" className="text-xs font-medium">
                      Application deadline <span className="text-[#64748B]">(optional)</span>
                    </Label>
                    <Input
                      id="job-deadline"
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                    />
                  </div>
                </div>
              </SectionCard>

              {/* 3. Compensation & Duration */}
              <SectionCard
                title={selectedType === "Internship" ? "Compensation & duration" : "Compensation"}
                description={
                  selectedType === "Internship"
                    ? "Specify stipend details and internship length."
                    : "Provide transparent salary or compensation range."
                }
              >
                {selectedType === "Internship" ? (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-[#0F172A]">Compensation type</Label>
                      <div className="grid grid-cols-2 gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 sm:max-w-xs">
                        <button
                          type="button"
                          onClick={() => setCompensationType("PAID")}
                          className={cn(
                            "rounded-md px-3 py-1.5 text-sm font-medium transition-all",
                            compensationType === "PAID"
                              ? "border border-[#BFDBFE] bg-white text-[#2563EB] shadow-[0_2px_8px_rgba(37,99,235,0.12)]"
                              : "text-[#64748B] hover:text-[#0F172A]",
                          )}
                        >
                          Paid
                        </button>
                        <button
                          type="button"
                          onClick={() => setCompensationType("UNPAID")}
                          className={cn(
                            "rounded-md px-3 py-1.5 text-sm font-medium transition-all",
                            compensationType === "UNPAID"
                              ? "border border-[#BFDBFE] bg-white text-[#2563EB] shadow-[0_2px_8px_rgba(37,99,235,0.12)]"
                              : "text-[#64748B] hover:text-[#0F172A]",
                          )}
                        >
                          Unpaid
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {compensationType === "PAID" && (
                        <div className="space-y-1.5">
                          <Label htmlFor="job-pay" className="text-xs font-medium">
                            Monthly stipend <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="job-pay"
                            placeholder="e.g., ₹25,000 / mo"
                            value={payInput}
                            onChange={(e) => setPayInput(e.target.value)}
                            required
                          />
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <Label htmlFor="duration-value" className="text-xs font-medium">
                          Duration <span className="text-destructive">*</span>
                        </Label>
                        <div className="flex gap-2">
                          <Input
                            id="duration-value"
                            type="number"
                            placeholder="e.g., 6"
                            value={durationValue}
                            onChange={(e) => setDurationValue(e.target.value)}
                            min="1"
                            required
                            className="flex-1"
                          />
                          <Select
                            value={durationUnit}
                            onValueChange={(val) => setDurationUnit(val as "MONTHS" | "YEARS")}
                          >
                            <SelectTrigger id="duration-unit" className="w-[120px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="MONTHS">Months</SelectItem>
                              <SelectItem value="YEARS">Years</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5 sm:max-w-md">
                    <Label htmlFor="job-pay" className="text-xs font-medium">
                      Annual salary / CTC <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="job-pay"
                      placeholder="e.g., ₹10 - ₹15 LPA"
                      value={payInput}
                      onChange={(e) => setPayInput(e.target.value)}
                      required
                    />
                    <p className="text-[11px] text-[#64748B]">
                      Include currency and period (e.g., ₹12 - ₹18 LPA).
                    </p>
                  </div>
                )}
              </SectionCard>

              {/* 4. Skills & Description */}
              <SectionCard
                title="Skills & role description"
                description="Help candidates understand key requirements and day-to-day responsibilities."
              >
                <div className="space-y-2">
                  <Label htmlFor="job-skills" className="text-xs font-medium">
                    Required skills <span className="text-[#64748B]">(comma-separated)</span>
                  </Label>
                  <Input
                    id="job-skills"
                    placeholder="e.g., React, TypeScript, Tailwind CSS"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                  />
                  {parsedSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {parsedSkills.map((skill, idx) => (
                        <span
                          key={`${skill}-${idx}`}
                          className="rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-medium text-[#2563EB]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="job-desc" className="text-xs font-medium">
                    Role description
                  </Label>
                  <Textarea
                    id="job-desc"
                    rows={7}
                    placeholder="Outline responsibilities, qualifications, and what makes this role exciting..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </SectionCard>

              {/* Danger Zone */}
              {editing && onDelete && (
                <section className="rounded-xl border border-destructive/30 bg-destructive/5 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-destructive">Delete this role</p>
                      <p className="text-xs text-[#64748B]">
                        Permanently remove this opening. Candidates will no longer be able to apply.
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      type="button"
                      size="sm"
                      onClick={onDelete}
                      className="gap-1.5"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete opening</span>
                    </Button>
                  </div>
                </section>
              )}
        </div>
      </form>
    </div>
  );
}
