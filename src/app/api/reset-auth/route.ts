import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminApiKey, createAuthResponse } from '@/lib/auth';
import { strictLimiter } from '@/lib/rateLimiter';
import { getWhapleInstance } from '@/lib/whaple';
import * as fs from 'fs';
import * as path from 'path';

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
    console.log("Auth reset requested via Next.js API - will require QR scan");

    const whaple = getWhapleInstance();
    // Disconnect from WhatsApp first
    await whaple.disconnectFromWhatsApp();

    const authDir = path.join(process.cwd(), "auth_info_baileys");
    if (fs.existsSync(authDir)) {
      fs.rmSync(authDir, { recursive: true, force: true });
      console.log("Cleared authentication data");
    }

    return NextResponse.json({
      success: true,
      message: "Authentication cleared. New QR code will be generated. Check /api/qr for the QR code.",
    });

  } catch (error) {
    console.error("Error during auth reset:", error);
    return NextResponse.json(
      {
        error: "Failed to reset authentication",
        details: (error as Error).message,
      },
      { status: 500 }
    );
  }
}