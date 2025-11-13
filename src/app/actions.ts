'use server';

import {
  personalizedTravelRecommendations,
  type PersonalizedTravelRecommendationsInput,
} from '@/ai/flows/personalized-travel-recommendations';

export async function getTravelRecommendations(input: PersonalizedTravelRecommendationsInput) {
  try {
    const recommendations = await personalizedTravelRecommendations(input);
    return { success: true, data: recommendations };
  } catch (error) {
    console.error('Error getting travel recommendations:', error);
    return { success: false, error: 'Sorry, I had trouble finding recommendations. Please try again.' };
  }
}
