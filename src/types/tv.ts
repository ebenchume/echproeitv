export type VideoCategory =
  | 'Política'
  | 'Sociedade'
  | 'Economia'
  | 'Desporto'
  | 'Cultura'
  | 'Educação'
  | 'Saúde';

export type VideoPlatform = 'youtube' | 'facebook';

export type DayOfWeek =
  | 'Segunda'
  | 'Terça'
  | 'Quarta'
  | 'Quinta'
  | 'Sexta'
  | 'Sábado'
  | 'Domingo';

export type MessageType = 'Denúncia' | 'Sugestão' | 'Aviso' | 'Publicidade';

export type MessageStatus = 'novo' | 'lido' | 'arquivado';

export interface LiveState {
  isLive: boolean;
  activePlatform: VideoPlatform;
  youtubeUrl: string;
  facebookUrl: string;
  title: string;
  description: string;
  nextProgramTitle: string;
  nextProgramTime: string;
  nextProgramHost: string;
  updatedAt: string;
}

export interface VideoReport {
  id: string;
  title: string;
  description: string;
  category: VideoCategory;
  platform: VideoPlatform;
  url: string;
  thumbnailUrl: string;
  date: string;
  duration: string;
  featured: boolean;
  views: number;
  isSample: boolean;
  createdAt: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: VideoCategory;
  imageUrl: string;
  author: string;
  date: string;
  readTime: string;
  breaking: boolean;
  isSample: boolean;
  createdAt: string;
}

export interface ScheduleItem {
  id: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  programName: string;
  description: string;
  host: string;
  isSample: boolean;
}

export interface AdSlot {
  id: string;
  advertiserName: string;
  tagline: string;
  description: string;
  imageUrl: string;
  contactPhone: string;
  targetUrl: string;
  placement: 'banner' | 'lateral';
  active: boolean;
  impressions: number;
  clicks: number;
  isSample: boolean;
}

export interface PublicMessage {
  id: string;
  type: MessageType;
  name: string;
  phone: string;
  email: string;
  location: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

export interface VisitStats {
  totalVisits: number;
  todayVisits: number;
  dailyHistory: { date: string; count: number }[];
}

export interface PublicSiteData {
  live: LiveState;
  videos: VideoReport[];
  news: NewsArticle[];
  schedule: ScheduleItem[];
  ads: AdSlot[];
  stats: {
    totalVisits: number;
  };
}

export interface AdminAuthStatus {
  needsSetup: boolean;
  authenticated: boolean;
  email: string | null;
  managedByEnv: boolean;
}
