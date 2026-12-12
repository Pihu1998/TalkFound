import { NextResponse } from 'next/server';
import { createVoiceSession } from '../../../lib/voice-service.mjs';

export const dynamic = 'force-dynamic';

export async function POST() {
  const result = await createVoiceSession(process.env);
  if (!('signedUrl' in result)) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ signedUrl: result.signedUrl }, { status: 200 });
}
