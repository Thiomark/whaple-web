import { NextRequest, NextResponse } from 'next/server';

export interface AuthResult {
  success: boolean;
  error?: string;
  message?: string;
}

export function authenticateApiKey(req: NextRequest): AuthResult {
  const apiKey = req.headers.get('x-api-key') || req.nextUrl.searchParams.get('apiKey');

  if (!apiKey) {
    return {
      success: false,
      error: "API key required",
      message: "Please provide API key in X-API-Key header or apiKey query parameter"
    };
  }

  if (apiKey !== process.env.API_KEY) {
    return {
      success: false,
      error: "Invalid API key",
      message: "The provided API key is not valid"
    };
  }

  return { success: true };
}

export function authenticateAdminApiKey(req: NextRequest): AuthResult {
  const apiKey = req.headers.get('x-api-key') || req.nextUrl.searchParams.get('apiKey');

  if (!apiKey) {
    return {
      success: false,
      error: "Admin API key required",
      message: "Please provide admin API key in X-API-Key header or apiKey query parameter"
    };
  }

  if (apiKey !== process.env.ADMIN_API_KEY && apiKey !== process.env.API_KEY) {
    return {
      success: false,
      error: "Invalid admin API key",
      message: "The provided API key does not have admin privileges"
    };
  }

  return { success: true };
}

export function createAuthResponse(authResult: AuthResult): NextResponse {
  return NextResponse.json(
    {
      error: authResult.error,
      message: authResult.message
    },
    { status: authResult.error === "API key required" || authResult.error === "Admin API key required" ? 401 : 403 }
  );
}