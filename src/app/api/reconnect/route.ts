import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminApiKey, createAuthResponse } from '@/lib/auth';
import { strictLimiter } from '@/lib/rateLimiter';
import { getWhapleInstance } from '@/lib/whaple';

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
    console.log("Manual reconnection requested via Next.js API");
    
    const whaple = getWhapleInstance();
    // Disconnect and reconnect to WhatsApp
    await whaple.disconnectFromWhatsApp();
    await whaple.connectToWhatsApp();
    
    return NextResponse.json({
      success: true,
      message: "Reconnection initiated. Check /api/status for updates.",
    });

  } catch (error) {
    console.error('Reconnect endpoint error:', error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to initiate reconnection",
        details: (error as Error).message,
      },
      { status: 500 }
    );
  }
}