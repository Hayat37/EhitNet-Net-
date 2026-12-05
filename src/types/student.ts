export type CommunityCategory =
  | "Academic"
  | "Technology"
  | "Mentorship"
  | "Personal Development"
  | "Campus Life"
  | "General Support";

export interface Student {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  studentId: string;
  university: string;
  department: string;
  yearOfStudy: string;
  interests: string[];
  avatarUrl?: string;
  bio: string;
  createdAt: string;
}

export interface CommunityMembership {
  id: string;
  studentId: string;
  communityId: string;
  joinedAt: string;
  status: "joined" | "pending";
}

export interface Community {
  id: string;
  name: string;
  description: string;
  category: CommunityCategory;
  imageUrl?: string;
  memberCount: number;
  visibility: "public" | "restricted";
  joined: boolean;
  rules: string[];
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface Post {
  id: string;
  communityId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  likeCount: number;
  liked: boolean;
  commentCount: number;
  comments: Comment[];
}

export interface Conversation {
  id: string;
  studentId: string;
  staffId: string;
  staffName: string;
  staffRole: string;
  createdAt: string;
  updatedAt: string;
  unreadCount: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  readAt?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: "message" | "community" | "admin" | "academic" | "mentorship" | "psychological";
  title: string;
  message: string;
  targetUrl: string;
  createdAt: string;
  readAt?: string;
}
