"use client";

import React, { useEffect, useState } from "react";
import { useRole } from "@/context/RoleContext";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Mentor {
  id: number;
  full_name: string;
  email: string;
  department: string;
  year_of_study: string;
  gpa_band: string;
  focus_areas: string;
  bio: string;
  languages: string;
  is_verified: boolean;
  rating_avg: string;
  rating_count: number;
}

interface MentorshipRequest {
  id: number;
  mentor_id: number;
  mentor_name: string;
  mentor_email: string;
  mentor_department: string;
  mentor_year: string;
  mentee_name: string;
  mentee_email: string;
  mentee_department: string;
  mentee_year: string;
  goal_topic: string;
  message: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "COMPLETED";
  feedback_rating?: number | null;
  feedback_comment?: string | null;
}

interface ChatMessage {
  id: number;
  sender_name: string;
  sender_role: string;
  body: string;
  created_at: string;
}

export default function SisterLinkPage() {
  const { currentUser, lang } = useRole();
  const [tab, setTab] = useState<"DISCOVER" | "MY_MENTORSHIP" | "BECOME_MENTOR">("DISCOVER");

  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingMentors, setLoadingMentors] = useState(true);

  // Request modal state
  const [requestTarget, setRequestTarget] = useState<Mentor | null>(null);
  const [goalTopic, setGoalTopic] = useState("First-Semester Adjustment & Study Strategy");
  const [introMsg, setIntroMsg] = useState("");
  const [submittingReq, setSubmittingReq] = useState(false);

  // Active mentorships & chat
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [activeChatReq, setActiveChatReq] = useState<MentorshipRequest | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [ratingVal, setRatingVal] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");

  // Senior Mentor registration state
  const [mentorBio, setMentorBio] = useState("");
  const [mentorFocus, setMentorFocus] = useState("Freshman Transition, Course Prep, Campus Confidence");
  const [mentorGpa, setMentorGpa] = useState("3.75+ CGPA");
  const [mentorLangs, setMentorLangs] = useState("Amharic, English");
  const [banner, setBanner] = useState("");

  const fetchMentors = async () => {
    setLoadingMentors(true);
    try {
      const params = new URLSearchParams();
      if (deptFilter !== "ALL") params.set("department", deptFilter);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      const res = await fetch(`${API_BASE}/api/sisterlink/mentors?${params.toString()}`);
      const data = await res.json();
      setMentors(data.mentors || []);
    } catch {
      setMentors([]);
    } finally {
      setLoadingMentors(false);
    }
  };

  const fetchRequests = async () => {
    try {
      const email = currentUser?.email || "selamawit.t@campus.edu.et";
      const res = await fetch(`${API_BASE}/api/sisterlink/requests?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      const list: MentorshipRequest[] = data.requests || [];
      setRequests(list);
      if (!activeChatReq && list.length > 0) {
        const accepted = list.find((r) => r.status === "ACCEPTED") || list[0];
        setActiveChatReq(accepted);
      }
    } catch {}
  };

  const fetchMessages = async (requestId: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/sisterlink/requests/${requestId}/messages`);
      const data = await res.json();
      setMessages(data.messages || []);
    } catch {}
  };

  useEffect(() => {
    fetchMentors();
  }, [deptFilter, searchQuery]);

  useEffect(() => {
    fetchRequests();
  }, [currentUser?.email]);

  useEffect(() => {
    if (activeChatReq) {
      fetchMessages(activeChatReq.id);
    }
  }, [activeChatReq?.id]);

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestTarget) return;
    setSubmittingReq(true);
    try {
      const res = await fetch(`${API_BASE}/api/sisterlink/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorId: requestTarget.id,
          menteeName: currentUser?.full_name || "Selamawit Tadesse",
          menteeEmail: currentUser?.email || "selamawit.t@campus.edu.et",
          menteeDepartment: currentUser?.department || "Information Systems",
          menteeYear: currentUser?.year_of_study || "Year 1",
          goalTopic,
          message: introMsg,
        }),
      });
      if (res.ok) {
        setRequestTarget(null);
        setIntroMsg("");
        setBanner(`Mentorship request sent to ${requestTarget.full_name}!`);
        await fetchRequests();
        setTab("MY_MENTORSHIP");
      }
    } finally {
      setSubmittingReq(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatReq || !chatInput.trim()) return;
    const isMentor = activeChatReq.mentor_email === currentUser?.email;
    const res = await fetch(`${API_BASE}/api/sisterlink/requests/${activeChatReq.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        senderName: currentUser?.full_name || "Selamawit Tadesse",
        senderRole: isMentor ? "MENTOR" : "MENTEE",
        body: chatInput.trim(),
      }),
    });
    if (res.ok) {
      setChatInput("");
      fetchMessages(activeChatReq.id);
    }
  };

  const handleStatusChange = async (reqId: number, status: "ACCEPTED" | "DECLINED") => {
    const res = await fetch(`${API_BASE}/api/sisterlink/requests/${reqId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await fetchRequests();
      setBanner(`Mentorship request marked as ${status}.`);
    }
  };

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatReq) return;
    const res = await fetch(`${API_BASE}/api/sisterlink/requests/${activeChatReq.id}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating: ratingVal, comment: feedbackComment }),
    });
    if (res.ok) {
      setFeedbackComment("");
      setBanner("Thank you! Your mentor rating and feedback have been recorded.");
      fetchRequests();
      fetchMentors();
    }
  };

  const handleBecomeMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/api/sisterlink/mentors/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: currentUser?.full_name || "Senior Student",
        email: currentUser?.email || "senior.student@campus.edu.et",
        department: currentUser?.department || "Information Systems",
        yearOfStudy: currentUser?.year_of_study || "Year 4",
        gpaBand: mentorGpa,
        focusAreas: mentorFocus,
        bio: mentorBio,
        languages: mentorLangs,
      }),
    });
    if (res.ok) {
      setMentorBio("");
      setBanner(
        "Your Senior Mentor application has been submitted for Directorate verification!"
      );
      setTab("DISCOVER");
    }
  };

  const recommendedMentors = mentors.filter(
    (m) => m.department === (currentUser?.department || "Information Systems")
  );

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="rounded-3xl bg-white border border-[#EADCE0] p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#F7EBF0] text-[#8F4760] text-xs font-medium mb-2">
              {lang === "AM" ? "SisterLink • የሴት ተማሪዎች የልምድ ልውውጥ" : "SisterLink • Verified Peer Mentorship"}
            </span>
            <h1 className="text-2xl font-bold text-[#35262C]">
              {lang === "AM" ? "ከታላላቅ ሴት ተማሪዎች ጋር ይገናኙ" : "Connect with Verified Senior Sisters"}
            </h1>
            <p className="text-sm text-[#6B535C] mt-1 max-w-2xl">
              Match with verified 3rd- to 5th-year female mentors in your department for study strategies, lab prep, and safe campus guidance.
            </p>
          </div>

          <div className="inline-flex rounded-full bg-[#F5ECEF] p-1 border border-[#EADCE0] self-start">
            <button
              onClick={() => setTab("DISCOVER")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                tab === "DISCOVER" ? "bg-[#A85772] !text-white" : "text-[#6B535C]"
              }`}
            >
              Find Mentors ({mentors.length})
            </button>
            <button
              onClick={() => setTab("MY_MENTORSHIP")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                tab === "MY_MENTORSHIP" ? "bg-[#A85772] !text-white" : "text-[#6B535C]"
              }`}
            >
              My Mentorship ({requests.length})
            </button>
            <button
              onClick={() => setTab("BECOME_MENTOR")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                tab === "BECOME_MENTOR" ? "bg-[#6D4C57] !text-white" : "text-[#6B535C]"
              }`}
            >
              Become a Mentor
            </button>
          </div>
        </div>
      </div>

      {banner && (
        <div className="rounded-2xl bg-[#F7EBF0] border border-[#DFC4CE] px-4 py-3 text-xs font-medium text-[#7D3B52] flex items-center justify-between">
          <span>{banner}</span>
          <button onClick={() => setBanner("")} className="underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: DISCOVER & MATCHING */}
      {tab === "DISCOVER" && (
        <div className="space-y-6">
          {/* Smart Department Match Banner */}
          {recommendedMentors.length > 0 && (
            <div className="rounded-2xl bg-[#FAF2F5] border border-[#E6CFD7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#7D3B52]">
                  Recommended Department Match • {currentUser?.department || "Information Systems"}
                </p>
                <p className="text-xs text-[#6B535C] mt-0.5">
                  {recommendedMentors[0].full_name} ({recommendedMentors[0].year_of_study}) shares your department and mentors incoming freshmen.
                </p>
              </div>
              <button
                onClick={() => setRequestTarget(recommendedMentors[0])}
                className="px-4 py-2 rounded-full bg-[#A85772] hover:bg-[#914660] !text-white text-xs font-semibold shrink-0 transition"
              >
                Request Match with {recommendedMentors[0].full_name.split(" ")[0]}
              </button>
            </div>
          )}

          {/* Search & Department Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by mentor name, course skill, or topic (e.g., exam prep, engineering)..."
              className="flex-1 rounded-2xl border border-[#EADCE0] bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-[#A85772]"
            />
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-2xl border border-[#EADCE0] bg-white px-4 py-2.5 text-sm text-[#4A2C37] focus:outline-none focus:border-[#A85772]"
            >
              <option value="ALL">All Departments</option>
              <option value="Information Systems">Information Systems</option>
              <option value="Law & Governance">Law & Governance</option>
              <option value="Electrical & Computer Engineering">Electrical & Computer Engineering</option>
              <option value="Medicine & Health Sciences">Medicine & Health Sciences</option>
            </select>
          </div>

          {/* Mentor Grid */}
          {loadingMentors ? (
            <p className="text-xs text-[#8C707A]">Loading verified SisterLink mentors...</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {mentors.map((mentor) => (
                <div
                  key={mentor.id}
                  className="rounded-3xl bg-white border border-[#EADCE0] p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-[#F5E6EB] text-[#7D3B52] font-bold text-sm flex items-center justify-center shrink-0">
                          {mentor.full_name
                            .split(" ")
                            .slice(0, 2)
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-base text-[#35262C]">
                              {mentor.full_name}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                              Verified
                            </span>
                          </div>
                          <p className="text-xs text-[#8C707A]">
                            {mentor.department} • {mentor.year_of_study}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-bold text-[#A85772]">
                          ★ {mentor.rating_avg}
                        </span>
                        <p className="text-[10px] text-[#8C707A]">({mentor.rating_count} reviews)</p>
                      </div>
                    </div>

                    <p className="text-xs text-[#5B454D] mt-3 leading-relaxed">{mentor.bio}</p>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {mentor.focus_areas.split(",").map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-full bg-[#FAF4F6] border border-[#EADCE0] text-[11px] text-[#6D4C57]"
                        >
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F1E7EA] flex items-center justify-between">
                    <span className="text-[11px] text-[#8C707A]">
                      {mentor.gpa_band} • {mentor.languages}
                    </span>
                    <button
                      onClick={() => setRequestTarget(mentor)}
                      className="px-4 py-2 rounded-full bg-[#A85772] hover:bg-[#914660] !text-white text-xs font-semibold transition"
                    >
                      Request Mentorship
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Request Modal */}
          {requestTarget && (
            <div className="fixed inset-0 bg-black/30 backdrop-blur-2xs flex items-center justify-center p-4 z-50">
              <div className="max-w-md w-full rounded-3xl bg-white border border-[#EADCE0] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-base text-[#35262C]">
                    Request Mentorship with {requestTarget.full_name}
                  </h3>
                  <button
                    onClick={() => setRequestTarget(null)}
                    className="text-xs text-[#8C707A] hover:text-[#35262C]"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSendRequest} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                      Mentorship Focus Topic
                    </label>
                    <select
                      value={goalTopic}
                      onChange={(e) => setGoalTopic(e.target.value)}
                      className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-3 py-2 text-sm"
                    >
                      <option>First-Semester Adjustment & Study Strategy</option>
                      <option>Course & Lab Preparation</option>
                      <option>Exam & CGPA Planning</option>
                      <option>Campus Life, Safety & Confidence</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                      Introduce Yourself
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={introMsg}
                      onChange={(e) => setIntroMsg(e.target.value)}
                      placeholder="Share your department, year, and what kind of guidance would help you most..."
                      className="w-full rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] p-3 text-sm focus:outline-none focus:border-[#A85772]"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setRequestTarget(null)}
                      className="px-4 py-2 rounded-full border border-[#EADCE0] text-xs font-medium text-[#6B535C]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingReq}
                      className="px-5 py-2 rounded-full bg-[#A85772] hover:bg-[#914660] !text-white text-xs font-semibold"
                    >
                      {submittingReq ? "Sending..." : "Send Request"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY MENTORSHIP, REQUEST APPROVALS, PRIVATE CHAT & FEEDBACK */}
      {tab === "MY_MENTORSHIP" && (
        <div className="grid md:grid-cols-3 gap-5">
          {/* Left: Request List */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8C707A]">
              Active & Pending Matches
            </h2>
            {requests.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#EADCE0] p-5 text-xs text-[#6B535C]">
                No mentorship requests yet. Browse verified senior sisters to send your first request.
              </div>
            ) : (
              requests.map((req) => {
                const selected = activeChatReq?.id === req.id;
                const isIncomingMentor = req.mentor_email === currentUser?.email;
                return (
                  <div
                    key={req.id}
                    onClick={() => setActiveChatReq(req)}
                    className={`rounded-2xl border p-4 cursor-pointer transition ${
                      selected
                        ? "bg-[#F7EBF0] border-[#A85772]"
                        : "bg-white border-[#EADCE0] hover:bg-[#FAF6F7]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#35262C]">
                        {isIncomingMentor ? req.mentee_name : req.mentor_name}
                      </p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          req.status === "ACCEPTED"
                            ? "bg-emerald-50 text-emerald-700"
                            : req.status === "DECLINED"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6B535C] mt-1">{req.goal_topic}</p>

                    {isIncomingMentor && req.status === "PENDING" && (
                      <div className="flex gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleStatusChange(req.id, "ACCEPTED")}
                          className="px-3 py-1 rounded-full bg-[#A85772] !text-white text-[11px] font-semibold"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleStatusChange(req.id, "DECLINED")}
                          className="px-3 py-1 rounded-full border border-[#EADCE0] bg-white text-[#6B535C] text-[11px]"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Private Mentorship Chat & Feedback */}
          <div className="md:col-span-2 space-y-4">
            {activeChatReq ? (
              <>
                <div className="rounded-3xl bg-white border border-[#EADCE0] overflow-hidden flex flex-col h-[420px]">
                  <div className="px-5 py-4 bg-[#FAF4F6] border-b border-[#EADCE0] flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-[#35262C]">
                        Private SisterLink Chat • {activeChatReq.mentor_name}
                      </h3>
                      <p className="text-[11px] text-[#8C707A]">
                        Topic: {activeChatReq.goal_topic}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-[#EADCE0] text-[11px] text-[#6D4C57]">
                      End-to-End Private Thread
                    </span>
                  </div>

                  <div className="flex-1 p-5 overflow-y-auto space-y-3">
                    <div className="rounded-2xl bg-[#FAF6F7] border border-[#EDE2E5] p-3 text-xs text-[#6B535C]">
                      <span className="font-semibold text-[#4A2C37]">Initial Request: </span>
                      {activeChatReq.message}
                    </div>

                    {messages.map((m) => {
                      const mine = m.sender_name === currentUser?.full_name;
                      return (
                        <div
                          key={m.id}
                          className={`flex flex-col max-w-[80%] ${
                            mine ? "ml-auto items-end" : "mr-auto items-start"
                          }`}
                        >
                          <span className="text-[10px] text-[#8C707A] mb-1">
                            {m.sender_name}
                          </span>
                          <div
                            className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                              mine
                                ? "bg-[#A85772] !text-white"
                                : "bg-[#F5ECEF] text-[#35262C]"
                            }`}
                          >
                            {m.body}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={handleSendMessage}
                    className="p-3 bg-[#FDFBFC] border-t border-[#EADCE0] flex gap-2"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Write a private message to your sister mentor..."
                      className="flex-1 rounded-full border border-[#E4D3D8] bg-white px-4 py-2 text-xs focus:outline-none focus:border-[#A85772]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-full bg-[#A85772] hover:bg-[#914660] !text-white text-xs font-semibold"
                    >
                      Send
                    </button>
                  </form>
                </div>

                {/* Mentor Feedback Card */}
                <form
                  onSubmit={handleFeedback}
                  className="rounded-2xl bg-white border border-[#EADCE0] p-4 flex flex-col sm:flex-row items-center gap-3"
                >
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-medium text-[#4A2C37]">Rate Mentor:</span>
                    <select
                      value={ratingVal}
                      onChange={(e) => setRatingVal(Number(e.target.value))}
                      className="rounded-xl border border-[#E4D3D8] px-2.5 py-1 text-xs"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} ★
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="Optional feedback on how your mentor supported you..."
                    className="flex-1 w-full rounded-xl border border-[#E4D3D8] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-full bg-[#6D4C57] !text-white text-xs font-semibold shrink-0"
                  >
                    Submit Feedback
                  </button>
                </form>
              </>
            ) : (
              <div className="rounded-3xl bg-white border border-[#EADCE0] p-8 text-center text-xs text-[#8C707A]">
                Select a mentorship match on the left to open your private chat thread.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SENIOR MENTOR REGISTRATION */}
      {tab === "BECOME_MENTOR" && (
        <div className="max-w-xl rounded-3xl bg-white border border-[#EADCE0] p-6 md:p-8">
          <h2 className="text-lg font-bold text-[#35262C]">
            Apply as a Verified Senior Sister Mentor
          </h2>
          <p className="text-xs text-[#6B535C] mt-1 mb-5">
            Open to 3rd-, 4th-, and 5th-year female students in good academic standing. Applications are reviewed by the Directorate before appearing in SisterLink.
          </p>

          <form onSubmit={handleBecomeMentor} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3 text-xs bg-[#FAF6F7] border border-[#EDE2E5] rounded-2xl p-3.5">
              <div>
                <span className="text-[#8C707A]">Applicant:</span>{" "}
                <span className="font-semibold text-[#35262C]">
                  {currentUser?.full_name || "Hayat Ansar"}
                </span>
              </div>
              <div>
                <span className="text-[#8C707A]">Department:</span>{" "}
                <span className="font-semibold text-[#35262C]">
                  {currentUser?.department || "Information Systems"}
                </span>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                  Academic Standing / GPA Band
                </label>
                <input
                  type="text"
                  value={mentorGpa}
                  onChange={(e) => setMentorGpa(e.target.value)}
                  className="w-full rounded-xl border border-[#E4D3D8] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                  Languages Spoken
                </label>
                <input
                  type="text"
                  value={mentorLangs}
                  onChange={(e) => setMentorLangs(e.target.value)}
                  className="w-full rounded-xl border border-[#E4D3D8] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                Mentorship Focus Areas (comma-separated)
              </label>
              <input
                type="text"
                required
                value={mentorFocus}
                onChange={(e) => setMentorFocus(e.target.value)}
                className="w-full rounded-xl border border-[#E4D3D8] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A2C37] mb-1">
                Short Bio & Why You Want to Mentor Freshmen
              </label>
              <textarea
                required
                rows={3}
                value={mentorBio}
                onChange={(e) => setMentorBio(e.target.value)}
                placeholder="Share your experience navigating first year, coursework, and how you hope to support incoming students..."
                className="w-full rounded-xl border border-[#E4D3D8] p-3 text-sm"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#6D4C57] hover:bg-[#593C46] !text-white text-xs font-semibold transition"
            >
              Submit Mentor Profile for Verification
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
