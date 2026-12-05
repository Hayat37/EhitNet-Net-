"use client";

import React, { useEffect, useState } from "react";
import { useRole } from "@/context/RoleContext";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Community {
  id: number;
  name: string;
  slug: string;
  category: string;
  department: string;
  description: string;
  member_count: number;
  is_member: boolean;
}

interface CommentItem {
  id: number;
  author_name: string;
  body: string;
  created_at: string;
}

interface PostItem {
  id: number;
  community_id: number;
  community_name: string;
  author_name: string;
  author_badge: string;
  title: string;
  body: string;
  likes_count: number;
  is_reported: boolean;
  comments: CommentItem[];
}

export default function CommunitiesPage() {
  const { currentUser, lang } = useRole();
  const [communities, setCommunities] = useState<Community[]>([]);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // New Post state
  const [newPostCommunityId, setNewPostCommunityId] = useState<number>(1);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostBody, setNewPostBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  const [banner, setBanner] = useState("");

  const userEmail = currentUser?.email || "selamawit.t@campus.edu.et";
  const userName = currentUser?.full_name || "Selamawit Tadesse";

  const fetchCommunities = async () => {
    try {
      const params = new URLSearchParams({ email: userEmail });
      if (categoryFilter !== "ALL") params.set("category", categoryFilter);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      const res = await fetch(`${API_BASE}/api/community?${params.toString()}`);
      const data = await res.json();
      setCommunities(data.communities || []);
      if (data.communities?.length && !newPostCommunityId) {
        setNewPostCommunityId(data.communities[0].id);
      }
    } catch {}
  };

  const fetchPosts = async () => {
    try {
      const url =
        selectedCommunityId === "ALL"
          ? `${API_BASE}/api/community/posts`
          : `${API_BASE}/api/community/posts?communityId=${selectedCommunityId}`;
      const res = await fetch(url);
      const data = await res.json();
      setPosts(data.posts || []);
    } catch {}
  };

  useEffect(() => {
    fetchCommunities();
  }, [categoryFilter, searchQuery, userEmail]);

  useEffect(() => {
    fetchPosts();
  }, [selectedCommunityId]);

  const handleToggleJoin = async (community: Community) => {
    const res = await fetch(`${API_BASE}/api/community/${community.id}/toggle-join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userEmail, userName }),
    });
    if (res.ok) {
      const data = await res.json();
      setBanner(
        data.joined
          ? `Joined ${community.name}!`
          : `Left ${community.name}.`
      );
      fetchCommunities();
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostBody.trim()) return;
    setPosting(true);
    try {
      const res = await fetch(`${API_BASE}/api/community/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          communityId: Number(newPostCommunityId),
          authorName: userName,
          authorEmail: userEmail,
          authorBadge: `${currentUser?.year_of_study || "Year 1"} • ${currentUser?.department || "Student"}`,
          title: newPostTitle,
          body: newPostBody,
        }),
      });
      if (res.ok) {
        setNewPostTitle("");
        setNewPostBody("");
        setBanner("Discussion post published to the community!");
        fetchPosts();
      }
    } finally {
      setPosting(false);
    }
  };

  const handleAddComment = async (postId: number) => {
    const text = (commentInputs[postId] || "").trim();
    if (!text) return;
    const res = await fetch(`${API_BASE}/api/community/posts/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ authorName: userName, body: text }),
    });
    if (res.ok) {
      setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
      fetchPosts();
    }
  };

  const handleLike = async (postId: number) => {
    await fetch(`${API_BASE}/api/community/posts/${postId}/like`, { method: "POST" });
    fetchPosts();
  };

  const handleReport = async (postId: number) => {
    await fetch(`${API_BASE}/api/community/posts/${postId}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actorName: userName }),
    });
    setBanner("Post flagged for community moderator review.");
    fetchPosts();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-white border border-[#EADCE0] p-6 md:p-8">
        <span className="inline-block px-3 py-1 rounded-full bg-[#F7EBF0] text-[#8F4760] text-xs font-medium mb-2">
          {lang === "AM" ? "የተማሪ ማህበረሰቦች እና ውይይት" : "Student Communities • Safe Peer Circles"}
        </span>
        <h1 className="text-2xl font-bold text-[#35262C]">
          Discover Communities & Peer Discussions
        </h1>
        <p className="text-sm text-[#6B535C] mt-1 max-w-2xl">
          Join department study groups, freshman welcome circles, and campus safety networks moderated for female university students.
        </p>
      </div>

      {banner && (
        <div className="rounded-2xl bg-[#F7EBF0] border border-[#DFC4CE] px-4 py-3 text-xs font-medium text-[#7D3B52] flex items-center justify-between">
          <span>{banner}</span>
          <button onClick={() => setBanner("")} className="underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search communities by department, study group, or topic..."
          className="flex-1 rounded-2xl border border-[#EADCE0] bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-[#A85772]"
        />
        <div className="inline-flex rounded-full bg-[#F5ECEF] p-1 border border-[#EADCE0] self-start">
          {(["ALL", "FRESHMAN", "ACADEMIC", "SUPPORT"] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                categoryFilter === cat ? "bg-[#A85772] !text-white" : "text-[#6B535C]"
              }`}
            >
              {cat === "ALL" ? "All" : cat.charAt(0) + cat.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Community Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {communities.map((c) => (
          <div
            key={c.id}
            className="rounded-3xl bg-white border border-[#EADCE0] p-6 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FAF2F5] border border-[#E6CFD7] text-[11px] font-medium text-[#7D3B52]">
                  {c.category}
                </span>
                <span className="text-xs text-[#8C707A]">{c.member_count} members</span>
              </div>
              <h3 className="font-semibold text-base text-[#35262C]">{c.name}</h3>
              <p className="text-xs text-[#6B535C] mt-1 leading-relaxed">{c.description}</p>
            </div>

            <div className="pt-3 border-t border-[#F1E7EA] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelectedCommunityId(String(c.id))}
                className="text-xs font-semibold text-[#8F4760] hover:underline"
              >
                Filter Feed ({c.department}) →
              </button>
              <button
                type="button"
                onClick={() => handleToggleJoin(c)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                  c.is_member
                    ? "bg-[#F5E6EB] text-[#7D3B52] border border-[#DFC4CE]"
                    : "bg-[#A85772] hover:bg-[#914660] !text-white"
                }`}
              >
                {c.is_member ? "Joined ✓" : "Join Community"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Post Composer */}
      <form
        onSubmit={handleCreatePost}
        className="rounded-3xl bg-white border border-[#EADCE0] p-6 space-y-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#35262C]">Start a Community Discussion</h2>
          <select
            value={newPostCommunityId}
            onChange={(e) => setNewPostCommunityId(Number(e.target.value))}
            className="rounded-xl border border-[#E4D3D8] bg-[#FDFBFC] px-3 py-1.5 text-xs text-[#4A2C37]"
          >
            {communities.map((c) => (
              <option key={c.id} value={c.id}>
                Post in: {c.name}
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          required
          value={newPostTitle}
          onChange={(e) => setNewPostTitle(e.target.value)}
          placeholder="Discussion title (e.g., Looking for INSY-204 study group partners)..."
          className="w-full rounded-2xl border border-[#E4D3D8] bg-[#FDFBFC] px-4 py-2.5 text-sm focus:outline-none focus:border-[#A85772]"
        />
        <textarea
          required
          rows={2}
          value={newPostBody}
          onChange={(e) => setNewPostBody(e.target.value)}
          placeholder="Share a question, study resource, or helpful tip with your sisters..."
          className="w-full rounded-2xl border border-[#E4D3D8] bg-[#FDFBFC] p-3.5 text-sm focus:outline-none focus:border-[#A85772]"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={posting}
            className="px-5 py-2 rounded-full bg-[#A85772] hover:bg-[#914660] !text-white text-xs font-semibold transition"
          >
            {posting ? "Publishing..." : "Publish Post"}
          </button>
        </div>
      </form>

      {/* Discussion Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#35262C]">Community Discussions</h2>
          {selectedCommunityId !== "ALL" && (
            <button
              onClick={() => setSelectedCommunityId("ALL")}
              className="text-xs text-[#8F4760] underline"
            >
              Show all communities
            </button>
          )}
        </div>

        {posts.map((post) => (
          <div
            key={post.id}
            className="rounded-3xl bg-white border border-[#EADCE0] p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FAF2F5] text-[#7D3B52] text-[11px] font-medium">
                  {post.community_name}
                </span>
                <h3 className="font-semibold text-base text-[#35262C] mt-2">{post.title}</h3>
                <p className="text-[11px] text-[#8C707A] mt-0.5">
                  Posted by <strong className="text-[#4A2C37]">{post.author_name}</strong> ({post.author_badge})
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleLike(post.id)}
                  className="px-3 py-1 rounded-full bg-[#F7EBF0] text-[#7D3B52] text-xs font-semibold hover:bg-[#EED8E0]"
                >
                  ♡ {post.likes_count}
                </button>
                <button
                  type="button"
                  onClick={() => handleReport(post.id)}
                  className="px-2.5 py-1 rounded-full border border-[#EADCE0] text-[11px] text-[#8C707A] hover:text-rose-700"
                >
                  {post.is_reported ? "Flagged" : "Report"}
                </button>
              </div>
            </div>

            <p className="text-sm text-[#4A2C37] leading-relaxed">{post.body}</p>

            {/* Comments */}
            <div className="pt-3 border-t border-[#F1E7EA] space-y-2.5">
              {post.comments.map((cm) => (
                <div
                  key={cm.id}
                  className="rounded-2xl bg-[#FAF6F7] border border-[#EDE2E5] px-4 py-2.5 text-xs"
                >
                  <span className="font-semibold text-[#7D3B52]">{cm.author_name}: </span>
                  <span className="text-[#35262C]">{cm.body}</span>
                </div>
              ))}

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={commentInputs[post.id] || ""}
                  onChange={(e) =>
                    setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                  }
                  placeholder="Write a supportive reply..."
                  className="flex-1 rounded-full border border-[#E4D3D8] bg-[#FDFBFC] px-4 py-1.5 text-xs focus:outline-none focus:border-[#A85772]"
                />
                <button
                  type="button"
                  onClick={() => handleAddComment(post.id)}
                  className="px-4 py-1.5 rounded-full bg-[#6D4C57] !text-white text-xs font-semibold"
                >
                  Reply
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
