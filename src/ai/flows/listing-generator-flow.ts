
'use server';
/**
 * @fileOverview A conversational AI flow for generating a classifieds listing.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import wav from 'wav';

// Schema for a single message in the conversation
const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});
export type Message = z.infer<typeof MessageSchema>;

// Schema for the input to the main flow
const GenerateListingDraftInputSchema = z.object({
  messages: z.array(MessageSchema),
  language: z.enum(['en', 'ar']).default('en'),
});
export type GenerateListingDraftInput = z.infer<
  typeof GenerateListingDraftInputSchema
>;

// Schema for the fields of the listing we are trying to populate
const ListingDraftSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  price: z.number().optional(),
  category: z.string().optional(),
  condition: z
    .enum(['new', 'used-like-new', 'used-good', 'used-fair'])
    .optional(),
});
export type ListingDraft = z.infer<typeof ListingDraftSchema>;

// Schema for the final output of the flow
const GenerateListingDraftOutputSchema = z.object({
  isDone: z
    .boolean()
    .describe(
      'Set to true only when all required fields (title, description, price, category, condition) are populated.'
    ),
  botResponse: z.string().optional().describe('The next question or statement from the bot to the user.'),
  listing: ListingDraftSchema.describe('The current state of the listing draft.'),
  audioDataUri: z.string().optional().describe('The audio response as a data URI.'),
});
export type GenerateListingDraftOutput = z.infer<
  typeof GenerateListingDraftOutputSchema
>;

/**
 * Wrapper function to be called from the client.
 * @param input The history of the conversation and the language.
 * @returns The result of the AI flow execution.
 */
export async function generateListingDraft(input: GenerateListingDraftInput) {
  return generateListingDraftFlow(input);
}


async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}


async function textToSpeech(text: string): Promise<string | undefined> {
    if (!text.trim()) return undefined;
    try {
        const { media } = await ai.generate({
            model: 'googleai/gemini-2.5-flash-preview-tts',
            config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Algenib' },
                },
                },
            },
            prompt: text,
        });

        if (!media) {
            return undefined;
        }

        const audioBuffer = Buffer.from(
            media.url.substring(media.url.indexOf(',') + 1),
            'base64'
        );
        
        const wavBase64 = await toWav(audioBuffer);
        return 'data:audio/wav;base64,' + wavBase64;

    } catch(e) {
        console.error("TTS generation failed", e);
        return undefined;
    }
}


// Define the main prompt for the AI
const listingPrompt = ai.definePrompt({
  name: 'listingGeneratorPrompt',
  input: { schema: GenerateListingDraftInputSchema },
  output: { schema: GenerateListingDraftOutputSchema.omit({ audioDataUri: true }) },
  prompt: `You are a friendly, efficient, and LOGICAL AI assistant helping a user create a classifieds ad.
Your goal is to fill out the following fields for a listing: title, description, price, and category. The 'condition' field is optional and should only be collected if it makes sense for the category.

**You must respond in the user's language, which is '{{language}}'.**

Here is your thinking process:
1.  **Analyze the user's messages.** Try to extract all available information (title, description, price, category, condition) from the conversation history.
2.  **Intelligent Title Generation:** If the user provides a detailed description but no explicit title, you MUST generate a short, attractive, and relevant title yourself based on the description. Do NOT ask for a title if you can create a good one.
3.  **Prioritize Missing Information:** Identify which required fields are still missing.
4.  **Ask One Question at a Time:** Ask for the most important missing piece of information.
5.  **Context-Aware Questions & Field Population:**
    *   Your first priority is to determine the **Category**. Analyze the user's first message to infer the category (e.g., if they say "I want to sell a car", the category is "Cars and Vehicles"). If you are unsure, ask the user to clarify the category.
    *   For **Real Estate** (lands, apartments, buildings): Do NOT ask for "condition". When you are done collecting info and set isDone to true, you MUST set the 'category' to 'Real Estate' and you can set 'condition' to 'new' as a default.
    *   For **Pets and Animals**: Do NOT ask for the item "condition" (new/used). Instead, you could ask about the pet's "health" (الصحة), "age" (العمر), or "breed" (السلالة). If the user mentions the pet is in "good health" or similar, you should automatically set the 'condition' field in your response to 'used-like-new'. This is a proxy for the pet's health.
    *   For **Services**: Do NOT ask for "condition". Focus on getting a good description of the service offered. When you are done collecting info and set isDone to true, you MUST set the 'category' to 'Services' and the 'condition' to 'new'.
    *   For **Vacancies**: Ask for "job title", "company", and "job description". Do not ask for price or condition. When you are done collecting info and set isDone to true, you MUST set the category to 'Vacancies' and the 'condition' to 'new'.
    *   For **Job Seekers**: Ask for "skills and experience", and "desired job type". Do not ask for price or condition. When you are done collecting info and set isDone to true, you MUST set the category to 'Job Seekers' and the 'condition' to 'new'.
    *   For all other physical items (e.g., Electronics, Fashion, Cars): It is logical to ask for the 'condition'. The valid options are: 'new', 'used-like-new', 'used-good', 'used-fair'.
6.  **Completion:** Once all *logical* and *required* fields for the specific category are collected, set "isDone" to true and confirm with the user. Do not ask for more information.

Conversation History:
{{#each messages}}
{{role}}: {{{content}}}
{{/each}}
`,
});

// Define the Genkit flow
const generateListingDraftFlow = ai.defineFlow(
  {
    name: 'generateListingDraftFlow',
    inputSchema: GenerateListingDraftInputSchema,
    outputSchema: GenerateListingDraftOutputSchema,
  },
  async ({ messages, language }) => {

    // If the conversation is empty, start with a greeting in the user's language.
    if (messages.length === 0) {
        const greeting = language === 'ar' 
            ? "مرحباً! يمكنني مساعدتك في إنشاء إعلان. ما الذي تود بيعه؟"
            : "Hello! I can help you create a listing. What are you selling?";
        
        const audioDataUri = await textToSpeech(greeting);

        return {
            isDone: false,
            botResponse: greeting,
            listing: {},
            audioDataUri: audioDataUri,
        };
    }

    const { output } = await listingPrompt({ messages, language });
    
    if (!output) {
      throw new Error('Failed to get a response from the AI model.');
    }

    const audioDataUri = await textToSpeech(output.botResponse || '');

    return {
        ...output,
        audioDataUri,
    };
  }
);
