export const JOB_TYPES = {
  INTERNSHIP: "Internship",
  FULL_TIME: "Full-time",
  JOB: "Job",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
} as const;

export const JOB_STATUSES = {
  OPEN: "Open",
  CLOSED: "Closed",
  DRAFT: "Draft",
} as const;

export const COMPANY_IDENTITY_TYPES = {
  OWN_COMPANY: "OWN_COMPANY",
  EXTERNAL_COMPANY: "EXTERNAL_COMPANY",
} as const;

export const INTERNSHIP_COMPENSATION_TYPES = {
  PAID: "PAID",
  UNPAID: "UNPAID",
} as const;

export const DURATION_UNITS = {
  MONTHS: "MONTHS",
  YEARS: "YEARS",
} as const;

export type JobType = typeof JOB_TYPES[keyof typeof JOB_TYPES];
export type JobStatus = typeof JOB_STATUSES[keyof typeof JOB_STATUSES];
export type CompanyIdentityType = typeof COMPANY_IDENTITY_TYPES[keyof typeof COMPANY_IDENTITY_TYPES];
export type InternshipCompensationType = typeof INTERNSHIP_COMPENSATION_TYPES[keyof typeof INTERNSHIP_COMPENSATION_TYPES];
export type DurationUnit = typeof DURATION_UNITS[keyof typeof DURATION_UNITS];

export type Job = {
  id: string;
  title: string;
  company: string;
  companyName?: string;
  companyLogoUrl?: string;
  companyWebsite?: string;
  companyIndustry?: string;
  companyLocation?: string;
  companyLinkedInUrl?: string;
  companySize?: string;
  companyContactEmail?: string;
  companyIdentityType?: CompanyIdentityType;
  applyUrl?: string;
  posterType?: "USER_PROFILE" | "COMPANY_PROFILE";
  postingSource?: "COMPANY_PROFILE" | "MANUAL_POST" | "EXTERNAL_COMPANY";
  isManualPost?: boolean;
  location: string;
  type: JobType;
  stipend: string;
  posted: string;
  applicants: number;
  skills: string[];
  status: JobStatus;
  description?: string;
  deadline?: string; // ISO-8601 date string (e.g., "2026-12-31")
  
  // Internship-specific fields
  internshipCompensationType?: InternshipCompensationType;
  durationValue?: number;
  durationUnit?: DurationUnit;
  
  // Legacy field
  durationMonths?: number;
};

export const jobs: Job[] = [];

export type SessionInstructor = {
  id?: string;
  name: string;
  bio?: string | null;
  imageUrl?: string | null;
};

export type LiveSession = {
  id: string;
  title: string;
  host: string;
  instructorId?: string;
  instructor?: SessionInstructor | null;
  date: string;
  time: string;
  endTime?: string;
  duration: string;
  seats: number;
  enrolled: number;
  price?: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  status: "Live now" | "Scheduled" | "Completed";
  meetLink: string;
  isJoinLinkEnabled?: boolean;
  tags: string[];
  thumbnail?: string;
  summary?: string;
  modules?: SessionModule[] | null;
};

export type SessionSubModule = {
  id?: string;
  title: string;
  description?: string;
  order?: number;
};

export type SessionModule = {
  id?: string;
  heading?: string;
  title: string;
  topics?: string[];
  detail?: string;
  description?: string;
  order?: number;
  subModules?: SessionSubModule[];
};

export const defaultModules: SessionModule[] = [];

export const sessions: LiveSession[] = [];

export type ApplicantStage =
  | "Applied"
  | "Pending"
  | "Reviewing"
  | "Shortlisted"
  | "Selected"
  | "Rejected";

export const APPLICANT_STAGES: ApplicantStage[] = [
  "Applied",
  "Pending",
  "Reviewing",
  "Shortlisted",
  "Selected",
  "Rejected",
];

export type Applicant = {
  id: string;
  name: string;
  initials: string;
  role: string;
  target: string;
  kind: "Job" | "Session";
  applied: string;
  match: number;
  stage: ApplicantStage;
  email: string;
  phone?: string;
  externalUserId?: string | null;
  avatarUrl?: string | null;
  resumeUrl?: string | null;
};

export const applicants: Applicant[] = [];

export const stageTone: Record<Applicant["stage"], string> = {
  Applied: "border border-blue-200 bg-blue-50 text-blue-700",
  Pending: "border border-slate-200 bg-slate-100 text-slate-700",
  Reviewing: "border border-violet-200 bg-violet-50 text-violet-700",
  Shortlisted: "border border-amber-200 bg-amber-50 text-amber-700",
  Selected: "border border-emerald-200 bg-emerald-50 text-emerald-700",
  Rejected: "border border-rose-200 bg-rose-50 text-rose-700",
};

export type CandidateEducation = {
  college: string;
  course: string;
  specialization: string;
  courseStart: string;
  courseEnd: string;
  cgpa: string;
};

export type CandidateSkill = {
  name: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  category?: string;
};

export type CandidateProfile = {
  uid?: string;
  name?: string;
  email?: string;
  tagline: string;
  summary: string;
  phone: string;
  gender: "Male" | "Female" | "Other" | "Unspecified";
  location: string;
  verified: boolean;
  githubUsername?: string;
  avatarUrl?: string;
  auraPoints: number;
  auraLevel?: string;
  education?: CandidateEducation | null;
  skills: CandidateSkill[];
  experience: { role: string; org: string; period: string }[];
};

const profiles: Record<string, CandidateProfile> = {};

export function profileFor(a: Applicant): CandidateProfile {
  return (
    profiles[a.id] ?? {
      tagline: a.role,
      summary: `${a.name} applied to ${a.target}.`,
      phone: "",
      gender: "Unspecified",
      location: "",
      verified: false,
      githubUsername: undefined,
      auraPoints: 0,
      education: {
        college: "Not provided",
        course: "Not provided",
        specialization: "—",
        courseStart: "—",
        courseEnd: "—",
        cgpa: "—",
      },
      skills: [],
      experience: [],
    }
  );
}
