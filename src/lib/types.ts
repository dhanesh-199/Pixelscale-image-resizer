export type BlogCategory =
  | 'Resizing'
  | 'Compression'
  | 'Formats'
  | 'SEO & Speed'
  | 'Tutorials';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: BlogCategory;
  coverImage: string;
  altText: string;
  authorName: string;
  readTimeMinutes: number;
  metaTitle: string;
  metaDescription: string;
  published: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export type FaqCategory =
  | 'General'
  | 'Privacy'
  | 'Formats'
  | 'Performance'
  | 'Bulk Tools';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: FaqCategory;
  order: number;
  visible: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  createdAt: Date | null;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  supportEmail: string;
  gaMeasurementId: string;
  gscVerificationCode: string;
  adsEnabled: boolean;
  adsenseClientId: string;
  homeAdSlot: string;
  toolAdSlot: string;
  blogAdSlot: string;
}

export interface PageMetaItem {
  id: string;
  path: string;
  title: string;
  description: string;
  enabled: boolean;
}

export type AnalyticsEventType =
  | 'page_view'
  | 'image_upload'
  | 'resize_complete'
  | 'download_click';

export type DeviceCategory = 'desktop' | 'tablet' | 'mobile';

export interface AnalyticsEventRecord {
  id: string;
  eventType: AnalyticsEventType;
  toolId: string;
  deviceCategory: DeviceCategory;
  createdAt: Date | null;
}

export interface ToolDefinition {
  id: string;
  name: string;
  shortName: string;
  path: string;
  description: string;
  category: 'Core' | 'Convert' | 'Utility';
  defaultFormat?: 'image/jpeg' | 'image/png' | 'image/webp';
  metaTitle: string;
  metaDescription: string;
}
