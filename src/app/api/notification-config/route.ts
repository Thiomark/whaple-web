import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdminApiKey, createAuthResponse } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const authResult = authenticateAdminApiKey(req);
  if (!authResult.success) {
    return createAuthResponse(authResult);
  }

  return NextResponse.json({
    adminNumber: process.env.ADMIN_PHONE_NUMBER || null,
    enabled: process.env.ENABLE_NOTIFICATIONS === 'true',
    configured: !!(process.env.ADMIN_PHONE_NUMBER && process.env.ENABLE_NOTIFICATIONS),
    instructions: {
      setup: [
        "1. Set ADMIN_PHONE_NUMBER=your_number_with_country_code (e.g., 1234567890)",
        "2. Set ENABLE_NOTIFICATIONS=true",
        "3. Restart the application",
        "4. Test with /api/test-notification"
      ],
      example: "ADMIN_PHONE_NUMBER=1234567890 ENABLE_NOTIFICATIONS=true"
    }
  });
}