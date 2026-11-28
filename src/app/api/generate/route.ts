import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { prompt, history, apiKey, model, endpoint } = await req.json();

    const usedApiKey = apiKey || process.env.OPENAI_API_KEY;
    const usedModel = model || 'gpt-4o-mini';
    const baseUrl = endpoint || 'https://api.openai.com/v1';

    if (!usedApiKey) {
      // Return a smart fallback simulation if no API key is provided
      const simulatedResponses = [
        "As I moved closer, the warmth of his skin radiated against mine, a steady anchor in the quiet room. Every breath he took felt synchronized with my own heartbeat, heightening the delicate anticipation humming beneath my fingertips.",
        "The gentle amber light cast soft shadows across the wall, framing the quiet intimacy of the moment. I paused, letting the silence speak volumes before my next action.",
        "A quiet shiver ran down my spine as his hand brushed against mine. The subtle shift in air felt charged with unspoken tension and deep, lingering affection."
      ];
      const randomResponse = simulatedResponses[Math.floor(Math.random() * simulatedResponses.length)];
      return NextResponse.json({ text: randomResponse });
    }

    const messages = [
      {
        role: 'system',
        content: 'You are an expert interactive fiction writer and fanfic generator. Continue the story in first person as requested, maintaining rich detail, dialogue, and expanding naturally without rushing ahead.'
      },
      ...(history || []).map((h: any) => ({
        role: h.type === 'prompt' ? 'user' : 'assistant',
        content: h.content
      })),
      { role: 'user', content: prompt || 'Continue the story.' }
    ];

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${usedApiKey}`
      },
      body: JSON.stringify({
        model: usedModel,
        messages,
        temperature: 0.8,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({ error: `API Error: ${errText}` }, { status: response.status });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || 'No response generated.';

    return NextResponse.json({ text });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
