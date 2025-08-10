import { NextRequest, NextResponse } from 'next/server';
import { authenticateApiKey, createAuthResponse } from '@/lib/auth';
import { getWhapleInstance } from '@/lib/whaple';

export async function GET(req: NextRequest) {
  const authResult = authenticateApiKey(req);
  if (!authResult.success) {
    return createAuthResponse(authResult);
  }

  try {
    const whaple = getWhapleInstance();
    
    // Get queue status
    let queueStatus;
    try {
      queueStatus = await whaple.getQueueStatus();
    } catch (queueError) {
      console.warn('Failed to get queue status:', queueError);
      queueStatus = { pendingMessages: 0, processingMessages: 0, totalMessages: 0 };
    }
    
    // For now, return basic status since WhatsApp connection might not be initialized yet
    const isConnected = false; // Will be true once WhatsApp is connected
    const isAuthenticated = false; // Will be true once authenticated
    
    return NextResponse.json({
      library: "Whaple SDK + Next.js",
      connected: isConnected,
      authenticated: isAuthenticated,
      user: null,
      status: isAuthenticated
        ? "ready"
        : isConnected
        ? "connecting"
        : "disconnected",
      reconnection: {
        attempts: 0,
        maxAttempts: 5,
        isScheduled: false,
      },
      qr: {
        available: false,
        generatedAt: null,
      },
      queue: {
        pending: queueStatus.pendingMessages || 0,
        processing: queueStatus.processingMessages || 0,
        total: queueStatus.totalMessages || 0,
        serverAlive: true,
        serverConnected: isConnected,
        lastServerSeen: Date.now(),
        error: null
      },
      sdk: {
        initialized: true,
        serverUrl: process.env.WHATSAPP_SERVER_URL || 'direct-connection',
        hasApiKey: !!process.env.API_KEY,
        hasFirebaseConfig: !!process.env.FIREBASE_SERVICE_ACCOUNT,
        error: null
      },
      timestamp: Date.now()
    });

  } catch (error) {
    console.error('Status endpoint error:', error);
    return NextResponse.json(
      {
        error: 'Failed to get status',
        details: (error as Error).message,
        timestamp: Date.now()
      },
      { status: 500 }
    );
  }
}