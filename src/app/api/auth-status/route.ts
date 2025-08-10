import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminApiKey, createAuthResponse } from '@/lib/auth';
import * as fs from 'fs';
import * as path from 'path';

export async function GET(req: NextRequest) {
  const authResult = authenticateAdminApiKey(req);
  if (!authResult.success) {
    return createAuthResponse(authResult);
  }

  try {
    const authDir = path.join(process.cwd(), "auth_info_baileys");
    const hasValidAuth = fs.existsSync(authDir) && fs.readdirSync(authDir).length > 0;

    return NextResponse.json({
      hasValidAuth,
      authMethod: "file-based",
      message: hasValidAuth
        ? "Valid authentication files found"
        : "No authentication files found",
    });

  } catch (error) {
    console.error('Auth status endpoint error:', error);
    return NextResponse.json(
      {
        error: "Failed to check auth status",
        details: (error as Error).message,
      },
      { status: 500 }
    );
  }
}