'use server';
/**
 * @fileOverview A Genkit flow that synthesizes student achievement data into professional summaries and a personal statement.
 *
 * - aiPortfolioNarrator - A function that generates professional summaries and a personal statement from student achievement data.
 * - AiPortfolioNarratorInput - The input type for the aiPortfolioNarrator function.
 * - AiPortfolioNarratorOutput - The return type for the aiPortfolioNarrator function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define individual achievement schemas
const InternshipSchema = z.object({
  companyName: z.string().describe('Name of the company where the internship was held.'),
  role: z.string().describe('The role or position held during the internship.'),
  startDate: z.string().describe('Start date of the internship (e.g., "Jan 2023").'),
  endDate: z.string().describe('End date of the internship (e.g., "Apr 2023").'),
  description: z.string().describe('Detailed description of responsibilities and achievements during the internship.'),
});

const InternalEventSchema = z.object({
  eventName: z.string().describe('Name of the internal event.'),
  department: z.string().describe('Department or group that organized the event.'),
  date: z.string().describe('Date of the event (e.g., "Oct 2023").'),
  position: z.string().optional().describe('Position held or role played in the event (optional).'),
  achievement: z.string().describe('Specific achievement or contribution at the event.'),
});

const ExternalEventSchema = z.object({
  eventName: z.string().describe('Name of the external event.'),
  organizationName: z.string().describe('Organization or college that hosted the event.'),
  date: z.string().describe('Date of the event (e.g., "Nov 2023").'),
  position: z.string().optional().describe('Position held or role played in the event (optional).'),
  achievement: z.string().describe('Specific achievement or contribution at the event.'),
});

const CodingPlatformSchema = z.object({
  platformName: z.string().describe('Name of the coding platform (e.g., LeetCode, CodeChef).'),
  problemsSolvedRating: z.string().describe('Number of problems solved or current rating on the platform.'),
  profileLink: z.string().url().optional().describe('Optional link to the user\'s profile on the platform.'),
});

const CourseSchema = z.object({
  courseName: z.string().describe('Name of the online course.'),
  platformName: z.string().describe('Platform where the course was completed (e.g., Coursera, Udemy).'),
  completionDate: z.string().describe('Date of course completion (e.g., "Dec 2022").'),
  certificateLink: z.string().url().optional().describe('Optional link to the course certificate.'),
});

const CertificateSchema = z.object({
  certificateName: z.string().describe('Name of the certificate.'),
  issuingOrganization: z.string().describe('Organization that issued the certificate.'),
  date: z.string().describe('Date the certificate was issued (e.g., "Jan 2024").'),
  certificateUrl: z.string().url().optional().describe('Optional URL to the certificate image or verification page.'),
});


const AiPortfolioNarratorInputSchema = z.object({
  studentName: z.string().describe('The name of the student for whom the portfolio is being generated.'),
  internships: z.array(InternshipSchema).optional().describe('A list of internships the student has completed.'),
  internalEvents: z.array(InternalEventSchema).optional().describe('A list of internal events the student has participated in.'),
  externalEvents: z.array(ExternalEventSchema).optional().describe('A list of external events the student has participated in.'),
  codingPlatforms: z.array(CodingPlatformSchema).optional().describe('A list of coding platforms the student is active on.'),
  courses: z.array(CourseSchema).optional().describe('A list of online courses the student has completed.'),
  certificates: z.array(CertificateSchema).optional().describe('A list of certificates the student has earned.'),
});
export type AiPortfolioNarratorInput = z.infer<typeof AiPortfolioNarratorInputSchema>;

const AiPortfolioNarratorOutputSchema = z.object({
  personalStatement: z.string().describe('A concise, professional personal statement summarizing the student\'s overall profile, aspirations, and key strengths.'),
  internshipSummaries: z.array(z.string()).describe('An array of concise summaries for each internship, highlighting key contributions and skills gained.'),
  eventSummaries: z.array(z.string()).describe('An array of concise summaries for each event (internal and external combined), highlighting participation and achievements.'),
  codingAchievementsSummary: z.string().describe('A summary of the student\'s coding platform achievements and skills.'),
  coursesSummary: z.string().describe('A summary of the student\'s completed online courses and learned skills.'),
  certificatesSummary: z.string().describe('A summary of the student\'s earned certificates and their relevance.'),
});
export type AiPortfolioNarratorOutput = z.infer<typeof AiPortfolioNarratorOutputSchema>;

export async function aiPortfolioNarrator(input: AiPortfolioNarratorInput): Promise<AiPortfolioNarratorOutput> {
  return aiPortfolioNarratorFlow(input);
}

const portfolioNarratorPrompt = ai.definePrompt({
  name: 'portfolioNarratorPrompt',
  input: {schema: AiPortfolioNarratorInputSchema},
  output: {schema: AiPortfolioNarratorOutputSchema},
  prompt: `You are an expert career advisor and professional writer. Your task is to synthesize the provided student achievement data into polished, industry-ready summaries and an overarching personal statement.\n\nFocus on impact, skills gained, and relevance to a professional profile. Keep all summaries concise and impactful.\n\nStudent Name: {{{studentName}}}\n\n---\nAchievement Data for Analysis:\n\nInternships:\n{{#if internships}}\n{{#each internships}}\n- Company: {{{companyName}}}, Role: {{{role}}}, Duration: {{{startDate}}} - {{{endDate}}}, Description: {{{description}}}\n{{/each}}\n{{else}}\nNo internships provided.\n{{/if}}\n\nInternal Events:\n{{#if internalEvents}}\n{{#each internalEvents}}\n- Event: {{{eventName}}}, Department: {{{department}}}, Date: {{{date}}}, Position: {{{position}}}, Achievement: {{{achievement}}}\n{{/each}}\n{{else}}\nNo internal events provided.\n{{/if}}\n\nExternal Events:\n{{#if externalEvents}}\n{{#each externalEvents}}\n- Event: {{{eventName}}}, Organization/College: {{{organizationName}}}, Date: {{{date}}}, Position: {{{position}}}, Achievement: {{{achievement}}}\n{{/each}}\n{{else}}\nNo external events provided.\n{{/if}}\n\nCoding Platforms:\n{{#if codingPlatforms}}\n{{#each codingPlatforms}}\n- Platform: {{{platformName}}}, Performance: {{{problemsSolvedRating}}}{{#if profileLink}}, Profile: {{{profileLink}}}{{/if}}\n{{/each}}\n{{else}}\nNo coding platform data provided.\n{{/if}}\n\nCourses:\n{{#if courses}}\n{{#each courses}}\n- Course: {{{courseName}}}, Platform: {{{platformName}}}, Completion: {{{completionDate}}}{{#if certificateLink}}, Certificate: {{{certificateLink}}}{{/if}}\n{{/each}}\n{{else}}\nNo course data provided.\n{{/if}}\n\nCertificates:\n{{#if certificates}}\n{{#each certificates}}\n- Certificate: {{{certificateName}}}, Issuing Organization: {{{issuingOrganization}}}, Date: {{{date}}}{{#if certificateUrl}}, URL: {{{certificateUrl}}}{{/if}}\n{{/each}}\n{{else}}\nNo certificate data provided.\n{{/if}}\n\n---\nOutput Generation Instructions:\nGenerate a JSON object with the following fields, based on the provided achievement data:\n\n1.  **personalStatement**: A compelling personal statement (approx. 4-6 sentences) that introduces {{{studentName}}}, highlights their overall ambition, key technical and soft skills, and connects their diverse achievements to future career goals.\n2.  **internshipSummaries**: An array of concise, 1-2 sentence summaries for each internship, focusing on the company, role, key responsibilities, and main accomplishments.\n3.  **eventSummaries**: An array of concise, 1-2 sentence summaries for ALL events (internal and external combined), highlighting participation, organization/department, and key achievements.\n4.  **codingAchievementsSummary**: A single paragraph (approx. 3-5 sentences) summarizing {{{studentName}}}'s coding platform achievements and acquired technical skills, mentioning platforms and performance.\n5.  **coursesSummary**: A single paragraph (approx. 3-5 sentences) summarizing {{{studentName}}}'s completed online courses and the key skills or knowledge gained, mentioning relevant platforms and completion dates.\n6.  **certificatesSummary**: A single paragraph (approx. 3-5 sentences) summarizing {{{studentName}}}'s earned certificates, highlighting the issuing organization, date, and their value.\n\nStrictly return a JSON object that adheres to the AiPortfolioNarratorOutputSchema.\n`
});

const aiPortfolioNarratorFlow = ai.defineFlow(
  {
    name: 'aiPortfolioNarratorFlow',
    inputSchema: AiPortfolioNarratorInputSchema,
    outputSchema: AiPortfolioNarratorOutputSchema,
  },
  async (input) => {
    const {output} = await portfolioNarratorPrompt(input);
    if (!output) {
      throw new Error("Failed to generate portfolio narration.");
    }
    return output;
  }
);
