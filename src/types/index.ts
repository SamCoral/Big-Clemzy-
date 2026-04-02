export type UserRole = 'super_admin' | 'editor' | 'moderator' | 'fan';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: any;
}

export interface Track {
  id: string;
  title: string;
  coverUrl: string;
  spotifyUrl?: string;
  soundcloudUrl?: string;
  releaseDate: string;
  description?: string;
  createdAt: any;
}

export interface Video {
  id: string;
  title: string;
  thumbnailUrl: string;
  videoUrl: string; // YouTube/Vimeo link
  platform: 'youtube' | 'vimeo';
  releaseDate: string;
  createdAt: any;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  venue: string;
  ticketUrl?: string;
  isPast: boolean;
  coordinates?: {
    lat: number;
    lng: number;
  };
  createdAt: any;
}

export interface GalleryImage {
  id: string;
  url: string;
  caption?: string;
  createdAt: any;
}

export interface BookingInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'pending' | 'reviewed' | 'archived';
  createdAt: any;
}

export interface VisitorStat {
  id: string;
  timestamp: any;
  path: string;
  location?: {
    city?: string;
    country?: string;
    lat?: number;
    lng?: number;
  };
}
