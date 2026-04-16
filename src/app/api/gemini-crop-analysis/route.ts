import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { imageBase64, cropType } = body;

    if (!imageBase64 || !cropType) {
      return NextResponse.json(
        { error: 'imageBase64 and cropType are required' },
        { status: 400 }
      );
    }

    // Fetch recent feedback stats to improve AI responses
    let feedbackContext = '';
    try {
      const { data: feedbackData } = await supabase
        .from('analysis_feedback')
        .select('rating, comment')
        .order('created_at', { ascending: false })
        .limit(20);

      if (feedbackData && feedbackData.length > 0) {
        const avgRating = feedbackData.reduce((s, r) => s + r.rating, 0) / feedbackData.length;
        const lowRatingComments = feedbackData
          .filter((r) => r.rating <= 2 && r.comment?.trim())
          .map((r) => r.comment)
          .slice(0, 3);

        feedbackContext = `\n\nUser Feedback Context (use to improve accuracy):
- Average user satisfaction rating: ${avgRating.toFixed(1)}/5
- Total recent feedback entries: ${feedbackData.length}
${lowRatingComments.length > 0 ? `- Common complaints from low-rated responses:\n${lowRatingComments.map((c) => `  • ${c}`).join('\n')}` : ''}
Based on this feedback, ensure your response is highly accurate, specific, and actionable. If users complained about vague treatment advice, provide more specific dosages and product names.`;
      }
    } catch {
      // Feedback fetch failure should not block analysis
    }

    const systemPrompt = `You are an expert agricultural AI specializing in crop disease detection for Bangladeshi farmers. 
Analyze the provided crop image and return a JSON response with the following structure exactly:
{
  "disease": "Disease name in English",
  "diseasebn": "Disease name in Bengali",
  "confidence": <number 0-100>,
  "severity": "<low|medium|high|critical>",
  "severityPercent": <number 0-100>,
  "description": "Detailed description of the disease in Bengali (2-3 sentences)",
  "chemicalTreatment": "Chemical treatment recommendation in Bengali with dosage",
  "organicTreatment": "Organic/natural treatment recommendation in Bengali",
  "pesticide": "Specific pesticide name with brand in Bengali",
  "preventionTips": ["tip1 in Bengali", "tip2 in Bengali", "tip3 in Bengali"]
}

Severity classification:
- low: 0-25% affected area, early stage
- medium: 26-50% affected area, moderate infection
- high: 51-75% affected area, severe infection
- critical: 76-100% affected area, very severe/emergency

If the image does not show a diseased crop or is unclear, still provide your best analysis.
The crop type being analyzed is: ${cropType}
Return ONLY valid JSON, no markdown, no extra text.${feedbackContext}`;

    // Detect image format from data URI
    let imageFormat = 'image/jpeg';
    if (imageBase64.startsWith('data:image/png')) imageFormat = 'image/png';
    else if (imageBase64.startsWith('data:image/webp')) imageFormat = 'image/webp';
    else if (imageBase64.startsWith('data:image/gif')) imageFormat = 'image/gif';

    const messages = [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Please analyze this ${cropType} crop image for diseases. Provide detailed disease detection results.`,
          },
          {
            type: 'file',
            file: {
              file_data: imageBase64,
              filename: `crop-${cropType}.jpg`,
              format: imageFormat,
            },
          },
        ],
      },
    ];

    // Use the standard chat-completion API route for correct SDK parameter handling
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const chatResponse = await fetch(`${baseUrl}/api/ai/chat-completion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'GEMINI',
        model: 'gemini/gemini-2.5-flash',
        messages,
        stream: false,
        parameters: {
          temperature: 0.3,
          max_tokens: 2048,
        },
      }),
    });

    if (!chatResponse.ok) {
      const errData = await chatResponse.json();
      console.error('Gemini chat-completion error:', errData);
      return NextResponse.json(
        { error: errData?.error || errData?.details || 'Gemini analysis failed' },
        { status: chatResponse.status }
      );
    }

    const chatData = await chatResponse.json();
    const content = chatData?.choices?.[0]?.message?.content;

    if (!content) {
      console.error('No content in Gemini response:', chatData);
      return NextResponse.json({ error: 'No response from Gemini' }, { status: 500 });
    }

    // Parse JSON from response, stripping markdown code blocks if present
    let analysisData;
    try {
      const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      analysisData = JSON.parse(cleaned);
    } catch {
      console.error('Failed to parse Gemini response:', content);
      return NextResponse.json(
        { error: 'Failed to parse Gemini response', raw: content },
        { status: 500 }
      );
    }

    return NextResponse.json({ analysis: analysisData }, { status: 200 });
  } catch (error: any) {
    console.error('Gemini crop analysis error:', error);
    return NextResponse.json(
      { error: error?.message || 'Analysis failed' },
      { status: 500 }
    );
  }
}
