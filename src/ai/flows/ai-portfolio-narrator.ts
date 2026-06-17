'use server';
/**
 * @fileOverview A Genkit flow that synthesizes student achievement data into professional summaries and a personal statement.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InternshipSchema = z.object({
  companyName: z.string(),
  role: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  description: z.string(),
});

const ProjectSchema = z.object({
  title: z.string().describe('Title of the project.'),
  description: z.string().describe('Detailed description of the project, technologies used, and outcomes.'),
  githubLink: z.string().url().optional().describe('Optional GitHub repository link.'),
});

const InternalEventSchema = z.object({
  eventName: z.string(),
  department: z.string(),
  date: z.string(),
  position: z.string().optional(),
  achievement: z.string(),
});

const ExternalEventSchema = z.object({
  eventName: z.string(),
  organizationName: z.string(),
  date: z.string(),
  position: z.string().optional(),
  achievement: z.string(),
});

const CodingPlatformSchema = z.object({
  platformName: z.string(),
  problemsSolvedRating: z.string(),
});

const CourseSchema = z.object({
  courseName: z.string(),
  platformName: z.string(),
  completionDate: z.string(),
});

const CertificateSchema = z.object({
  certificateName: z.string(),
  issuingOrganization: z.string(),
  date: z.string(),
});

const AiPortfolioNarratorInputSchema = z.object({
  studentName: z.string(),
  internships: z.array(InternshipSchema).optional(),
  projects: z.array(ProjectSchema).optional().describe('A list of technical projects the student has built.'),
  internalEvents: z.array(InternalEventSchema).optional(),
  externalEvents: z.array(ExternalEventSchema).optional(),
  codingPlatforms: z.array(CodingPlatformSchema).optional(),
  courses: z.array(CourseSchema).optional(),
  certificates: z.array(CertificateSchema).optional(),
});
export type AiPortfolioNarratorInput = z.infer<typeof AiPortfolioNarratorInputSchema>;

const AiPortfolioNarratorOutputSchema = z.object({
  personalStatement: z.string(),
  internshipSummaries: z.array(z.string()),
  projectSummaries: z.array(z.string()).describe('An array of concise summaries for each project.'),
  eventSummaries: z.array(z.string()),
  codingAchievementsSummary: z.string(),
  coursesSummary: z.string(),
  certificatesSummary: z.string(),
});
export type AiPortfolioNarratorOutput = z.infer<typeof AiPortfolioNarratorOutputSchema>;

export async function aiPortfolioNarrator(input: AiPortfolioNarratorInput): Promise<AiPortfolioNarratorOutput> {
  return aiPortfolioNarratorFlow(input);
}

const portfolioNarratorPrompt = ai.definePrompt({
  name: 'portfolioNarratorPrompt',
  input: {schema: AiPortfolioNarratorInputSchema},
  output: {schema: AiPortfolioNarratorOutputSchema},
  prompt: `You are an expert career advisor. Synthesize the student's data into industry-ready summaries.

Student Name: {{{studentName}}}

Internships:
{{#each internships}}- {{{companyName}}}: {{{role}}} ({{{startDate}}} - {{{endDate}}}). {{{description}}}
{{/each}}

Projects:
{{#each projects}}- {{{title}}}: {{{description}}} (Github: {{{githubLink}}})
{{/each}}

Coding:
{{#each codingPlatforms}}- {{{platformName}}}: {{{problemsSolvedRating}}}
{{/each}}

Events:
{{#each internalEvents}}- {{{eventName}}} (Internal): {{{achievement}}}
{{/each}}
{{#each externalEvents}}- {{{eventName}}} (External): {{{achievement}}}
{{/each}}

Courses:
{{#each courses}}- {{{courseName}}} via {{{platformName}}}
{{/each}}

Certificates:
{{#each certificates}}- {{{certificateName}}} by {{{issuingOrganization}}}
{{/each}}

Instructions:
1. Generate a compelling personalStatement.
2. Generate internshipSummaries.
3. Generate projectSummaries (highlight technical depth and problem solving).
4. Combine all events into eventSummaries.
5. Summarize coding achievements.
6. Summarize courses and skills.
7. Summarize certificates.`
});

const aiPortfolioNarratorFlow = ai.defineFlow(
  {
    name: 'aiPortfolioNarratorFlow',
    inputSchema: AiPortfolioNarratorInputSchema,
    outputSchema: AiPortfolioNarratorOutputSchema,
  },
  async (input) => {
    const {output} = await portfolioNarratorPrompt(input);
    if (!output) throw new Error("Failed to generate narration.");
    return output;
  }
);
