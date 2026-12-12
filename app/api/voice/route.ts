import { NextResponse } from 'next/server';
import { createVoiceSession } from '../../../lib/voice-service.mjs';

export const dynamic = 'force-dynamic';

export async function POST() {
  // Read only the variables this route needs, at request time.
  const result = await createVoiceSession({
    ELEVENLABS_API_KEY: process.env.ELEVENLABS_API_KEY,
    ELEVENLABS_AGENT_ID: process.env.ELEVENLABS_AGENT_ID,
  });
  if (!('signedUrl' in result)) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ signedUrl: result.signedUrl }, { status: 200 });
}
