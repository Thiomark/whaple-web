import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminApiKey, createAuthResponse } from '@/lib/auth';
import { strictLimiter } from '@/lib/rateLimiter';
import * as crypto from 'crypto';

export async function POST(req: NextRequest) {
  const authResult = authenticateAdminApiKey(req);
  if (!authResult.success) {
    return createAuthResponse(authResult);
  }

  const rateLimitResult = strictLimiter.check(req);
  if (!rateLimitResult.allowed) {
    return rateLimitResult.response!;
  }

  try {
    const newApiKey = `whatsapp_api_${crypto
      .randomBytes(16)
      .toString("hex")}_${Date.now()}`;

    return NextResponse.json({
      success: true,
      message: "New API key generated. Add this to your environment variables.",
      apiKey: newApiKey,
      note: "Save this key securely. It will not be shown again.",
      usage: "Set as API_KEY environment variable",
    });

  } catch (error) {
    console.error('Generate key endpoint error:', error);
    return NextResponse.json(
      {
        error: "Failed to generate API key",
        details: (error as Error).message,
      },
      { status: 500 }
    );
  }
}