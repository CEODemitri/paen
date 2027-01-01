export type Category = "tech" | "science" | "politics" | "culture" | "finance";

export type UserRole = "user" | "author" | "admin";
export type UserStatus = "approved" | "pending_approval" | "suspended";
export type SupporterTier = "free" | "supporter";
export type HighlightColor = "sage" | "amber" | "stone";

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
  bio?: string;
  avatarUrl?: string;
  institution?: string;
  createdAt: string;
  requestedRole?: UserRole;
  supporterTier?: SupporterTier;
  supporterAmount?: 1.99 | 2.99;
  supporterSince?: string;
}

export type ArticleStatus = "published" | "pending_review" | "draft";

export interface Article {
  id: string;
  title: string;
  subtitle: string;
  content: string;
  category: Category;
  author: string;
  authorId?: string;
  authorImage: string;
  authorBio: string;
  imageUrl: string;
  date: string;
  readTime: string;
  sources: string[];
  factChecked: boolean;
  objectivityRating: number;
  likes: number;
  status?: ArticleStatus;
  editorialNotes?: string;
  submittedAt?: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  category: Category;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  date: string;
  author: string;
}

export interface Comment {
  id: string;
  articleId: string;
  author: string;
  text: string;
  date: string;
  isSupporter?: boolean;
}

export interface Highlight {
  id: string;
  articleId: string;
  articleTitle: string;
  userId: string;
  quote: string;
  note?: string;
  color: HighlightColor;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  id: string;
  authorName: string;
  authorId: string;
  articleId?: string;
  articleTitle?: string;
  question: string;
  answer?: string;
  answeredAt?: string;
  status: "open" | "answered";
  isPublic: boolean;
  isPriority?: boolean;
  upvotes: number;
  upvotedBy: string[];
  createdAt: string;
}

export interface SupportTip {
  id: string;
  supporterName: string;
  userId?: string;
  amount: number;
  message?: string;
  createdAt: string;
}

export type ReadingTheme = "standard" | "high-contrast" | "editorial-sepia";
export type TextSize = "sm" | "base" | "lg" | "xl";

export type ShopCategory = "live-books" | "ebooks" | "merch" | "events";

export interface ShopItem {
  id: string;
  category: "live-books" | "ebooks" | "merch";
  title: string;
  subtitle: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  authorOrCreator?: string;
  format?: string;
  stockCount?: number;
  featured?: boolean;
  pagesOrSpecs?: string;
  tags: string[];
}

export interface ShopEvent {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  date: string;
  time: string;
  address: string;
  city: string;
  venueName: string;
  price: number;
  ticketsLeft: number;
  totalTickets: number;
  imageUrl: string;
  attractions: string[];
  speakers: { name: string; role: string; avatarUrl?: string }[];
  tags: string[];
}

export interface CartItem {
  id: string;
  type: "item" | "event";
  title: string;
  price: number;
  quantity: number;
  imageUrl: string;
  variant?: string;
}
