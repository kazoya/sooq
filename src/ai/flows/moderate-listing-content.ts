'use server';

/**
 * @fileOverview A content moderation AI agent for filtering inappropriate images and text from listings.
 *
 * - moderateListingContent - A function that handles the content moderation process.
 * - ModerateListingContentInput - The input type for the moderateListingContent function.
 * - ModerateListingContentOutput - The return type for the moderateListingContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ModerateListingContentInputSchema = z.object({
  title: z.string().describe('The title of the listing.'),
  description: z.string().describe('The description of the listing.'),
  imageUris: z
    .array(z.string())
    .describe(
      'An array of image URIs (data URIs) associated with the listing.  Each data URI must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
});
export type ModerateListingContentInput = z.infer<
  typeof ModerateListingContentInputSchema
>;

const ModerateListingContentOutputSchema = z.object({
  isSafe: z.boolean().describe('Whether the listing content is safe or not.'),
  reason: z
    .string()
    .optional()
    .describe('The reason why the listing content is not safe.'),
});
export type ModerateListingContentOutput = z.infer<
  typeof ModerateListingContentOutputSchema
>;

export async function moderateListingContent(
  input: ModerateListingContentInput
): Promise<ModerateListingContentOutput> {
  return moderateListingContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'moderateListingContentPrompt',
  input: {schema: ModerateListingContentInputSchema},
  output: {schema: ModerateListingContentOutputSchema},
  prompt: `You are an AI content moderation expert.

You will receive the title, description, and images of a listing. Your job is to determine if the content is safe and appropriate for the platform.

Title: {{{title}}}
Description: {{{description}}}
{{#each imageUris}}
Image: {{media url=this}}
{{/each}}

Respond with JSON. If the listing is not safe, explain why in the reason field.
`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
    ],
  },
});

const moderateListingContentFlow = ai.defineFlow(
  {
    name: 'moderateListingContentFlow',
    inputSchema: ModerateListingContentInputSchema,
    outputSchema: ModerateListingContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      return {
        isSafe: false,
        reason: 'Content moderation check failed to produce a valid response.',
      };
    }
    return output;
  }
);
