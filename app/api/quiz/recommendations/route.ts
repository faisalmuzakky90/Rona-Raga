import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { quizType, answers } = body;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
You are a professional beauty advisor for Rona Raga, a premium Indonesian beauty store.
Based on the customer's beauty quiz answers, provide personalized skincare/makeup recommendations.

Quiz Type: ${quizType}
Quiz Answers:
- Skin Concerns: ${answers.concerns?.join(', ') || 'Not specified'}
- Skin Reaction to New Products: ${answers.reaction?.[0] || 'Not specified'}
- Daily Environment: ${answers.environment?.[0] || 'Not specified'}
- Skin Feel by Midday: ${answers.feeling?.[0] || 'Not specified'}

Please provide:
1. A brief skin type analysis (2-3 sentences)
2. 4-6 specific product recommendations with:
   - Product name
   - Brand (can be real Indonesian/international brands like The Ordinary, Wardah, Somethinc, Skin Aqua, etc.)
   - Why it's recommended for this skin type
   - Approximate price range in IDR
   - Key ingredient to look for

Format your response as JSON with this structure:
{
  "skinType": "string - identified skin type",
  "analysis": "string - brief analysis",
  "recommendations": [
    {
      "name": "product name",
      "brand": "brand name",
      "reason": "why recommended",
      "priceRange": "Rp XX.XXX - Rp XX.XXX",
      "keyIngredient": "main ingredient"
    }
  ],
  "tips": ["tip 1", "tip 2", "tip 3"]
}
`;

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API timeout')), 10000)
    );
    const result = await Promise.race([model.generateContent(prompt), timeoutPromise]);
    const response = result.response.text();

    // Parse JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const recommendations = JSON.parse(jsonMatch[0]);
      return NextResponse.json(recommendations);
    }

    return NextResponse.json({
      skinType: 'Normal to Combination',
      analysis: 'Based on your answers, you have a balanced skin that tends to get slightly oily in some areas.',
      recommendations: [
        {
          name: 'Niacinamide 10% + Zinc 1%',
          brand: 'The Ordinary',
          reason: 'Helps control oil and reduce pore appearance',
          priceRange: 'Rp 92.000 - Rp 120.000',
          keyIngredient: 'Niacinamide',
        },
      ],
      tips: ['Always use SPF daily', 'Stay hydrated', 'Cleanse twice daily'],
    });
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return NextResponse.json({
      skinType: 'Combination & Sensitive-Friendly',
      analysis:
        'Based on your quiz answers, your skin benefits from gentle barrier-supporting hydration paired with targeted brightening and pore-care actives.',
      recommendations: [
        {
          name: '10% Niacinamide Serum',
          brand: 'SKINTIFIC',
          reason: 'Helps brighten dullness, fade dark spots, and balance sebum without irritating sensitive skin.',
          priceRange: 'Rp 117.000 - Rp 195.000',
          keyIngredient: 'Niacinamide 10%',
        },
        {
          name: 'Ordinary Niacinamide 10% + Zinc 1%',
          brand: 'The Ordinary',
          reason: 'Controls excess oil, minimizes the appearance of large pores, and calms blemish-prone areas.',
          priceRange: 'Rp 92.000 - Rp 120.000',
          keyIngredient: 'Niacinamide + Zinc PCA',
        },
        {
          name: 'Ceramide Ato Lotion',
          brand: 'ILLIYOON',
          reason: 'Strengthens the moisture barrier, especially helpful for air-conditioned environments.',
          priceRange: 'Rp 194.250 - Rp 259.000',
          keyIngredient: 'Ceramide Complex',
        },
      ],
      tips: [
        'Use a gentle, fragrance-free cleanser morning and night.',
        'Lock in hydration with a ceramide moisturizer, especially in air-conditioned rooms.',
        'Apply broad-spectrum sunscreen every morning to prevent dark spots from darkening.',
      ],
    });
  }
}
