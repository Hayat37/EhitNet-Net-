"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { useStudent } from "@/lib/student/student-context";

export default function CommunityDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    communities,
    posts,
    toggleMembership,
    toggleLike,
    createPost,
    addComment,
    token,
  } = useStudent();
  const community = communities.find((item) => item.id === params.id);
  const [composerOpen, setComposerOpen] = useState(false);
  const [postContent, setPostContent] = useState("");
  const [postError, setPostError] = useState("");
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [reportPostId, setReportPostId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("Harassment or bullying");
  const [reportConfirmation, setReportConfirmation] = useState("");
  const [serverPosts, setServerPosts] = useState(posts.filter((post) => post.communityId === params.id));
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (!token || !params.id) return;
    let cancelled = false;
    const load = async () => {
      try {
        setServerError("");
        const rows = await api.get<Array<Record<string, unknown>>>(`/api/communities/${params.id}/posts`, token);
        const withComments = await Promise.all(rows.map(async (row) => {
          const commentRows = await api.get<Array<Record<string, unknown>>>(`/api/posts/${row.id}/comments`, token);
          return {
            id: String(row.id),
            communityId: String(row.community_id),
            authorId: String(row.author_id),
            authorName: String(row.author_name),
            content: String(row.content),
            createdAt: String(row.created_at),
            updatedAt: String(row.updated_at),
            likeCount: Number(row.like_count ?? 0),
            liked: Boolean(row.liked),
            commentCount: Number(row.comment_count ?? commentRows.length),
            comments: commentRows.map((comment) => ({
              id: String(comment.id),
              postId: String(comment.post_id),
              authorId: String(comment.author_id),
              authorName: String(comment.author_name),
              content: String(comment.content),
              createdAt: String(comment.created_at),
            })),
          };
        }));
        if (!cancelled) setServerPosts(withComments);
      } catch (caught) {
        if (!cancelled) setServerError(caught instanceof Error ? caught.message : "Could not load community discussions");
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [token, params.id]);

  if (!community) {
    return (
      <div className="rounded-2xl border border-[#EDE2E6] bg-white p-10 text-center">
        <p className="font-bold">Community not found</p>
        <Link href="/student/communities" className="mt-4 inline-block text-sm font-semibold text-[#4B2942]">Back to communities</Link>
      </div>
    );
  }

  const communityPosts = serverPosts.filter((post) => post.communityId === community.id);

  const submitPost = async () => {
    const content = postContent.trim();
    if (!content) {
      setPostError("Post content cannot be empty.");
      return;
    }
    if (content.length > 1000) {
      setPostError("Post content is limited to 1000 characters.");
      return;
    }
    await createPost(community.id, content);
    if (token) {
      try {
        const rows = await api.get<Array<Record<string, unknown>>>(`/api/communities/${community.id}/posts`, token);
        setServerPosts(rows.map((row) => ({
          id: String(row.id),
          communityId: String(row.community_id),
          authorId: String(row.author_id),
          authorName: String(row.author_name),
          content: String(row.content),
          createdAt: String(row.created_at),
          updatedAt: String(row.updated_at),
          likeCount: Number(row.like_count ?? 0),
          liked: Boolean(row.liked),
          commentCount: Number(row.comment_count ?? 0),
          comments: [],
        })));
      } catch {
        setServerError("The post was created, but the feed could not refresh.");
      }
    }
    setPostContent("");
    setPostError("");
    setComposerOpen(false);
  };

  const submitComment = async (postId: string) => {
    const content = (commentDrafts[postId] ?? "").trim();
    if (!content) return;
    await addComment(postId, content.slice(0, 500));
    if (token) {
      const commentRows = await api.get<Array<Record<string, unknown>>>(`/api/posts/${postId}/comments`, token);
      setServerPosts((current) => current.map((post) => post.id === postId ? {
        ...post,
        commentCount: commentRows.length,
        comments: commentRows.map((comment) => ({
          id: String(comment.id),
          postId: String(comment.post_id),
          authorId: String(comment.author_id),
          authorName: String(comment.author_name),
          content: String(comment.content),
          createdAt: String(comment.created_at),
        })),
      } : post));
    }
    setCommentDrafts((current) => ({ ...current, [postId]: "" }));
  };

  const submitReport = () => {
    setReportPostId(null);
    setReportConfirmation(`Report submitted locally for review: ${reportReason}. This frontend demo does not send it to administrators.`);
  };

  return (
    <div className="space-y-6">
      <Link href="/student/communities" className="text-sm font-semibold text-[#817780]">← Back to communities</Link>
      <section className="overflow-hidden rounded-2xl border border-[#EDE2E6] bg-white">
        <div className="h-32 bg-[#F8DDE5] p-6">
          <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-[#4B2942]">{community.category}</span>
        </div>
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <div>
            <h1 className="text-2xl font-bold text-[#343039]">{community.name}</h1>
            <p className="mt-2 max-w-2xl text-sm text-[#817780]">{community.description}</p>
            <p className="mt-3 text-xs text-[#817780]">{community.memberCount} members · {community.visibility === "public" ? "Public community" : "Restricted community"}</p>
          </div>
          {community.visibility === "restricted" ? (
            <button type="button" disabled className="rounded-xl border border-[#EDE2E6] px-5 py-2.5 text-sm font-semibold text-[#817780]">Approval required</button>
          ) : (
            <button type="button" onClick={() => toggleMembership(community.id)} className={`rounded-xl px-5 py-2.5 text-sm font-semibold ${community.joined ? "border border-[#EDE2E6] text-[#817780]" : "bg-[#4B2942] text-white"}`}>
              {community.joined ? "Leave community" : "Join community"}
            </button>
          )}
        </div>
      </section>

      {reportConfirmation ? (
        <div role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{reportConfirmation}</div>
      ) : null}
      {serverError ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#343039]">Discussions</h2>
            <button type="button" onClick={() => setComposerOpen(true)} className="rounded-xl bg-[#4B2942] px-4 py-2.5 text-sm font-semibold text-white">Create post</button>
          </div>
          {composerOpen ? (
            <div className="rounded-2xl border border-[#EDE2E6] bg-white p-5">
              <label className="text-sm font-semibold text-[#343039]">
                Your post
                <textarea value={postContent} maxLength={1000} onChange={(event) => setPostContent(event.target.value)} rows={4} className="mt-2 w-full resize-none rounded-xl border border-[#EDE2E6] px-4 py-3 font-normal focus:border-[#4B2942] focus:outline-none" />
              </label>
              {postError ? <p className="mt-2 text-sm text-red-600">{postError}</p> : null}
              <div className="mt-3 flex justify-end gap-2">
                <button type="button" onClick={() => { setComposerOpen(false); setPostContent(""); setPostError(""); }} className="rounded-xl border border-[#EDE2E6] px-4 py-2 text-sm font-semibold text-[#817780]">Cancel</button>
                <button type="button" onClick={submitPost} className="rounded-xl bg-[#4B2942] px-4 py-2 text-sm font-semibold text-white">Submit post</button>
              </div>
            </div>
          ) : null}

          {communityPosts.length === 0 ? (
            <div className="rounded-2xl border border-[#EDE2E6] bg-white p-10 text-center text-sm text-[#817780]">No discussions yet. Start the first post.</div>
          ) : communityPosts.map((post) => (
            <article key={post.id} className="rounded-2xl border border-[#EDE2E6] bg-white p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F8DDE5] text-xs font-bold text-[#4B2942]">{post.authorName.slice(0, 2)}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#343039]">{post.authorName}</p>
                    <time className="text-xs text-[#817780]">{new Date(post.createdAt).toLocaleString()}</time>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#343039]">{post.content}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F1E6EA] pt-4">
                <button type="button" onClick={() => toggleLike(post.id)} className={`rounded-lg px-3 py-2 text-xs font-semibold ${post.liked ? "bg-[#F8DDE5] text-[#4B2942]" : "border border-[#EDE2E6] text-[#817780]"}`}>{post.liked ? "Liked" : "Like"} · {post.likeCount}</button>
                <button type="button" onClick={() => setReportPostId(post.id)} className="ml-auto rounded-lg px-3 py-2 text-xs font-semibold text-[#817780] hover:bg-[#FFF2F5]">Report post</button>
              </div>
              {post.comments.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {post.comments.map((comment) => (
                    <div key={comment.id} className="rounded-xl bg-[#FFF9F6] px-4 py-3">
                      <div className="flex justify-between gap-2">
                        <p className="text-xs font-bold text-[#343039]">{comment.authorName}</p>
                        <time className="text-xs text-[#817780]">{new Date(comment.createdAt).toLocaleString()}</time>
                      </div>
                      <p className="mt-1 text-sm text-[#817780]">{comment.content}</p>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="mt-4 flex gap-2">
                <input
                  value={commentDrafts[post.id] ?? ""}
                  maxLength={500}
                  onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))}
                  placeholder="Write a comment..."
                  className="min-w-0 flex-1 rounded-xl border border-[#EDE2E6] px-3 py-2.5 text-sm focus:border-[#4B2942] focus:outline-none"
                />
                <button type="button" onClick={() => submitComment(post.id)} className="rounded-xl bg-[#F8DDE5] px-4 py-2.5 text-sm font-semibold text-[#4B2942]">Add</button>
              </div>
            </article>
          ))}
        </section>
        <aside className="h-fit rounded-2xl border border-[#EDE2E6] bg-white p-5">
          <h2 className="font-bold text-[#343039]">Community rules</h2>
          <ol className="mt-3 space-y-3">
            {community.rules.map((rule, index) => (
              <li key={rule} className="flex gap-3 text-sm text-[#817780]"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F8DDE5] text-xs font-bold text-[#4B2942]">{index + 1}</span>{rule}</li>
            ))}
          </ol>
        </aside>
      </div>

      {reportPostId ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#343039]/40 p-4" role="presentation">
          <div role="dialog" aria-modal="true" aria-labelledby="report-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="report-title" className="text-lg font-bold text-[#343039]">Report post</h2>
            <p className="mt-1 text-sm text-[#817780]">Choose the reason that best describes the concern.</p>
            <select value={reportReason} onChange={(event) => setReportReason(event.target.value)} className="mt-4 w-full rounded-xl border border-[#EDE2E6] px-4 py-3 text-sm focus:border-[#4B2942] focus:outline-none">
              {["Harassment or bullying", "Inappropriate content", "Spam", "Hate speech", "Other"].map((reason) => <option key={reason}>{reason}</option>)}
            </select>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setReportPostId(null)} className="rounded-xl border border-[#EDE2E6] px-4 py-2.5 text-sm font-semibold text-[#817780]">Cancel</button>
              <button type="button" onClick={submitReport} className="rounded-xl bg-[#4B2942] px-4 py-2.5 text-sm font-semibold text-white">Submit report</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
