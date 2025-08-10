import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminApiKey, createAuthResponse } from '@/lib/auth';
import { getWhapleInstance } from '@/lib/whaple';

export async function GET(req: NextRequest) {
  const authResult = authenticateAdminApiKey(req);
  if (!authResult.success) {
    return createAuthResponse(authResult);
  }

  try {
    const whaple = getWhapleInstance();
    
    const queueStatus = await whaple.getQueueStatus();
    const queueDetails = await whaple.getQueueDetails();
    
    return NextResponse.json({
      status: queueStatus,
      details: queueDetails,
      timestamp: Date.now()
    });

  } catch (error) {
    console.error('Queue endpoint error:', error);
    return NextResponse.json(
      {
        error: 'Failed to get queue information',
        details: (error as Error).message,
        timestamp: Date.now()
      },
      { status: 500 }
    );
  }
}