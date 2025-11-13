'use server';

/**
 * @fileOverview A travel recommendation AI agent.
 *
 * - personalizedTravelRecommendations - A function that provides personalized travel recommendations based on user preferences.
 * - PersonalizedTravelRecommendationsInput - The input type for the personalizedTravelRecommendations function.
 * - PersonalizedTravelRecommendationsOutput - The return type for the personalizedTravelRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedTravelRecommendationsInputSchema = z.object({
  tripType: z
    .string()
    .describe("The type of trip the user is looking for (e.g., adventure, relaxation, cultural experiences, or a mix)."),
  destinationType: z.string().describe("The preferred destination type (e.g., beach, city, mountains)."),
  budgetRange: z.string().describe("The budget range for the trip (e.g., low, medium, high)."),
  tripDuration: z.string().describe("The duration of the trip (e.g., 3 days, 1 week)."),
});
export type PersonalizedTravelRecommendationsInput = z.infer<typeof PersonalizedTravelRecommendationsInputSchema>;

const PersonalizedTravelRecommendationsOutputSchema = z.object({
  recommendations: z.array(
    z.object({
      destination: z.string().describe("The name of the recommended travel destination."),
      description: z.string().describe("A short description of the destination and its highlights."),
    })
  ).describe("A list of personalized travel recommendations."),
});
export type PersonalizedTravelRecommendationsOutput = z.infer<typeof PersonalizedTravelRecommendationsOutputSchema>;

export async function personalizedTravelRecommendations(input: PersonalizedTravelRecommendationsInput): Promise<PersonalizedTravelRecommendationsOutput> {
  return personalizedTravelRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedTravelRecommendationsPrompt',
  input: {schema: PersonalizedTravelRecommendationsInputSchema},
  output: {schema: PersonalizedTravelRecommendationsOutputSchema},
  prompt: `You are a travel expert providing personalized travel recommendations based on user preferences.

  Provide 2-3 travel suggestions based on the following criteria:

  Trip Type: {{{tripType}}}
  Destination Type: {{{destinationType}}}
  Budget Range: {{{budgetRange}}}
  Trip Duration: {{{tripDuration}}}

  Each recommendation should include the destination name and a short description highlighting its suitability based on the user's criteria.
  The suggestions should be returned as JSON in the format described in the output schema.`,
});

const personalizedTravelRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedTravelRecommendationsFlow',
    inputSchema: PersonalizedTravelRecommendationsInputSchema,
    outputSchema: PersonalizedTravelRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
