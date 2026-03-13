'use server';
/**
 * @fileOverview A Genkit flow for generating an NFT image for a GitHub contribution.
 *
 * - generateNftImage - A function that generates an image for an NFT badge.
 * - GenerateNftImageInput - The input type for the generateNftImage function.
 * - GenerateNftImageOutput - The return type for the generateNftImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const GenerateNftImageInputSchema = z.object({
  repoName: z.string().describe('The name of the GitHub repository.'),
  skills: z.array(z.string()).describe('A list of technical skills demonstrated.'),
  complexityScore: z.number().describe('The complexity score of the contribution.'),
  impactScore: z.number().describe('The impact score of the contribution.'),
});
export type GenerateNftImageInput = z.infer<typeof GenerateNftImageInputSchema>;

const GenerateNftImageOutputSchema = z.object({
  imageUrl: z.string().describe('The URL of the generated image.'),
});
export type GenerateNftImageOutput = z.infer<typeof GenerateNftImageOutputSchema>;

export async function generateNftImage(input: GenerateNftImageInput): Promise<GenerateNftImageOutput> {
  return generateNftImageFlow(input);
}

const generateNftImageFlow = ai.defineFlow(
  {
    name: 'generateNftImageFlow',
    inputSchema: GenerateNftImageInputSchema,
    outputSchema: GenerateNftImageOutputSchema,
  },
  async (input) => {
    // The previous model ('googleai/imagen-4.0-fast-generate-001') requires a paid plan.
    // Using a placeholder image service as a fallback to ensure functionality.
    const imageUrl = `https://picsum.photos/seed/${input.repoName}/300/300`;
    return { imageUrl };
  }
);
