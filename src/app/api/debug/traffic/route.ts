import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminApiKey, createAuthResponse } from '@/lib/auth';
import { trafficLogger } from '@/lib/trafficLogger';

export async function GET(req: NextRequest) {
  const authResult = authenticateAdminApiKey(req);
  if (!authResult.success) {
    return createAuthResponse(authResult);
  }

  try {
    const limit = parseInt(req.nextUrl.searchParams.get('limit') || '20');
    const recentTraffic = trafficLogger.getLogs(limit);
    const stats = trafficLogger.getStats();

    return NextResponse.json({
      title: "📊 Recent Traffic Log",
      totalRequests: stats.total,
      showing: recentTraffic.length,
      requests: recentTraffic.map((entry) => ({
        ...entry,
        emoji: entry.statusCode < 300 ? "✅" : entry.statusCode < 400 ? "⚠️" : "❌",
      })),
      summary: {
        successful: stats.successful,
        warnings: stats.warnings,
        errors: stats.errors,
      },
    });

  } catch (error) {
    console.error('Debug traffic endpoint error:', error);
    return NextResponse.json(
      {
        error: 'Failed to get traffic information',
        details: (error as Error).message,
      },
      { status: 500 }
    );
  }
}