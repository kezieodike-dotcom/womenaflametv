export interface Video {
  id: string;
  title: string;
  minister: string;
  category: string;
  youtubeId: string;
  thumbnailUrl?: string;
  description: string;
  duration: string;
  views: string;
  date: string;
}

export interface Event {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  endDate: string;
  location: string;
  description: string;
  bannerUrl: string;
  isFree: boolean;
  price?: string;
  capacity: string;
}

export interface Blog {
  id: string;
  title: string;
  author: string;
  category: string;
  readTime: string;
  summary: string;
  content: string;
  likes: number;
  date: string;
}

export interface PrayerRequest {
  id: string;
  name: string;
  category: string;
  request: string;
  isAnonymous: boolean;
  date: string;
  amens: number;
  isPrayedFor: boolean;
}

export interface Testimony {
  id: string;
  name: string;
  title: string;
  content: string;
  date: string;
  likes: number;
}

export interface Subscriber {
  email: string;
  preferences: string[];
  date: string;
}

export interface Donation {
  id: string;
  name: string;
  email: string;
  amount: number;
  currency: string;
  channel: string;
  cause: string;
  status: string;
  date: string;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  phone: string;
  notes?: string;
  date: string;
}

export type TabType =
  | 'home'
  | 'about'
  | 'watch'
  | 'ministers'
  | 'events'
  | 'blog'
  | 'community'
  | 'partner'
  | 'contact'
  | 'admin';
