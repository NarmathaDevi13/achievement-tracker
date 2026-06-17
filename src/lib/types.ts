import { z } from "zod";

export type AchievementType = 
  | "coding" 
  | "course" 
  | "internship" 
  | "internal_event" 
  | "external_event" 
  | "certificate"
  | "project";

export interface FileData {
  name: string;
  type: string;
  data: string; // Base64 data URI
}

export interface CodingData {
  platformName: string;
  problemsSolvedRating: string;
  profileLink?: string;
}

export interface CourseData {
  courseName: string;
  platformName: string;
  completionDate: string;
  certificateFile?: FileData;
}

export interface InternshipData {
  companyName: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
  offerLetter?: FileData;
  completionCertificate?: FileData;
}

export interface InternalEventData {
  eventName: string;
  department: string;
  date: string;
  position?: string;
  achievement: string;
}

export interface ExternalEventData {
  eventName: string;
  organizationName: string;
  date: string;
  position?: string;
  achievement: string;
}

export interface CertificateData {
  certificateName: string;
  issuingOrganization: string;
  date: string;
  certificateFile?: FileData;
}

export interface ProjectData {
  title: string;
  description: string;
  githubLink?: string;
}

export interface Achievement {
  id: string;
  type: AchievementType;
  data: any;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  bio: string;
  avatarUrl?: string;
}

export interface PortfolioData {
  profile: UserProfile;
  achievements: Achievement[];
}
