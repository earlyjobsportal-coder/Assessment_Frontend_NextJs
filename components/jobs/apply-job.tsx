"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Select, { type StylesConfig } from "react-select";
import AsyncSelect from "react-select/async";
import { indiaCountryCode, loadCountryOptions, type CountryCodeOption } from "@/components/contact/phone-field";

const maxSkills = 20;
const qualifications = [
  ["10th", "10th"],
  ["12th", "12th"],
  ["diploma", "Diploma"],
  ["bachelor", "Bachelor's Degree"],
  ["master", "Master's Degree"],
  ["phd", "PhD"],
] as const;
const workModes = [
  ["remote", "Remote"],
  ["hybrid", "Hybrid"],
  ["on-site", "On-site"],
] as const;

const genderOptions = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const qualificationOptions = qualifications.map(([value, label]) => ({ value, label }));

const fieldSelectStyles: StylesConfig<{ value: string; label: string }, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: 40,
    height: 40,
    marginTop: 8,
    borderRadius: 6,
    borderColor: state.isFocused ? "#d4d4d4" : "#e5e5e5",
    boxShadow: "none",
    fontSize: 14,
    cursor: "pointer",
    "&:hover": { borderColor: "#d4d4d4" },
  }),
  valueContainer: (base) => ({ ...base, padding: "0 12px" }),
  placeholder: (base) => ({ ...base, color: "#a3a3a3" }),
  singleValue: (base) => ({ ...base, color: "#0a0a0a" }),
  indicatorSeparator: () => ({ display: "none" }),
  dropdownIndicator: (base) => ({ ...base, color: "#737373", paddingRight: 10 }),
  menuPortal: (base) => ({ ...base, zIndex: 90 }),
  menu: (base) => ({ ...base, borderRadius: 6, overflow: "hidden" }),
  option: (base, state) => ({
    ...base,
    fontSize: 14,
    cursor: "pointer",
    backgroundColor: state.isSelected ? "#ea6a4e" : state.isFocused ? "#f5f5f5" : "#fff",
    color: state.isSelected ? "#fff" : "#171717",
  }),
};

const field =
  "mt-2 h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-sm text-neutral-950 outline-none placeholder:text-neutral-400 focus:border-neutral-300";

const phoneCodeStyles: StylesConfig<CountryCodeOption, false> = {
  control: (base) => ({
    ...base,
    minHeight: 40,
    height: 40,
    border: "none",
    borderRadius: 6,
    backgroundColor: "transparent",
    boxShadow: "none",
    cursor: "pointer",
    fontSize: 14,
  }),
  valueContainer: (base) => ({ ...base, padding: "0 0 0 10px" }),
  singleValue: (base) => ({ ...base, margin: 0, color: "#0a0a0a" }),
  input: (base) => ({ ...base, margin: 0, padding: 0, color: "#0a0a0a" }),
  indicatorsContainer: (base) => ({ ...base, height: 40 }),
  dropdownIndicator: (base) => ({ ...base, color: "#737373", padding: "0 4px" }),
  indicatorSeparator: () => ({ display: "none" }),
  menuPortal: (base) => ({ ...base, zIndex: 90 }),
  menu: (base) => ({
    ...base,
    width: 280,
    borderRadius: 6,
    overflow: "hidden",
    border: "1px solid rgba(0,0,0,0.08)",
    boxShadow: "0 12px 32px rgba(23,23,23,0.08)",
  }),
  option: (base, state) => ({
    ...base,
    fontSize: 14,
    cursor: "pointer",
    backgroundColor: state.isSelected ? "#ea6a4e" : state.isFocused ? "#f5f5f5" : "#fff",
    color: state.isSelected ? "#fff" : "#171717",
  }),
  noOptionsMessage: (base) => ({ ...base, fontSize: 13 }),
};

function phoneMaxDigits(dialCode: string) {
  return dialCode === "+91" ? 10 : 15;
}

function phoneError(dialCode: string, national: string) {
  if (dialCode === "+91") {
    return /^[6-9]\d{9}$/.test(national) ? "" : "Enter a valid 10-digit phone number";
  }
  const max = phoneMaxDigits(dialCode);
  return new RegExp(`^\\d{4,${max}}$`).test(national) ? "" : "Enter a valid phone number";
}

function submittedPhone(dialCode: string, national: string) {
  return dialCode === "+91" ? national : `${dialCode}${national}`;
}

function savedCountry(saved: SavedApplication | null): CountryCodeOption {
  const dialCode = saved?.phoneCode && /^\+\d{1,4}$/.test(saved.phoneCode) ? saved.phoneCode : "+91";
  const code = saved?.phoneCountry && /^[A-Z]{2}$/.test(saved.phoneCountry) ? saved.phoneCountry : "IN";
  if (dialCode === "+91" && code === "IN") return indiaCountryCode;
  return {
    value: code,
    label: dialCode,
    dialCode,
    name: saved?.phoneCountryName || code,
    flag: indiaCountryCode.flag && code === "IN" ? indiaCountryCode.flag : flagFromCode(code),
  };
}

function flagFromCode(iso: string) {
  if (!/^[A-Z]{2}$/.test(iso)) return "";
  return [...iso].map((char) => String.fromCodePoint(127397 + char.charCodeAt(0))).join("");
}

function keepDigits(event: React.FormEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  const digits = input.value.replace(/\D/g, "");
  if (input.value !== digits) input.value = digits;
}

const APPLICATION_KEY = "earlyjobs-application";

type SavedApplication = {
  fullName: string;
  fatherName: string;
  email: string;
  phone: string;
  phoneCode: string;
  phoneCountry: string;
  phoneCountryName: string;
  dateOfBirth: string;
  gender: string;
  aadharNumber: string;
  highestQualification: string;
  addressLine1: string;
  addressLine2: string;
  pin: string;
  experienceYears: string;
  experienceMonths: string;
  skills: string[];
  spokenLanguages: string[];
  workMode: string[];
};

function asStrings(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.trim() !== "") : [];
}

function readSavedApplication(): SavedApplication | null {
  try {
    const raw = localStorage.getItem(APPLICATION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedApplication> & { currentLocation?: string };
    const text = (value: unknown) => (typeof value === "string" ? value : "");
    const gender = genderOptions.some((option) => option.value === parsed.gender) ? parsed.gender ?? "" : "";
    const highestQualification = qualificationOptions.some((option) => option.value === parsed.highestQualification)
      ? parsed.highestQualification ?? ""
      : "";
    const modeValues = new Set<string>(workModes.map(([value]) => value));
    return {
      fullName: text(parsed.fullName),
      fatherName: text(parsed.fatherName),
      email: text(parsed.email),
      phoneCode: /^\+\d{1,4}$/.test(text(parsed.phoneCode)) ? text(parsed.phoneCode) : "+91",
      phoneCountry: /^[A-Z]{2}$/.test(text(parsed.phoneCountry)) ? text(parsed.phoneCountry) : "IN",
      phoneCountryName: text(parsed.phoneCountryName),
      phone: text(parsed.phone)
        .replace(/\D/g, "")
        .slice(0, text(parsed.phoneCode) === "+91" || !text(parsed.phoneCode) ? 10 : 15),
      dateOfBirth: text(parsed.dateOfBirth),
      gender,
      aadharNumber: text(parsed.aadharNumber).replace(/\D/g, "").slice(0, 12),
      highestQualification,
      addressLine1: text(parsed.addressLine1) || text(parsed.currentLocation),
      addressLine2: text(parsed.addressLine2),
      pin: text(parsed.pin).replace(/\D/g, "").slice(0, 6),
      experienceYears: text(parsed.experienceYears).replace(/\D/g, ""),
      experienceMonths: text(parsed.experienceMonths).replace(/\D/g, ""),
      skills: asStrings(parsed.skills).slice(0, maxSkills),
      spokenLanguages: asStrings(parsed.spokenLanguages),
      workMode: asStrings(parsed.workMode).filter((mode) => modeValues.has(mode)),
    };
  } catch {
    return null;
  }
}

function saveApplication(application: SavedApplication) {
  try {
    localStorage.setItem(APPLICATION_KEY, JSON.stringify(application));
  } catch {
    // Storage can be blocked; the submission still completes.
  }
}

function Field({
  label,
  required,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="block text-sm font-medium text-neutral-700">
        {label}
        {required ? <span className="text-red-500"> *</span> : null}
      </span>
      {children}
    </label>
  );
}

export function ApplyJob({
  jobId,
  title,
  open,
  external,
  label = "Apply",
  global = false,
}: {
  jobId: string;
  title: string;
  open: boolean;
  external: boolean;
  label?: string;
  global?: boolean;
}) {
  const [shown, setShown] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const requestId = useRef(0);
  const [skill, setSkill] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillMatches, setSkillMatches] = useState<string[]>([]);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const skillSearchId = useRef(0);
  const skillFieldRef = useRef<HTMLDivElement>(null);
  const [spoken, setSpoken] = useState<string[]>([]);
  const [languageQuery, setLanguageQuery] = useState("");
  const [languageMatches, setLanguageMatches] = useState<string[]>([]);
  const [languagesOpen, setLanguagesOpen] = useState(false);
  const languageSearchId = useRef(0);
  const languageFieldRef = useRef<HTMLDivElement>(null);
  const [modes, setModes] = useState<string[]>([]);
  const [resumeName, setResumeName] = useState("");
  const [gender, setGender] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [country, setCountry] = useState<CountryCodeOption>(indiaCountryCode);
  const [qualification, setQualification] = useState("");
  const [draft, setDraft] = useState<SavedApplication | null>(null);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    const query = skill.trim();
    if (!shown || !query || skills.length >= maxSkills) {
      skillSearchId.current += 1;
      setSkillMatches([]);
      setSkillsOpen(false);
      return;
    }

    const id = ++skillSearchId.current;
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ search: query, limit: "10" });
      fetch(`/api/skills?${params}`)
        .then((response) => (response.ok ? response.json() : null))
        .then((body: { data?: { name?: string; label?: string }[] } | null) => {
          if (skillSearchId.current !== id) return;
          const chosen = new Set(skills.map((item) => item.toLowerCase()));
          const matches = (body?.data ?? [])
            .map((item) => (item.label || item.name || "").trim())
            .filter((name, index, all) => name && !chosen.has(name.toLowerCase()) && all.findIndex((item) => item.toLowerCase() === name.toLowerCase()) === index);
          setSkillMatches(matches);
          setSkillsOpen(matches.length > 0);
        })
        .catch(() => {
          if (skillSearchId.current !== id) return;
          setSkillMatches([]);
          setSkillsOpen(false);
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [skill, shown, skills]);

  useEffect(() => {
    const query = languageQuery.trim();
    if (!shown || !query) {
      languageSearchId.current += 1;
      setLanguageMatches([]);
      setLanguagesOpen(false);
      return;
    }

    const id = ++languageSearchId.current;
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ search: query, limit: "10" });
      fetch(`/api/languages?${params}`)
        .then((response) => (response.ok ? response.json() : null))
        .then((body: { data?: { name?: string; label?: string }[] } | null) => {
          if (languageSearchId.current !== id) return;
          const chosen = new Set(spoken.map((item) => item.toLowerCase()));
          const matches = (body?.data ?? [])
            .map((item) => (item.label || item.name || "").trim())
            .filter((name, index, all) => name && !chosen.has(name.toLowerCase()) && all.findIndex((item) => item.toLowerCase() === name.toLowerCase()) === index);
          setLanguageMatches(matches);
          setLanguagesOpen(matches.length > 0);
        })
        .catch(() => {
          if (languageSearchId.current !== id) return;
          setLanguageMatches([]);
          setLanguagesOpen(false);
        });
    }, 200);

    return () => clearTimeout(timer);
  }, [languageQuery, shown, spoken]);

  useEffect(() => {
    if (!shown) return;
    function closeOnOutsideClick(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (skillFieldRef.current && !skillFieldRef.current.contains(target)) {
        skillSearchId.current += 1;
        setSkillsOpen(false);
      }
      if (languageFieldRef.current && !languageFieldRef.current.contains(target)) {
        languageSearchId.current += 1;
        setLanguagesOpen(false);
      }
    }
    window.addEventListener("pointerdown", closeOnOutsideClick, true);
    return () => window.removeEventListener("pointerdown", closeOnOutsideClick, true);
  }, [shown]);

  if (!open) {
    return (
      <span className="inline-flex h-11 shrink-0 items-center justify-center rounded-[6px] bg-neutral-100 px-4 text-[13px] font-medium text-neutral-400">
        Applications closed
      </span>
    );
  }

  function addSkill(name?: string) {
    const next = (name ?? skill).trim();
    if (!next || skills.length >= maxSkills || skills.some((item) => item.toLowerCase() === next.toLowerCase())) return;
    setSkills((current) =>
      current.length >= maxSkills || current.some((item) => item.toLowerCase() === next.toLowerCase()) ? current : [...current, next],
    );
    skillSearchId.current += 1;
    setSkill("");
    setSkillMatches([]);
    setSkillsOpen(false);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const fullName = String(form.get("fullName") ?? "").trim();
    const fatherName = String(form.get("fatherName") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const phone = phoneNumber;
    const dateOfBirth = String(form.get("dateOfBirth") ?? "");
    const gender = String(form.get("gender") ?? "");
    const highestQualification = String(form.get("highestQualification") ?? "");
    const addressLine1 = String(form.get("addressLine1") ?? "").trim();
    const addressLine2 = String(form.get("addressLine2") ?? "").trim();
    const pin = String(form.get("pin") ?? "").replace(/\D/g, "").slice(0, 6);
    const years = String(form.get("experienceYears") ?? "").trim();
    const months = String(form.get("experienceMonths") ?? "").trim();
    const resume = form.get("resume");

    if (!fullName) return setError("Full name is required");
    if (!global && !modes.length) return setError("At least one work mode is required");
    if (!fatherName) return setError("Father name is required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address");
    const invalidPhone = phoneError(country.dialCode, phone);
    if (invalidPhone) return setError(invalidPhone);
    if (!dateOfBirth) return setError("Date of birth is required");
    if (!gender) return setError("Gender is required");
    if (!highestQualification) return setError("Highest qualification is required");
    if (!addressLine1) return setError("Address line 1 is required");
    if (!/^\d{6}$/.test(pin)) return setError("Enter a valid 6-digit PIN");
    if (!years && !months) return setError("Experience is required");
    if (!skills.length) return setError("At least one skill is required");
    if (skills.length > maxSkills) return setError("You can add up to 20 skills");
    if (!spoken.length) return setError("At least one spoken language is required");
    if (resume instanceof File && resume.size > 3 * 1024 * 1024) return setError("Resume must be 3MB or smaller");

    const aadhar = String(form.get("aadharNumber") ?? "").trim();
    const payload = {
      jobId,
      fullName,
      email,
      fatherName,
      phone: submittedPhone(country.dialCode, phone),
      phoneCode: country.dialCode,
      dateOfBirth,
      gender: gender.charAt(0).toUpperCase() + gender.slice(1),
      highestQualification,
      addressLine1,
      ...(addressLine2 ? { addressLine2 } : {}),
      pin,
      currentLocationDetails: [addressLine1, addressLine2, pin].filter(Boolean).join(", "),
      spokenLanguages: spoken,
      totalExperienceYears: years ? Number(years) : 0,
      totalExperienceMonths: months ? Number(months) : 0,
      skills,
      ...(global ? {} : { workMode: modes }),
      isExternalJob: external,
      ...(aadhar ? { aadharNumber: aadhar } : {}),
    };

    const body = new FormData();
    body.append("application", JSON.stringify(payload));
    if (resume instanceof File && resume.size > 0) body.append("resume", resume);

    const id = ++requestId.current;
    setError("");
    setSubmitting(true);
    const started = Date.now();
    try {
      const response = await fetch(global ? "/api/jobs/apply?global=1" : "/api/jobs/apply", { method: "POST", body });
      const result = (await response.json().catch(() => ({}))) as { status?: string; message?: string };
      if (requestId.current !== id) return;
      const ok = result.status === "success";
      const message = result.message || (ok ? "Application submitted" : "Failed to submit application");
      const remaining = 800 - (Date.now() - started);
      if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
      if (requestId.current !== id) return;
      setResult({ ok, message });
      if (ok) {
        saveApplication({
          fullName,
          fatherName,
          email,
          phone,
          phoneCode: country.dialCode,
          phoneCountry: country.value,
          phoneCountryName: country.name,
          dateOfBirth,
          gender,
          aadharNumber: aadhar,
          highestQualification,
          addressLine1,
          addressLine2,
          pin,
          experienceYears: years,
          experienceMonths: months,
          skills,
          spokenLanguages: spoken,
          workMode: modes,
        });
      }
    } catch {
      if (requestId.current !== id) return;
      setError("Failed to submit application");
    } finally {
      if (requestId.current === id) setSubmitting(false);
    }
  }

  function closeDialog() {
    requestId.current += 1;
    setShown(false);
    setSubmitting(false);
    setResult(null);
    setError("");
  }

  function openDialog() {
    const saved = readSavedApplication();
    setDraft(saved);
    setGender(saved?.gender ?? "");
    setPhoneNumber(saved?.phone ?? "");
    setCountry(savedCountry(saved));
    setQualification(saved?.highestQualification ?? "");
    setSkills((saved?.skills ?? []).slice(0, maxSkills));
    setSpoken(saved?.spokenLanguages ?? []);
    setModes(saved?.workMode ?? []);
    setSkill("");
    setSkillMatches([]);
    setSkillsOpen(false);
    setLanguageQuery("");
    setLanguageMatches([]);
    setLanguagesOpen(false);
    setResumeName("");
    setResult(null);
    setError("");
    setSubmitting(false);
    setFormKey((current) => current + 1);
    setShown(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-brand px-5 text-[13px] font-medium text-white"
      >
        {label}
      </button>
      {shown
        ? createPortal(
            <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-8">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="apply-title"
                className="w-full max-w-[680px] rounded-xl bg-white p-6 shadow-[0_24px_80px_rgba(23,23,23,0.22)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <h2 id="apply-title" className="text-lg font-semibold text-neutral-950">
                    Apply for {title}
                  </h2>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={closeDialog}
                    className="cursor-pointer text-neutral-500"
                  >
                    <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
                      <path d="M3 3l10 10M13 3 3 13" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    </svg>
                  </button>
                </div>
                {result?.ok ? (
                  <div className="flex flex-col items-center px-4 py-12 text-center">
                    <span className="flex size-14 items-center justify-center rounded-full bg-brand text-white">
                      <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
                        <path
                          d="M5 12.5 9.5 17 19 7"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <p className="mt-4 text-base font-medium text-neutral-950">{result.message}</p>
                    <Link href="/jobs" className="mt-6 cursor-pointer text-sm font-medium text-brand">
                      Back to roles
                    </Link>
                  </div>
                ) : (
                  <>
                  {submitting ? (
                    <div className="flex flex-col items-center px-4 py-12 text-center" role="status">
                      <span className="size-14 animate-spin rounded-full border-4 border-neutral-200 border-t-brand" />
                      <p className="mt-4 text-base font-medium text-neutral-950">Submitting your application</p>
                    </div>
                  ) : result ? (
                    <div className="flex flex-col items-center px-4 py-12 text-center">
                      <span className="flex size-14 items-center justify-center rounded-full bg-neutral-950 text-white">
                        <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
                          <path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                        </svg>
                      </span>
                      <p className="mt-4 max-w-md text-base font-medium text-neutral-950">{result.message}</p>
                      <button
                        type="button"
                        onClick={() => setResult(null)}
                        className="mt-6 h-9 cursor-pointer rounded-md border border-neutral-950 bg-white px-4 text-sm font-medium text-neutral-950"
                      >
                        Try again
                      </button>
                    </div>
                  ) : null}
                  <form key={formKey} onSubmit={onSubmit} className={submitting || result ? "hidden" : "mt-5 grid gap-4 sm:grid-cols-2"}>
                    <Field label="Full Name" required>
                      <input name="fullName" autoComplete="name" placeholder="Ex: John Doe" defaultValue={draft?.fullName ?? ""} className={field} />
                    </Field>
                    <Field label="Father Name" required>
                      <input name="fatherName" placeholder="Ex: John Doe" defaultValue={draft?.fatherName ?? ""} className={field} />
                    </Field>
                    <Field label="Email ID" required>
                      <input name="email" type="email" autoComplete="email" placeholder="Ex: example@email.com" defaultValue={draft?.email ?? ""} className={field} />
                    </Field>
                    <div>
                      <span className="block text-sm font-medium text-neutral-700">
                        Phone Number<span className="text-red-500"> *</span>
                      </span>
                      <div className="mt-2 flex h-10 items-center rounded-md border border-neutral-200 bg-white focus-within:border-neutral-300">
                        <div className="w-[7.25rem] shrink-0">
                          <AsyncSelect<CountryCodeOption, false>
                            instanceId="apply-country-code"
                            inputId="apply-country-code"
                            aria-label="Country code"
                            value={country}
                            defaultOptions
                            cacheOptions
                            loadOptions={loadCountryOptions}
                            isSearchable
                            placeholder="+91"
                            styles={phoneCodeStyles}
                            menuPortalTarget={document.body}
                            menuPosition="fixed"
                            menuPlacement="auto"
                            filterOption={() => true}
                            onChange={(next) => {
                              if (!next) return;
                              setCountry(next);
                              setPhoneNumber((current) => current.slice(0, phoneMaxDigits(next.dialCode)));
                            }}
                            formatOptionLabel={(item, { context }) =>
                              context === "menu" ? (
                                <span className="flex items-center gap-2">
                                  <span aria-hidden className="w-5 shrink-0">
                                    {item.flag}
                                  </span>
                                  <span className="min-w-0 flex-1 truncate">{item.name}</span>
                                  <span className={item.value === country.value ? "text-white/80" : "text-neutral-400"}>
                                    {item.dialCode}
                                  </span>
                                </span>
                              ) : (
                                <span>
                                  <span aria-hidden>{item.flag} </span>
                                  {item.dialCode}
                                </span>
                              )
                            }
                          />
                        </div>
                        <span aria-hidden className="h-4 w-px shrink-0 bg-neutral-200" />
                        <input
                          name="phone"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          maxLength={phoneMaxDigits(country.dialCode)}
                          placeholder="Ex: 9876543210"
                          value={phoneNumber}
                          onChange={(event) =>
                            setPhoneNumber(event.target.value.replace(/\D/g, "").slice(0, phoneMaxDigits(country.dialCode)))
                          }
                          className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm text-neutral-950 outline-none placeholder:text-neutral-400"
                        />
                      </div>
                    </div>
                    <Field label="Date of Birth" required>
                      <input name="dateOfBirth" type="date" defaultValue={draft?.dateOfBirth ?? ""} className={field} />
                    </Field>
                    <Field label="Gender" required>
                      <input type="hidden" name="gender" value={gender} />
                      <Select
                        instanceId="gender"
                        options={genderOptions}
                        placeholder="Select gender"
                        isSearchable={false}
                        styles={fieldSelectStyles}
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                        menuPlacement="bottom"
                        value={genderOptions.find((option) => option.value === gender) ?? null}
                        onChange={(option) => setGender(option?.value ?? "")}
                      />
                    </Field>
                    <Field label="Aadhar Number">
                      <input name="aadharNumber" inputMode="numeric" maxLength={12} placeholder="Ex: 123456789012" defaultValue={draft?.aadharNumber ?? ""} className={field} />
                    </Field>
                    <Field label="Highest Qualification" required>
                      <input type="hidden" name="highestQualification" value={qualification} />
                      <Select
                        instanceId="qualification"
                        options={qualificationOptions}
                        placeholder="Select Highest Qualification"
                        isSearchable={false}
                        styles={fieldSelectStyles}
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                        menuPlacement="bottom"
                        value={qualificationOptions.find((option) => option.value === qualification) ?? null}
                        onChange={(option) => setQualification(option?.value ?? "")}
                      />
                    </Field>
                    <Field label="Address line 1" required className="sm:col-span-2">
                      <input name="addressLine1" placeholder="Ex: 12, MG Road" defaultValue={draft?.addressLine1 ?? ""} className={field} />
                    </Field>
                    <Field label="Address line 2">
                      <input name="addressLine2" placeholder="Ex: Apartment, area" defaultValue={draft?.addressLine2 ?? ""} className={field} />
                    </Field>
                    <Field label="PIN" required>
                      <input
                        name="pin"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Ex: 560001"
                        defaultValue={draft?.pin ?? ""}
                        onInput={(event) => {
                          keepDigits(event);
                          const input = event.currentTarget;
                          if (input.value.length > 6) input.value = input.value.slice(0, 6);
                        }}
                        className={field}
                      />
                    </Field>
                    <fieldset className="sm:col-span-2">
                      <legend className="text-sm font-medium text-neutral-700">
                        Experience<span className="text-red-500"> *</span>
                      </legend>
                      <div className="mt-2 grid grid-cols-2 gap-4">
                        <label>
                          <input name="experienceYears" inputMode="numeric" pattern="[0-9]*" placeholder="Ex: 2" defaultValue={draft?.experienceYears ?? ""} onInput={keepDigits} className="h-10 w-full rounded-md border border-neutral-200 px-3 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-300" />
                          <span className="mt-1 block text-xs text-neutral-500">Years</span>
                        </label>
                        <label>
                          <input name="experienceMonths" inputMode="numeric" pattern="[0-9]*" placeholder="Ex: 5" defaultValue={draft?.experienceMonths ?? ""} onInput={keepDigits} className="h-10 w-full rounded-md border border-neutral-200 px-3 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-300" />
                          <span className="mt-1 block text-xs text-neutral-500">Months</span>
                        </label>
                      </div>
                    </fieldset>
                    {global ? null : (
                      <fieldset className="sm:col-span-2">
                        <legend className="text-sm font-medium text-neutral-700">Preferred Work Mode</legend>
                        <div className="mt-2 flex flex-wrap gap-5">
                          {workModes.map(([value, label]) => (
                            <label key={value} className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700">
                              <input
                                type="checkbox"
                                checked={modes.includes(value)}
                                onChange={(event) =>
                                  setModes((current) =>
                                    event.target.checked ? [...current, value] : current.filter((item) => item !== value),
                                  )
                                }
                                className="size-4 accent-[#ea6a4e]"
                              />
                              {label}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    )}
                    <div className="sm:col-span-2">
                      <span className="block text-sm font-medium text-neutral-700">
                        Skills<span className="text-red-500"> *</span>
                      </span>
                      <div ref={skillFieldRef} className="relative mt-2">
                        <input
                          value={skill}
                          role="combobox"
                          aria-expanded={skillsOpen}
                          aria-autocomplete="list"
                          disabled={skills.length >= maxSkills}
                          onChange={(event) => setSkill(event.target.value)}
                          onFocus={() => {
                            if (skill.trim() && skillMatches.length && skills.length < maxSkills) setSkillsOpen(true);
                          }}
                          onBlur={(event) => {
                            const next = event.relatedTarget;
                            if (next instanceof Node && skillFieldRef.current?.contains(next)) return;
                            skillSearchId.current += 1;
                            setSkillsOpen(false);
                          }}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              addSkill();
                            }
                            if (event.key === "Escape") {
                              skillSearchId.current += 1;
                              setSkillsOpen(false);
                            }
                          }}
                          placeholder="Ex: MS Excel"
                          className="h-10 w-full rounded-md border border-neutral-200 px-3 pr-20 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-300 disabled:bg-neutral-50 disabled:text-neutral-400"
                        />
                        <button
                          type="button"
                          onClick={() => addSkill()}
                          disabled={skills.length >= maxSkills}
                          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-sm text-neutral-800 disabled:cursor-not-allowed disabled:text-neutral-400"
                        >
                          + Add
                        </button>
                        {skillsOpen ? (
                          <ul className="absolute z-20 mt-1 max-h-52 w-full overflow-auto rounded-md border border-neutral-200 bg-white py-1 shadow-lg">
                            {skillMatches.map((name) => (
                              <li key={name}>
                                <button
                                  type="button"
                                  onMouseDown={(event) => event.preventDefault()}
                                  onClick={() => addSkill(name)}
                                  className="block w-full cursor-pointer px-3 py-2 text-left text-sm text-neutral-800 hover:bg-neutral-50"
                                >
                                  {name}
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-neutral-400">
                        {skills.length >= maxSkills
                          ? "You can add up to 20 skills"
                          : "Type a Skill and click 'Add' button to add it to the list"}
                      </p>
                      {skills.length ? (
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {skills.map((name) => (
                            <li key={name}>
                              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-neutral-100 py-1 pr-1.5 pl-3 text-sm text-neutral-800">
                                <span className="min-w-0 wrap-anywhere">{name}</span>
                                <button
                                  type="button"
                                  aria-label={`Remove ${name}`}
                                  onClick={() => setSkills((current) => current.filter((item) => item !== name))}
                                  className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-200 hover:text-neutral-950"
                                >
                                  <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true">
                                    <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                                  </svg>
                                </button>
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                    <label className="sm:col-span-2">
                      <span className="block text-sm font-medium text-neutral-700">Resume (PDF/DOC/DOCX) (Optional, Max 3MB)</span>
                      <span className="mt-2 flex h-16 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-neutral-300 text-sm text-neutral-500">
                        <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
                          <path d="M8 11V3M8 3 5 6M8 3l3 3M3 13h10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {resumeName || "Click to upload resume"}
                        <input
                          name="resume"
                          type="file"
                          accept=".pdf,.doc,.docx"
                          className="sr-only"
                          onChange={(event) => setResumeName(event.target.files?.[0]?.name ?? "")}
                        />
                      </span>
                    </label>
                    <div className="sm:col-span-2">
                      <span className="block text-sm font-medium text-neutral-700">
                        Spoken Languages<span className="text-red-500"> *</span>
                      </span>
                      <div ref={languageFieldRef} className="relative mt-2">
                        <input
                          value={languageQuery}
                          role="combobox"
                          aria-expanded={languagesOpen}
                          aria-autocomplete="list"
                          onChange={(event) => setLanguageQuery(event.target.value)}
                          onFocus={() => {
                            if (languageQuery.trim() && languageMatches.length) setLanguagesOpen(true);
                          }}
                          onBlur={(event) => {
                            const next = event.relatedTarget;
                            if (next instanceof Node && languageFieldRef.current?.contains(next)) return;
                            languageSearchId.current += 1;
                            setLanguagesOpen(false);
                          }}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              const match = languageMatches[0];
                              if (!match) return;
                              languageSearchId.current += 1;
                              setSpoken((current) => (current.some((item) => item.toLowerCase() === match.toLowerCase()) ? current : [...current, match]));
                              setLanguageQuery("");
                              setLanguageMatches([]);
                              setLanguagesOpen(false);
                            }
                            if (event.key === "Escape") {
                              languageSearchId.current += 1;
                              setLanguagesOpen(false);
                            }
                          }}
                          placeholder="Ex: English"
                          className="h-10 w-full rounded-md border border-neutral-200 px-3 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-300"
                        />
                        {languagesOpen ? (
                          <ul className="absolute z-20 mt-1 max-h-52 w-full overflow-auto rounded-md border border-neutral-200 bg-white py-1 shadow-lg">
                            {languageMatches.map((name) => (
                              <li key={name}>
                                <button
                                  type="button"
                                  onMouseDown={(event) => event.preventDefault()}
                                  onClick={() => {
                                    languageSearchId.current += 1;
                                    setSpoken((current) => (current.some((item) => item.toLowerCase() === name.toLowerCase()) ? current : [...current, name]));
                                    setLanguageQuery("");
                                    setLanguageMatches([]);
                                    setLanguagesOpen(false);
                                  }}
                                  className="block w-full cursor-pointer px-3 py-2 text-left text-sm text-neutral-800 hover:bg-neutral-50"
                                >
                                  {name}
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                      {spoken.length ? (
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {spoken.map((name) => (
                            <li key={name}>
                              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-neutral-100 py-1 pr-1.5 pl-3 text-sm text-neutral-800">
                                <span className="min-w-0 wrap-anywhere">{name}</span>
                                <button
                                  type="button"
                                  aria-label={`Remove ${name}`}
                                  onClick={() => setSpoken((current) => current.filter((item) => item !== name))}
                                  className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-200 hover:text-neutral-950"
                                >
                                  <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true">
                                    <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                                  </svg>
                                </button>
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                    {error ? <p className="text-sm text-red-600 sm:col-span-2">{error}</p> : null}
                    <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
                      <button
                        type="button"
                        onClick={closeDialog}
                        className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white px-5 text-sm font-medium text-neutral-950 transition-colors hover:bg-neutral-50"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors hover:bg-[#d85c42] disabled:opacity-60"
                      >
                        {submitting ? "Submitting" : "Submit"}
                      </button>
                    </div>
                  </form>
                  </>
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
