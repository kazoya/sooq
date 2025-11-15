'use server';
/**
 * @fileOverview An AI flow for answering user questions about a listing with a voice response.
 *
 * - askAboutListing - A function that handles the question answering process.
 * - AskAboutListingInput - The input type for the askAboutListing function.
 * - AskAboutListingOutput - The return type for the askAboutListing function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const AskAboutListingInputSchema = z.object({
  question: z.string().describe('The user\'s question about the listing.'),
  listingTitle: z.string().describe('The title of the listing.'),
  listingDescription: z.string().describe('The description of the listing.'),
});
export type AskAboutListingInput = z.infer<typeof AskAboutListingInputSchema>;

const AskAboutListingOutputSchema = z.object({
  answer: z.string().describe('The text answer to the user\'s question.'),
  audioDataUri: z
    .string()
    .describe('The audio response as a data URI.'),
});
export type AskAboutListingOutput = z.infer<typeof AskAboutListingOutputSchema>;

export async function askAboutListing(
  input: AskAboutListingInput
): Promise<AskAboutListingOutput> {
  return askAboutListingFlow(input);
}

const textPrompt = ai.definePrompt({
  name: 'askAboutListingTextPrompt',
  input: {schema: AskAboutListingInputSchema},
  output: {schema: z.object({ answer: z.string() })},
  prompt: `You are a helpful assistant on a classifieds website. A user is asking a question about a listing.

Listing Title: {{{listingTitle}}}
Listing Description: {{{listingDescription}}}

User's Question: {{{question}}}

Based on the information provided, answer the user's question. Be concise and helpful.`,
});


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

const askAboutListingFlow = ai.defineFlow(
  {
    name: 'askAboutListingFlow',
    inputSchema: AskAboutListingInputSchema,
    outputSchema: AskAboutListingOutputSchema,
  },
  async input => {
    const { output: textOutput } = await textPrompt(input);
    if (!textOutput?.answer) {
        throw new Error('Could not generate a text answer.');
    }
    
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
      prompt: textOutput.answer,
    });

    if (!media) {
      throw new Error('No media returned from TTS model');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    
    const wavBase64 = await toWav(audioBuffer);
    
    return {
        answer: textOutput.answer,
        audioDataUri: 'data:audio/wav;base64,' + wavBase64,
    };
  }
);
