'use server';
/**
 * @fileOverview A Genkit flow for generating an NFT image for a GitHub contribution.
 *
 * - generateNftImage - A function that generates an image for an NFT badge.
 * - GenerateNftImageInput - The input type for the generateNftImage function.
 * - GenerateNftImageOutput - The return type for the generateNftImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateNftImageInputSchema = z.object({
  repoName: z.string().describe('The name of the GitHub repository.'),
  skills: z.array(z.string()).describe('A list of technical skills demonstrated.'),
  complexityScore: z.number().describe('The complexity score of the contribution.'),
  impactScore: z.number().describe('The impact score of the contribution.'),
});
export type GenerateNftImageInput = z.infer<typeof GenerateNftImageInputSchema>;

const GenerateNftImageOutputSchema = z.object({
  imageUrl: z.string().describe('The data URI of the generated image.'),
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
    const prompt = `Generate a visually stunning and abstract piece of digital art for an NFT badge. The badge represents a software development contribution to the project '${input.repoName}'.

The artwork should symbolize the following concepts:
- Key Skills: ${input.skills.join(', ')}
- Complexity Score: ${input.complexityScore}/100
- Impact Score: ${input.impactScore}/100

Create an abstract, futuristic, and professional design. It could incorporate geometric patterns, flowing lines of code, network graphs, or representations of data. The feeling should be one of innovation, achievement, and technical skill. Do not include any text in the image.`;

    const { media } = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: prompt,
    });
    
    if (!media.url) {
        throw new Error('Image generation failed.');
    }

    return { imageUrl: media.url };
  }
);
