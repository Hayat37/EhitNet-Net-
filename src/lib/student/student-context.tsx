"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, ApiError } from "@/lib/api-client";
import type {
  Community,
  Conversation,
  Message,
  Notification,
  Post,
  Student,
} from "@/types/student";

type AuthUser = {
  id: number;
  full_name: string;
  email: string;
  role: "STUDENT" | "ACADEMIC_ADMIN" | "SAFEGUARD_ADMIN";
};

interface StudentContextValue {
  student: Student;
  communities: Community[];
  posts: Post[];
  notifications: Notification[];
  conversations: Conversation[];
  messages: Message[];
  authUser: AuthUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAll: () => Promise<void>;
  updateStudent: (student: Student) => Promise<void>;
  toggleMembership: (communityId: string) => Promise<boolean>;
  toggleLike: (postId: string) => Promise<void>;
  createPost: (communityId: string, content: string) => Promise<void>;
  addComment: (postId: string, content: string) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  sendMessage: (conversationId: string, content: string) => Promise<void>;
  markConversationRead: (conversationId: string) => Promise<void>;
}

const StudentContext = createContext<StudentContextValue | null>(null);
const TOKEN_KEY = "ehetnet.auth.token";

const emptyStudent: Student = {
  id: "",
  fullName: "",
  email: "",
  phone: "",
  studentId: "",
  university: "",
  department: "",
  yearOfStudy: "",
  interests: [],
  bio: "",
  createdAt: "",
};

function toStudent(row: Record<string, unknown>): Student {
  return {
    id: String(row.id ?? ""),
    fullName: String(row.full_name ?? row.fullName ?? ""),
    email: String(row.email ?? ""),
    phone: String(row.phone_number ?? row.phone ?? ""),
    studentId: String(row.student_id ?? row.studentId ?? ""),
    university: String(row.university ?? "Northbridge University"),
    department: String(row.department ?? ""),
    yearOfStudy: String(row.year_of_study ?? row.yearOfStudy ?? ""),
    interests: [],
    avatarUrl: row.profile_picture_url ? String(row.profile_picture_url) : undefined,
    bio: String(row.bio ?? ""),
    createdAt: String(row.created_at ?? ""),
  };
}

export function StudentProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [student, setStudent] = useState<Student>(emptyStudent);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshAll = useCallback(async () => {
    if (typeof window === "undefined") return;
    const storedToken = window.localStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const me = await api.get<{ user: AuthUser }>("/api/auth/me", storedToken);
      setAuthUser(me.user);
      setToken(storedToken);

      const profile = await api.get<Record<string, unknown>>("/api/students/me", storedToken);
      setStudent(toStudent(profile));

      const communityRows = await api.get<Array<Record<string, unknown>>>("/api/communities", storedToken);
      const mapped = await Promise.all(
        communityRows.map(async (row) => {
          let joined = false;
          let pending = false;
          try {
            const membership = await api.get<Record<string, unknown> | null>(
              `/api/communities/${row.id}/membership`,
              storedToken,
            );
            joined = membership?.status === "APPROVED";
            pending = membership?.status === "PENDING";
          } catch {
            joined = false;
          }
          return {
            id: String(row.id),
            name: String(row.name),
            description: String(row.description),
            category: String(row.category) as Community["category"],
            imageUrl: row.cover_image_url ? String(row.cover_image_url) : undefined,
            memberCount: Number(row.member_count ?? 0),
            visibility: row.is_private ? "restricted" : "public",
            joined,
            rules: pending
              ? ["Membership approval is pending.", "Respect community privacy and participation guidelines."]
              : ["Be respectful and inclusive.", "Protect private student information.", "Keep discussions constructive."],
          } as Community;
        }),
      );
      setCommunities(mapped);

      const joinedCommunities = mapped.filter((community) => community.joined);
      const postRows = (
        await Promise.all(
          joinedCommunities.map((community) =>
            api.get<Array<Record<string, unknown>>>(`/api/communities/${community.id}/posts`, storedToken),
          ),
        )
      ).flat();
      setPosts(postRows.map((row) => ({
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

      const notificationRows = await api.get<Array<Record<string, unknown>>>("/api/notifications", storedToken);
      setNotifications(notificationRows.map((row) => ({
        id: String(row.id),
        userId: String(row.user_id),
        type: String(row.notification_type).toLowerCase() === "message"
          ? "message"
          : String(row.notification_type).toLowerCase() === "community"
            ? "community"
            : "admin",
        title: String(row.title),
        message: String(row.message),
        targetUrl: "/student/dashboard",
        createdAt: String(row.created_at),
        readAt: row.is_read ? String(row.created_at) : undefined,
      })) as Notification[]);

      const conversationRows = await api.get<Array<Record<string, unknown>>>("/api/conversations", storedToken);
      setConversations(conversationRows.map((row) => {
        const participants = Array.isArray(row.participants) ? row.participants : [];
        const staff = participants.find((participant) => participant.role !== "STUDENT") as Record<string, unknown> | undefined;
        return {
          id: String(row.id),
          studentId: String(me.user.id),
          staffId: String(staff?.id ?? ""),
          staffName: String(staff?.fullName ?? "University Support"),
          staffRole: staff?.role === "SAFEGUARD_ADMIN" ? "Safeguarding Support" : "Academic Support",
          createdAt: String(row.created_at),
          updatedAt: String(row.updated_at),
          unreadCount: Number(row.unread_count ?? 0),
        };
      }));

      setError(null);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        window.localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setAuthUser(null);
      }
      setError(caught instanceof Error ? caught.message : "The backend could not be reached");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Session restoration intentionally initializes server-backed state after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshAll();
  }, [refreshAll]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.post<{ user: AuthUser; token: string }>("/api/auth/login", { email, password });
    window.localStorage.setItem(TOKEN_KEY, result.token);
    setToken(result.token);
    setAuthUser(result.user);
    await refreshAll();
  }, [refreshAll]);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    const result = await api.post<{ user: AuthUser; token: string }>("/api/auth/register", { fullName, email, password });
    window.localStorage.setItem(TOKEN_KEY, result.token);
    setToken(result.token);
    setAuthUser(result.user);
    await refreshAll();
  }, [refreshAll]);

  const logout = useCallback(async () => {
    if (token) {
      try {
        await api.post("/api/auth/logout", undefined, token);
      } catch {
        // Clear the local session even if the API is unavailable.
      }
    }
    window.localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setAuthUser(null);
    setStudent(emptyStudent);
    setCommunities([]);
    setPosts([]);
    setNotifications([]);
    setConversations([]);
    setMessages([]);
  }, [token]);

  const updateStudent = useCallback(async (updated: Student) => {
    if (!token) throw new ApiError("Authentication required", 401);
    const profile = await api.put<Record<string, unknown>>("/api/students/me", {
      studentId: updated.studentId,
      department: updated.department,
      yearOfStudy: updated.yearOfStudy,
      bio: updated.bio,
      phoneNumber: updated.phone,
      profilePictureUrl: updated.avatarUrl,
    }, token);
    setStudent(toStudent(profile));
  }, [token]);

  const toggleMembership = useCallback(async (communityId: string) => {
    if (!token) throw new ApiError("Authentication required", 401);
    const community = communities.find((item) => item.id === communityId);
    if (community?.joined) {
      await api.post(`/api/communities/${communityId}/leave`, undefined, token);
    } else {
      await api.post(`/api/communities/${communityId}/join`, undefined, token);
    }
    await refreshAll();
    return !community?.joined;
  }, [communities, refreshAll, token]);

  const toggleLike = useCallback(async (postId: string) => {
    if (!token) return;
    const post = posts.find((item) => item.id === postId);
    if (post?.liked) {
      await api.delete(`/api/posts/${postId}/like`, token);
      setPosts((current) => current.map((item) => item.id === postId ? { ...item, liked: false, likeCount: Math.max(0, item.likeCount - 1) } : item));
    } else {
      await api.post(`/api/posts/${postId}/like`, undefined, token);
      setPosts((current) => current.map((item) => item.id === postId ? { ...item, liked: true, likeCount: item.likeCount + 1 } : item));
    }
  }, [posts, token]);

  const createPost = useCallback(async (communityId: string, content: string) => {
    if (!token) throw new ApiError("Authentication required", 401);
    await api.post(`/api/communities/${communityId}/posts`, { content }, token);
    const rows = await api.get<Array<Record<string, unknown>>>(`/api/communities/${communityId}/posts`, token);
    setPosts(rows.map((row) => ({
      id: String(row.id),
      communityId: String(row.community_id),
      authorId: String(row.author_id),
      authorName: String(row.author_name),
      content: String(row.content),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
      likeCount: Number(row.like_count ?? 0),
      liked: false,
      commentCount: Number(row.comment_count ?? 0),
      comments: [],
    })));
  }, [token]);

  const addComment = useCallback(async (postId: string, content: string) => {
    if (!token) throw new ApiError("Authentication required", 401);
    await api.post(`/api/posts/${postId}/comments`, { content }, token);
  }, [token]);

  const deletePost = useCallback(async (postId: string) => {
    if (!token) throw new ApiError("Authentication required", 401);
    await api.delete(`/api/posts/${postId}`, token);
    setPosts((current) => current.filter((post) => post.id !== postId));
  }, [token]);

  const markNotificationRead = useCallback(async (notificationId: string) => {
    if (!token) return;
    await api.patch(`/api/notifications/${notificationId}/read`, undefined, token);
    setNotifications((current) => current.map((item) => item.id === notificationId ? { ...item, readAt: new Date().toISOString() } : item));
  }, [token]);

  const markAllNotificationsRead = useCallback(async () => {
    if (!token) return;
    await api.patch("/api/notifications/read-all", undefined, token);
    setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString() })));
  }, [token]);

  const sendMessage = useCallback(async (conversationId: string, content: string) => {
    if (!token) throw new ApiError("Authentication required", 401);
    await api.post(`/api/conversations/${conversationId}/messages`, { content }, token);
    await api.put(`/api/conversations/${conversationId}/read`, {}, token);
  }, [token]);

  const markConversationRead = useCallback(async (conversationId: string) => {
    if (!token) return;
    await api.put(`/api/conversations/${conversationId}/read`, {}, token);
  }, [token]);

  const value = useMemo(() => ({
    student, communities, posts, notifications, conversations, messages,
    authUser, token, loading, error,
    login, register, logout, refreshAll, updateStudent, toggleMembership,
    toggleLike, createPost, addComment, deletePost, markNotificationRead,
    markAllNotificationsRead, sendMessage, markConversationRead,
  }), [
    student, communities, posts, notifications, conversations, messages,
    authUser, token, loading, error,
    login, register, logout, refreshAll, updateStudent, toggleMembership,
    toggleLike, createPost, addComment, deletePost, markNotificationRead,
    markAllNotificationsRead, sendMessage, markConversationRead,
  ]);

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>;
}

export function useStudent() {
  const context = useContext(StudentContext);
  if (!context) throw new Error("useStudent must be used within StudentProvider");
  return context;
}
