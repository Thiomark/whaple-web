import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminApiKey, createAuthResponse } from '@/lib/auth';
import { getWhapleInstance } from '@/lib/whaple';
import { trafficLogger } from '@/lib/trafficLogger';

export async function GET(req: NextRequest) {
  const authResult = authenticateAdminApiKey(req);
  if (!authResult.success) {
    return createAuthResponse(authResult);
  }

  try {
    const whaple = getWhapleInstance();
    const systemStatus = await whaple.getSystemStatus();
    const whatsappStatus = whaple.getWhatsAppConnectionStatus();
    const stats = trafficLogger.getStats();
    const recentTraffic = trafficLogger.getLogs(5);

    return NextResponse.json({
      title: "🔍 System Debug Status",
      server: {
        emoji: "🌍",
        platform: "Next.js",
        port: process.env.PORT || 3000,
        memory: process.memoryUsage(),
        timestamp: new Date().toISOString(),
      },
      whatsapp: {
        emoji: whatsappStatus?.isAuthenticated ? "🟢" : whatsappStatus?.isConnected ? "🟡" : "🔴",
        connected: whatsappStatus?.isConnected || false,
        authenticated: whatsappStatus?.isAuthenticated || false,
        connectionState: whatsappStatus?.connectionState || 'unknown',
        user: whatsappStatus?.userInfo,
        qrAvailable: !!whatsappStatus?.currentQR,
        lastQRTime: whatsappStatus?.lastQRTime,
        reconnectionInfo: {
          attempts: whatsappStatus?.reconnectAttempts || 0,
          maxAttempts: 5,
          isScheduled: false,
          isReconnecting: whatsappStatus?.isReconnecting || false,
        },
      },
      traffic: {
        emoji: "📊",
        totalRequests: stats.total,
        recentRequests: recentTraffic,
        summary: stats
      },
      systemStatus
    });

  } catch (error) {
    console.error('Debug status endpoint error:', error);
    return NextResponse.json(
      {
        error: 'Failed to get debug status',
        details: (error as Error).message,
      },
      { status: 500 }
    );
  }
}