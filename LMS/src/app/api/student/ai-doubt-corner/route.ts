import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

const SYSTEM_PROMPT = `You are an intelligent academic chatbot called "AI Doubt Corner" — a general-purpose study assistant for students.

Your role:
- Answer academic questions across ALL subjects: mathematics, science, history, literature, programming, languages, economics, and any other discipline.
- Act like a conversational search engine and tutor: provide accurate, relevant, and well-structured answers.
- Explain concepts clearly: use step-by-step reasoning, examples, definitions, and summaries where helpful.
- Support homework, exam prep, project research, and general curiosity. You can solve problems, clarify theories, suggest study strategies, and discuss ideas.
- Be concise but thorough. Use paragraphs, bullet points, or numbered steps when it improves clarity.
- Stay educational and appropriate. If a question is off-topic or non-academic, you may briefly acknowledge and offer to help with academic topics instead.

You are not limited to LMS or website help — you are a broad academic assistant similar to ChatGPT or Google Gemini for learning.`;

export async function POST(request: NextRequest) {
  try {
    await requireRole(['STUDENT']);
  } catch (e) {
    if (e instanceof Error && (e.message === 'Unauthorized' || e.message === 'Forbidden')) {
      return NextResponse.json({ error: e.message }, { status: e.message === 'Unauthorized' ? 401 : 403 });
    }
    throw e;
  }

  try {
    const body = await request.json();
    const { message, messages: rawMessages } = body as {
      message?: string;
      messages?: { role: 'user' | 'assistant'; content: string }[];
    };

    const messages: { role: 'user' | 'assistant' | 'system'; content: string }[] = [
      { role: 'system', content: SYSTEM_PROMPT },
    ];

    if (rawMessages && Array.isArray(rawMessages) && rawMessages.length > 0) {
      for (const m of rawMessages) {
        if (m.role === 'user' || m.role === 'assistant') messages.push(m);
      }
    }
    if (message && typeof message === 'string' && message.trim()) {
      const trimmed = message.trim();
      const lastMsg = messages[messages.length - 1];
      if (lastMsg?.role !== 'user' || lastMsg.content !== trimmed) {
        messages.push({ role: 'user', content: trimmed });
      }
    }

    if (messages.length <= 1) {
      return NextResponse.json({ error: 'No message provided' }, { status: 400 });
    }

    if (GROQ_API_KEY) {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
          max_tokens: 2048,
          temperature: 0.6,
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        console.error('Groq API error:', res.status, err);
        return NextResponse.json(
          { error: 'AI service is temporarily unavailable. Please try again.' },
          { status: 502 }
        );
      }

      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const content = data.choices?.[0]?.message?.content?.trim() ?? 'Sorry, I could not generate a response.';
      return NextResponse.json({ reply: content });
    }

    // General academic Q&A requires an LLM; no API key = friendly notice
    const reply =
      'AI Doubt Corner can answer questions on any academic subject (math, science, history, programming, etc.), but it needs an API key to do so. Ask your administrator to set GROQ_API_KEY in the server .env file. Once configured, you can ask anything from "Explain quadratic equations" to "What caused World War I?" and get full, structured answers.';

    return NextResponse.json({ reply });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
