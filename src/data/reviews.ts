export interface LSReview {
  id: string;
  title: string;
  subtitle?: string;
  summary: string;
  description?: string;
  category: string;
  coverImage?: string;
  videoUrl?: string;
  rating?: number;
  readTime?: string;
  author?: string;
  youtubeId?: string;
  date?: string;
  image?: string;
  [key: string]: any;
}

/**
 * @deprecated — All review data now comes from YouTube RSS/API and Supabase (managed via CMS).
 * This empty array is kept only to avoid breaking existing imports.
 * Use getReviews() from @/lib/data instead.
 */
export const MOCK_REVIEWS: LSReview[] = [];

/**
 * @deprecated — News articles should be managed via Supabase blog_posts table.
 */
export const MOCK_NEWS: LSReview[] = [];
