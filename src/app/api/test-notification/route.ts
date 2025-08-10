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
    const adminNumber = process.env.ADMIN_PHONE_NUMBER;
    const notificationsEnabled = process.env.ENABLE_NOTIFICATIONS === 'true';

    if (!adminNumber || !notificationsEnabled) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to send test notification",
          reason: "Check if ADMIN_PHONE_NUMBER and ENABLE_NOTIFICATIONS are configured",
          adminNumber: adminNumber || "Not configured",
          enabled: notificationsEnabled
        },
        { status: 400 }
      );
    }

    const whaple = getWhapleInstance();
    
    const result = await whaple.sendMessage(
      adminNumber, 
      "🧪 Test notification from Whaple Next.js API\n\nThis is a test message to verify that notifications are working correctly.\n\nTimestamp: " + new Date().toISOString(),
      {
        source: 'test-notification',
        endpoint: '/api/test-notification',
        timestamp: Date.now()
      }
    );

    return NextResponse.json({
      success: true,
      message: "Test notification sent successfully!",
      adminNumber: adminNumber,
      enabled: notificationsEnabled,
      messageId: result.messageId,
      method: result.method
    });

  } catch (error) {
    console.error('Test notification error:', error);
    return NextResponse.json(
      {
        success: false,
        message: "Error sending test notification",
        error: (error as Error).message,
        adminNumber: process.env.ADMIN_PHONE_NUMBER || "Not configured",
        enabled: process.env.ENABLE_NOTIFICATIONS === 'true'
      },
      { status: 500 }
    );
  }
}