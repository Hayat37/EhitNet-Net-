"use client";

import { useState, type FormEvent } from "react";
import { useStudent } from "@/lib/student/student-context";
import type { Student } from "@/types/student";

export default function ProfilePage() {
  const { student, updateStudent } = useStudent();
  const [draft, setDraft] = useState<Student>(student);
  const [message, setMessage] = useState("");
  const [interests, setInterests] = useState(student.interests.join(", "));

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.fullName.trim() || !draft.email.trim() || !draft.university.trim() || !draft.department.trim()) {
      setMessage("Please complete all required fields.");
      return;
    }
    try {
      await updateStudent({
      ...draft,
      fullName: draft.fullName.trim(),
      email: draft.email.trim(),
      bio: draft.bio.trim(),
      interests: interests.split(",").map((interest) => interest.trim()).filter(Boolean),
      });
      setMessage("Profile changes saved to PostgreSQL.");
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Could not save profile.");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-sm text-[#817780]">Account settings</p>
        <h1 className="mt-1 text-2xl font-bold text-[#343039] sm:text-3xl">My profile</h1>
      </div>
      <form onSubmit={saveProfile} className="overflow-hidden rounded-2xl border border-[#EDE2E6] bg-white">
        <div className="flex items-center gap-4 border-b border-[#EDE2E6] p-5 sm:p-6">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F3C9D7] text-xl font-bold text-[#4B2942]">
            {draft.fullName.split(" ").map((name) => name[0]).join("").slice(0, 2)}
          </span>
          <div>
            <p className="font-bold text-[#343039]">{draft.fullName}</p>
            <p className="text-sm text-[#817780]">{draft.department} · {draft.yearOfStudy}</p>
          </div>
        </div>
        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          {([
            ["fullName", "Full name", "text", true],
            ["email", "Student email", "email", true],
            ["phone", "Contact information", "tel", true],
            ["studentId", "Student ID", "text", false],
            ["university", "University", "text", true],
            ["department", "Department", "text", true],
            ["yearOfStudy", "Year of study", "text", false],
          ] as [keyof Student, string, string, boolean][]).map(([key, label, type, required]) => (
            <label key={key} className="text-sm font-semibold text-[#343039]">
              {label}
              <input
                type={type as string}
                required={required as boolean}
                value={draft[key as keyof Student] as string}
                onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                className="mt-2 w-full rounded-xl border border-[#EDE2E6] px-4 py-3 font-normal text-[#343039] focus:border-[#4B2942] focus:outline-none"
              />
            </label>
          ))}
          <label className="text-sm font-semibold text-[#343039] sm:col-span-2">
            Interests
            <input
              value={interests}
              onChange={(event) => setInterests(event.target.value)}
              placeholder="Cybersecurity, mentoring, campus events"
              className="mt-2 w-full rounded-xl border border-[#EDE2E6] px-4 py-3 font-normal text-[#343039] focus:border-[#4B2942] focus:outline-none"
            />
          </label>
          <label className="text-sm font-semibold text-[#343039] sm:col-span-2">
            Short biography
            <textarea
              maxLength={300}
              rows={4}
              value={draft.bio}
              onChange={(event) => setDraft({ ...draft, bio: event.target.value })}
              className="mt-2 w-full resize-none rounded-xl border border-[#EDE2E6] px-4 py-3 font-normal text-[#343039] focus:border-[#4B2942] focus:outline-none"
            />
            <span className="mt-1 block text-right text-xs font-normal text-[#817780]">{draft.bio.length}/300</span>
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE2E6] bg-[#FFFDFB] p-5 sm:p-6">
          <p className={`text-sm ${message.includes("saved") ? "text-green-700" : "text-red-600"}`}>{message}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setDraft(student); setInterests(student.interests.join(", ")); setMessage(""); }} className="rounded-xl border border-[#EDE2E6] px-4 py-2.5 text-sm font-semibold text-[#817780]">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#4B2942] px-5 py-2.5 text-sm font-semibold text-white">Save changes</button>
          </div>
        </div>
      </form>
    </div>
  );
}
