import type {
  Community,
  Conversation,
  Message,
  Notification,
  Post,
  Student,
} from "@/types/student";

export const demoStudent: Student = {
  id: "student-1",
  fullName: "Amina Yusuf",
  email: "amina.yusuf@university.edu",
  phone: "+1 555 014 208",
  studentId: "STU-DEMO-2048",
  university: "Northbridge University",
  department: "Computer Science",
  yearOfStudy: "2nd Year",
  interests: ["Cybersecurity", "Peer mentoring", "Campus events"],
  bio: "Computer Science student passionate about accessible technology and peer support.",
  createdAt: "2025-09-12T10:00:00.000Z",
};

export const demoCommunities: Community[] = [
  { id: "women-tech", name: "Women in Technology", description: "Build skills, share opportunities, and connect with women shaping technology.", category: "Technology", memberCount: 248, visibility: "public", joined: true, rules: ["Be respectful and inclusive.", "No sharing of private or identifying student information.", "Keep posts constructive and relevant."] },
  { id: "female-cs", name: "Female Computer Science Students", description: "A peer community for course support, projects, and career guidance.", category: "Academic", memberCount: 186, visibility: "public", joined: false, rules: ["Support peers without judgment.", "Credit work and resources.", "Avoid posting copyrighted solutions."] },
  { id: "academic-excellence", name: "Academic Excellence", description: "Study strategies, academic resources, and encouragement for every year.", category: "Academic", memberCount: 321, visibility: "public", joined: true, rules: ["Share verifiable academic resources.", "Do not distribute exam materials.", "Celebrate progress without pressure."] },
  { id: "freshman-circle", name: "Freshman Support Circle", description: "Navigate campus life and university systems with friendly peer support.", category: "General Support", memberCount: 412, visibility: "public", joined: false, rules: ["Protect each other's privacy.", "Escalate urgent concerns through official support channels.", "Keep advice kind and practical."] },
  { id: "women-leadership", name: "Women in Leadership", description: "Develop leadership confidence and learn from experienced student mentors.", category: "Mentorship", memberCount: 154, visibility: "restricted", joined: false, rules: ["Membership requires mentor approval.", "Use constructive, confidential dialogue.", "No unsolicited personal advice."] },
  { id: "campus-life", name: "Campus Life and Activities", description: "Discover campus events, clubs, and ways to participate.", category: "Campus Life", memberCount: 267, visibility: "public", joined: false, rules: ["Post accurate event details.", "Respect accessibility and inclusion.", "Keep event promotion relevant."] },
];

export const demoPosts: Post[] = [
  { id: "post-1", communityId: "women-tech", authorId: "student-2", authorName: "Nadia Rahman", content: "Does anyone have recommendations for a beginner-friendly cybersecurity workshop or study group?", createdAt: "2026-12-05T08:20:00.000Z", updatedAt: "2026-12-05T08:20:00.000Z", likeCount: 12, liked: false, commentCount: 2, comments: [
    { id: "comment-1", postId: "post-1", authorId: "student-3", authorName: "Lina Adeyemi", content: "The library is hosting one next Thursday. I can share the link!", createdAt: "2026-12-05T08:42:00.000Z" },
    { id: "comment-2", postId: "post-1", authorId: "student-1", authorName: "Amina Yusuf", content: "I'm interested too. Please include me.", createdAt: "2026-12-05T09:05:00.000Z" },
  ] },
  { id: "post-2", communityId: "academic-excellence", authorId: "student-4", authorName: "Sara Bello", content: "Reminder: the time-management workshop is in Room 204 at 3 PM. Bring one assignment you want to plan!", createdAt: "2026-12-04T15:30:00.000Z", updatedAt: "2026-12-04T15:30:00.000Z", likeCount: 8, liked: true, commentCount: 1, comments: [
    { id: "comment-3", postId: "post-2", authorId: "student-1", authorName: "Amina Yusuf", content: "Thank you for the reminder!", createdAt: "2026-12-04T16:10:00.000Z" },
  ] },
];

export const demoConversations: Conversation[] = [
  { id: "conversation-1", studentId: "student-1", staffId: "staff-1", staffName: "Dr. Maya Thompson", staffRole: "Student Support Officer", createdAt: "2026-12-02T10:00:00.000Z", updatedAt: "2026-12-05T09:10:00.000Z", unreadCount: 1 },
  { id: "conversation-2", studentId: "student-1", staffId: "staff-2", staffName: "University Advising Desk", staffRole: "Academic Support", createdAt: "2026-11-28T12:00:00.000Z", updatedAt: "2026-12-03T14:20:00.000Z", unreadCount: 0 },
];

export const demoMessages: Message[] = [
  { id: "message-1", conversationId: "conversation-1", senderId: "staff-1", content: "Hello Amina. You can use this conversation for non-emergency student support questions.", createdAt: "2026-12-04T14:30:00.000Z", readAt: "2026-12-04T14:35:00.000Z" },
  { id: "message-2", conversationId: "conversation-1", senderId: "student-1", content: "Thank you. I would like to ask about arranging a peer mentor.", createdAt: "2026-12-04T14:42:00.000Z", readAt: "2026-12-04T14:43:00.000Z" },
  { id: "message-3", conversationId: "conversation-1", senderId: "staff-1", content: "I have sent the mentoring request to the coordinator. You should hear back this week.", createdAt: "2026-12-05T09:10:00.000Z" },
];

export const demoNotifications: Notification[] = [
  { id: "notification-1", userId: "student-1", type: "message", title: "New support response", message: "Dr. Maya Thompson sent you a message.", targetUrl: "/student/messages/conversation-1", createdAt: "2026-12-05T09:10:00.000Z" },
  { id: "notification-2", userId: "student-1", type: "community", title: "New community discussion", message: "Nadia started a discussion in Women in Technology.", targetUrl: "/student/communities/women-tech", createdAt: "2026-12-05T08:20:00.000Z" },
  { id: "notification-3", userId: "student-1", type: "academic", title: "Academic case updated", message: "A new update is available for your case.", targetUrl: "/student/dashboard", createdAt: "2026-12-04T16:00:00.000Z", readAt: "2026-12-04T16:10:00.000Z" },
];
