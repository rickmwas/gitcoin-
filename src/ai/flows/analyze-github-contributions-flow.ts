'use server';
/**
 * @fileOverview A Genkit flow for analyzing GitHub contributions to extract skills, complexity, and impact.
 *
 * - analyzeGitHubContributions - A function that analyzes GitHub contributions.
 * - AnalyzeGitHubContributionsInput - The input type for the analyzeGitHubContributions function.
 * - AnalyzeGitHubContributionsOutput - The return type for the analyzeGitHubContributions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const AnalyzeGitHubContributionsInputSchema = z.object({
  repoSummary: z.string().describe('A summary of the GitHub repository including its purpose, technologies, and structure.'),
  keyFileContents: z.array(
    z.object({
      fileName: z.string().describe('The name of a key file.'),
      content: z.string().describe('The content of the key file.'),
    })
  ).describe('An array of objects containing the names and contents of key files from the repository.'),
  recentCommitMessages: z.array(z.string()).describe('An array of recent commit messages from the repository.'),
});
export type AnalyzeGitHubContributionsInput = z.infer<typeof AnalyzeGitHubContributionsInputSchema>;

const AnalyzeGitHubContributionsOutputSchema = z.object({
  skills: z.array(z.string()).describe('A list of technical skills demonstrated in the repository (e.g., Node.js, Python, Machine Learning).'),
  complexityScore: z.number().int().min(0).max(100).describe('A score from 0-100 indicating the complexity of the contributions.'),
  impactScore: z.number().int().min(0).max(100).describe('A score from 0-100 indicating the impact of the contributions.'),
  contributionQuality: z.enum(["low", "medium", "high"]).describe("An assessment of the contribution quality, considering factors like commit messages, code structure, and potential value."),
});
export type AnalyzeGitHubContributionsOutput = z.infer<typeof AnalyzeGitHubContributionsOutputSchema>;

export async function analyzeGitHubContributions(input: AnalyzeGitHubContributionsInput): Promise<AnalyzeGitHubContributionsOutput> {
  return analyzeGitHubContributionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeGitHubContributionsPrompt',
  input: {schema: AnalyzeGitHubContributionsInputSchema},
  output: {schema: AnalyzeGitHubContributionsOutputSchema},
  prompt: `You are an expert software engineer and AI specialized in analyzing GitHub repositories and commits.
Your task is to identify the technical skills demonstrated, and generate a complexity and impact score for the contributions.
You must also analyze the quality of the contribution.

Analyze the provided GitHub repository information and recent commit messages. Based on this, output a JSON object containing:
- A list of 'skills' used (e.g., Node.js, Python, Machine Learning, React, TypeScript, AWS, Docker, etc.).
- A 'complexityScore' from 0-100, reflecting the technical difficulty and scope of the contributions.
- An 'impactScore' from 0-100, reflecting the significance and value of the contributions to the project and potentially to its users. Consider the project's popularity (inferred from summary) and whether it's a team or solo project.
- A 'contributionQuality' of "low", "medium", or "high". Evaluate the commit messages for clarity and descriptiveness. "feat: Implement wallet connection" is higher quality than "stuff". Also consider if commits appear to be spam or low-value.

Repository Summary:
{{{repoSummary}}}

Key File Contents:
{{#each keyFileContents}}
File: {{{fileName}}}
Content:
\`\`\`
{{{content}}}
\`\`\`

{{/each}}
Recent Commit Messages:
{{#each recentCommitMessages}}
- {{{this}}}
{{/each}}`
});

const analyzeGitHubContributionsFlow = ai.defineFlow(
  {
    name: 'analyzeGitHubContributionsFlow',
    inputSchema: AnalyzeGitHubContributionsInputSchema,
    outputSchema: AnalyzeGitHubContributionsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
