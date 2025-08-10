import { NextRequest, NextResponse } from 'next/server';
import { authenticateApiKey, createAuthResponse } from '@/lib/auth';
import { strictLimiter } from '@/lib/rateLimiter';
import { getWhapleInstance } from '@/lib/whaple';

export async function POST(req: NextRequest) {
  const authResult = authenticateApiKey(req);
  if (!authResult.success) {
    return createAuthResponse(authResult);
  }

  const rateLimitResult = strictLimiter.check(req);
  if (!rateLimitResult.allowed) {
    return rateLimitResult.response!;
  }

  try {
    const { number, message, options = {} } = await req.json();

    if (!number || !message) {
      return NextResponse.json(
        { 
          error: "Number and message are required" 
        },
        { status: 400 }
      );
    }

    const whaple = getWhapleInstance();
    
    const result = await whaple.sendMessage(number, message, {
      source: 'nextjs-api',
      endpoint: '/api/send-message',
      timestamp: Date.now(),
      ...options
    });

    return NextResponse.json({
      success: true,
      library: "Whaple SDK + Next.js",
      message: "Message sent successfully",
      method: result.method,
      messageId: result.messageId,
      to: number,
      result: result
    });

  } catch (error) {
    console.error("Error sending message via SDK:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to send message",
        library: "Whaple SDK + Next.js", 
        details: (error as Error).message,
        timestamp: Date.now()
      },
      { status: 500 }
    );
  }
}