import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminApiKey, createAuthResponse } from '@/lib/auth';
import { strictLimiter } from '@/lib/rateLimiter';
import { getWhapleInstance } from '@/lib/whaple';
import * as QRCode from 'qrcode';

export async function GET(req: NextRequest) {
  const authResult = authenticateAdminApiKey(req);
  if (!authResult.success) {
    return createAuthResponse(authResult);
  }

  const rateLimitResult = strictLimiter.check(req);
  if (!rateLimitResult.allowed) {
    return rateLimitResult.response!;
  }

  try {
    const whaple = getWhapleInstance();
    
    // Initialize WhatsApp connection to get QR code
    try {
      await whaple.connectToWhatsApp();
    } catch {
      console.log('WhatsApp connection in progress or already established');
    }
    
    const currentQR = whaple.getCurrentQR();

    if (!currentQR) {
      return NextResponse.json(
        {
          error: "No QR code available",
          message: "QR code is only available during authentication process",
        },
        { status: 404 }
      );
    }

    const qrImageUrl = await QRCode.toDataURL(currentQR);

    return NextResponse.json({
      qr: currentQR,
      qrImage: qrImageUrl,
      generatedAt: Date.now(),
      message: "Scan this QR code with WhatsApp to authenticate",
    });

  } catch (error) {
    console.error('QR endpoint error:', error);
    return NextResponse.json(
      { 
        error: "Failed to generate QR code image",
        details: (error as Error).message
      },
      { status: 500 }
    );
  }
}