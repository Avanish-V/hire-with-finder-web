import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Building2, Camera, ImagePlus, Loader2, Mail, Pencil, Phone, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getProfile,
  updateUserProfile,
  emptyCompanyProfile,
  getCompanyProfileByOwner,
  type UserProfile,
} from "@/services/profileService";
import { uploadToS3 } from "@/services/mediaService";
import { useAuth } from "@/lib/authContext";
import { apiRequest } from "@/lib/apiClient";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your Profile — Collabbit Pro" },
      {
        name: "description",
        content:
          "Update your Collabbit Pro profile, recruiter details, skills and notification preferences.",
      },
      { property: "og:title", content: "Your Profile — Collabbit Pro" },
      {
        property: "og:description",
        content: "Manage your recruiter identity and preferences on Collabbit Pro.",
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile>({
    avatarUrl: "",
    companyProfile: { ...emptyCompanyProfile },
    name: "",
    email: "",
    phone: "",
    role: "",
    company: "",
    location: "",
    bio: "",
    skills: [],
    notifications: {
      applicantAlerts: true,
      sessionEnrollments: true,
      weeklyDigest: false,
    },
    postsCount: 8,
    sessionsCount: 12,
    applicantsCount: 426,
  });

  const [savingUser, setSavingUser] = useState(false);
  const [savingCompany, setSavingCompany] = useState(false);
  const [uploading, setUploading] = useState<"avatar" | "logo" | null>(null);
  const [editingUser, setEditingUser] = useState(false);
  const [editingCompany, setEditingCompany] = useState(false);

  const setCompany = (patch: Partial<UserProfile["companyProfile"]>) =>
    setProfile((prev) => ({ ...prev, companyProfile: { ...prev.companyProfile, ...patch } }));

  const handleImageUpload = async (file: File, kind: "avatar" | "logo") => {
    setUploading(kind);
    const localPreview = URL.createObjectURL(file);
    try {
      const url = await uploadToS3(
        file,
        kind === "avatar" ? "recruiters/avatars" : "companies/logos",
      );
      const finalUrl = url || localPreview;
      if (kind === "avatar") {
        setProfile((prev) => ({ ...prev, avatarUrl: finalUrl }));
        toast.success("Profile photo updated");
      } else {
        setCompany({ logoUrl: finalUrl });
        toast.success("Company logo updated");
      }
    } catch {
      if (kind === "avatar") {
        setProfile((prev) => ({ ...prev, avatarUrl: localPreview }));
      } else {
        setCompany({ logoUrl: localPreview });
      }
      toast("Image preview set locally");
    } finally {
      setUploading(null);
    }
  };

  useEffect(() => {
    let isMounted = true;
    getProfile()
      .then((data) => {
        if (isMounted && data) {
          setProfile(data);
        }
      })
      .catch((error) => {
        console.error("Error loading profile:", error);
      });
    return () => {
      isMounted = false;
    };
  }, [user]);

  const saveUser = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavingUser(true);
    try {
      const updated = await updateUserProfile({
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        role: profile.role,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        skills: profile.skills,
        notifications: profile.notifications,
      });

      if (updated) {
        setProfile((prev) => ({
          ...prev,
          uid: updated.uid || prev.uid,
          name: updated.name,
          email: updated.email,
          phone: updated.phone || "",
          role: updated.role,
          bio: updated.bio || "",
          avatarUrl: updated.avatarUrl || "",
          skills: updated.skills || [],
          notifications: updated.notifications || prev.notifications,
          location: updated.location || prev.location,
          designation: updated.designation || prev.designation,
          company: updated.company || prev.company,
          companyId: updated.companyId || prev.companyId,
        }));
        toast.success("User profile updated successfully");
      } else {
        toast.error("Failed to update profile");
      }
      setEditingUser(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
      setEditingUser(false);
    } finally {
      setSavingUser(false);
    }
  };

  const saveCompany = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavingCompany(true);
    try {
      const res = await apiRequest("/api/company/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: profile.companyProfile.name,
          logoUrl: profile.companyProfile.logoUrl,
          website: profile.companyProfile.website,
          industry: profile.companyProfile.industry,
          size: profile.companyProfile.size,
          address: profile.companyProfile.address,
          city: profile.companyProfile.city,
          country: profile.companyProfile.country,
          about: profile.companyProfile.about,
        }),
      });

      if (res.ok) {
        const companyData = await res.json();
        setProfile((prev) => ({
          ...prev,
          companyProfile: {
            ...prev.companyProfile,
            ...companyData,
          },
        }));
        toast.success("Company profile updated successfully");
      } else {
        const errorText = await res.text();
        console.error("Failed to update company profile:", errorText);
        toast.error("Failed to update company profile");
      }
      setEditingCompany(false);
    } catch (error) {
      console.error("Error updating company profile:", error);
      toast.error("Failed to update company profile");
      setEditingCompany(false);
    } finally {
      setSavingCompany(false);
    }
  };

  const reload = () => getProfile().then(setProfile);

  const loadCompanyProfile = async () => {
    try {
      const companyProfile = await getCompanyProfileByOwner();
      if (companyProfile) {
        setProfile((prev) => ({
          ...prev,
          companyProfile: companyProfile,
        }));
      }
    } catch (error) {
      console.error("Error loading company profile:", error);
    }
  };

  const initials =
    profile.name
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "RC";

  const roleLabel =
    profile.role === "recruiter"
      ? "Talent Lead"
      : profile.role === "mentor"
        ? "Mentor / Instructor"
        : profile.role || "Recruiter";

  return (
    <div className="w-full space-y-6">
      {/* Header Card */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white px-6 py-5 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
          Account
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-[#0F172A] sm:text-3xl">
          Your profile
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Manage your personal recruiter account and your company profile separately.
        </p>
      </div>

      <Tabs
        defaultValue="user"
        className="space-y-6"
        onValueChange={(value) => {
          if (value === "company") {
            loadCompanyProfile();
          }
        }}
      >
        <TabsList className="h-auto w-full justify-start gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1 sm:w-auto">
          <TabsTrigger
            value="user"
            className="gap-2 rounded-md px-4 py-1.5 text-xs font-medium data-[state=active]:bg-[#EFF6FF] data-[state=active]:text-[#2563EB] data-[state=active]:shadow-none"
          >
            <User className="size-4" /> User profile
          </TabsTrigger>
          <TabsTrigger
            value="company"
            className="gap-2 rounded-md px-4 py-1.5 text-xs font-medium data-[state=active]:bg-[#EFF6FF] data-[state=active]:text-[#2563EB] data-[state=active]:shadow-none"
          >
            <Building2 className="size-4" /> Company profile
          </TabsTrigger>
        </TabsList>

        {/* USER PROFILE TAB */}
        <TabsContent value="user" className="mt-0 space-y-6">
          {/* Identity Summary Card */}
          <section className="flex flex-wrap items-center justify-between gap-5 rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-center gap-5">
              <div className="relative">
                <Avatar className="size-20 border-2 border-[#E2E8F0]">
                  {profile.avatarUrl ? (
                    <AvatarImage
                      src={profile.avatarUrl}
                      alt={profile.name}
                      className="object-cover"
                    />
                  ) : null}
                  <AvatarFallback className="bg-[#EFF6FF] font-display text-xl font-semibold text-[#2563EB]">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                {editingUser && (
                  <label
                    aria-label="Change photo"
                    className="absolute -bottom-1 -right-1 grid size-8 cursor-pointer place-items-center rounded-full bg-[#2563EB] text-white shadow-[0_2px_8px_rgba(37,99,235,0.45)] transition-colors hover:bg-[#1D4ED8]"
                  >
                    {uploading === "avatar" ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Camera className="size-4" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file, "avatar");
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                    {profile.name || "Recruiter"}
                  </h2>
                  <span className="rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-medium text-[#2563EB]">
                    {roleLabel}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
                  {profile.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail className="size-3.5 text-[#94A3B8]" />
                      {profile.email}
                    </span>
                  )}
                  {profile.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone className="size-3.5 text-[#94A3B8]" />
                      {profile.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Basic Details Form */}
          <form
            className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]"
            onSubmit={saveUser}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[#0F172A]">
                  Basic details
                </h3>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Your personal contact information and recruiter bio.
                </p>
              </div>
              {!editingUser ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingUser(true)}
                  className="gap-1.5 border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  <Pencil className="size-3.5 text-[#2563EB]" /> Edit profile
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingUser(false);
                      reload();
                    }}
                    className="border-[#E2E8F0] bg-white text-[#475569]"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={savingUser}
                    className="bg-[#2563EB] text-white shadow-[0_4px_14px_0_rgba(37,99,235,0.38)] hover:bg-[#1D4ED8]"
                  >
                    {savingUser && <Loader2 className="mr-1.5 size-3.5 animate-spin" />}
                    {savingUser ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              )}
            </div>

            <fieldset disabled={!editingUser} className="contents">
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="p-name" className="text-xs font-medium text-[#0F172A]">
                    Full name
                  </Label>
                  <Input
                    id="p-name"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    disabled={!editingUser}
                    className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-email" className="text-xs font-medium text-[#0F172A]">
                    Email
                  </Label>
                  <Input
                    id="p-email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    disabled={!editingUser}
                    className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-phone" className="text-xs font-medium text-[#0F172A]">
                    Phone
                  </Label>
                  <Input
                    id="p-phone"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    disabled={!editingUser}
                    className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-role" className="text-xs font-medium text-[#0F172A]">
                    Role
                  </Label>
                  <Select
                    value={profile.role}
                    onValueChange={(val) => setProfile({ ...profile, role: val })}
                    disabled={!editingUser}
                  >
                    <SelectTrigger
                      id="p-role"
                      className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="recruiter">Recruiter</SelectItem>
                      <SelectItem value="mentor">Mentor / Instructor</SelectItem>
                      <SelectItem value="candidate">Candidate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-4 space-y-1.5">
                <Label htmlFor="p-bio" className="text-xs font-medium text-[#0F172A]">
                  Bio
                </Label>
                <Textarea
                  id="p-bio"
                  rows={4}
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  disabled={!editingUser}
                  className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                />
              </div>
            </fieldset>
          </form>
        </TabsContent>

        {/* COMPANY PROFILE TAB */}
        <TabsContent value="company" className="mt-0">
          <form
            className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]"
            onSubmit={saveCompany}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <Building2 className="size-4.5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0F172A]">
                    Company profile
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Shown on every job post and live session you publish.
                  </p>
                </div>
              </div>
              {!editingCompany ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingCompany(true)}
                  className="gap-1.5 border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  <Pencil className="size-3.5 text-[#2563EB]" /> Edit company
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingCompany(false);
                      reload();
                    }}
                    className="border-[#E2E8F0] bg-white text-[#475569]"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={savingCompany}
                    className="bg-[#2563EB] text-white shadow-[0_4px_14px_0_rgba(37,99,235,0.38)] hover:bg-[#1D4ED8]"
                  >
                    {savingCompany && <Loader2 className="mr-1.5 size-3.5 animate-spin" />}
                    {savingCompany ? "Saving..." : "Save company profile"}
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-5">
              <div className="grid size-20 place-items-center overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                {profile.companyProfile.logoUrl ? (
                  <img
                    src={profile.companyProfile.logoUrl}
                    alt={`${profile.companyProfile.name || "Company"} logo`}
                    className="size-full object-contain p-1.5"
                  />
                ) : (
                  <Building2 className="size-7 text-[#94A3B8]" />
                )}
              </div>
              {editingCompany && (
                <div className="space-y-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]">
                    {uploading === "logo" ? (
                      <Loader2 className="size-4 animate-spin text-[#2563EB]" />
                    ) : (
                      <ImagePlus className="size-4 text-[#2563EB]" />
                    )}
                    {profile.companyProfile.logoUrl ? "Replace logo" : "Upload logo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file, "logo");
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <p className="text-[11px] text-[#64748B]">PNG or SVG, square works best.</p>
                </div>
              )}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="c-name" className="text-xs font-medium text-[#0F172A]">
                  Company name
                </Label>
                <Input
                  id="c-name"
                  value={profile.companyProfile.name}
                  onChange={(e) => setCompany({ name: e.target.value })}
                  disabled={!editingCompany}
                  className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-website" className="text-xs font-medium text-[#0F172A]">
                  Website
                </Label>
                <Input
                  id="c-website"
                  value={profile.companyProfile.website}
                  onChange={(e) => setCompany({ website: e.target.value })}
                  placeholder="https://"
                  disabled={!editingCompany}
                  className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-industry" className="text-xs font-medium text-[#0F172A]">
                  Industry
                </Label>
                <Input
                  id="c-industry"
                  value={profile.companyProfile.industry}
                  onChange={(e) => setCompany({ industry: e.target.value })}
                  disabled={!editingCompany}
                  className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-size" className="text-xs font-medium text-[#0F172A]">
                  Company size
                </Label>
                <Select
                  value={profile.companyProfile.size}
                  onValueChange={(val) => setCompany({ size: val })}
                  disabled={!editingCompany}
                >
                  <SelectTrigger
                    id="c-size"
                    className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                  >
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    {["1-10", "11-50", "51-200", "201-500", "500+"].map((s) => (
                      <SelectItem key={s} value={s}>
                        {s} employees
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="c-address" className="text-xs font-medium text-[#0F172A]">
                  Address
                </Label>
                <Input
                  id="c-address"
                  value={profile.companyProfile.address}
                  onChange={(e) => setCompany({ address: e.target.value })}
                  placeholder="Street, area, landmark"
                  disabled={!editingCompany}
                  className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-city" className="text-xs font-medium text-[#0F172A]">
                  City
                </Label>
                <Input
                  id="c-city"
                  value={profile.companyProfile.city}
                  onChange={(e) => setCompany({ city: e.target.value })}
                  disabled={!editingCompany}
                  className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-country" className="text-xs font-medium text-[#0F172A]">
                  Country
                </Label>
                <Input
                  id="c-country"
                  value={profile.companyProfile.country}
                  onChange={(e) => setCompany({ country: e.target.value })}
                  disabled={!editingCompany}
                  className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
                />
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <Label htmlFor="c-about" className="text-xs font-medium text-[#0F172A]">
                About the company
              </Label>
              <Textarea
                id="c-about"
                rows={3}
                value={profile.companyProfile.about}
                onChange={(e) => setCompany({ about: e.target.value })}
                disabled={!editingCompany}
                className="border-[#E2E8F0] bg-white disabled:bg-[#F8FAFC] disabled:text-[#334155]"
              />
            </div>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
