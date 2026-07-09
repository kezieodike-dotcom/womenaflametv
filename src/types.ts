export type TabType =
  | 'home'
  | 'about'
  | 'audio'
  | 'written'
  | 'ebooks'
  | 'podcasts'
  | 'quotes'
  | 'contact'
  | 'admin';

export interface Minister {
  id: string;
  name: string;
  title: string;
  image: string;
  bio: string;
  topics: string[];
}

export interface MusicMinister {
  id: string;
  name: string;
  genre: string;
  image: string;
  knownFor: string;
  youtube: string;
}

export interface AudioSermon {
  id: string;
  title: string;
  minister: string;
  topic: string;
  description: string;
  duration: string;
  date: string;
  audioUrl: string;
  artwork: string;
  plays: string;
}

export interface WrittenSermon {
  id: string;
  title: string;
  minister: string;
  topic: string;
  readTime: string;
  date: string;
  summary: string;
  scripture: string;
  content: string;
}

export interface Ebook {
  id: string;
  title: string;
  author: string;
  topic: string;
  pages: number;
  cover: string;
  description: string;
  fileUrl: string;
}

export interface Podcast {
  id: string;
  name: string;
  host: string;
  category: string;
  description: string;
  link: string;
  cover: string;
}

export interface Quote {
  id: string;
  text: string;
  author: string;
  reference?: string;
  theme: string;
  image?: string;
}

export interface FeaturedVideo {
  id: string;
  title: string;
  minister: string;
  youtubeId: string;
  url: string;
}

/** Anything the global player can play. */
export interface PlayableTrack {
  id: string;
  title: string;
  minister: string;
  audioUrl: string;
  artwork: string;
}
