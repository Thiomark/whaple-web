import { Whaple } from 'whaple';

let whapleInstance: Whaple | null = null;

function getFirebaseConfig() {
  try {
    const configStr = process.env.FIREBASE_SERVICE_ACCOUNT;
    return configStr ? JSON.parse(configStr) : null;
  } catch (error) {
    console.error('Failed to parse Firebase config:', error);
    return null;
  }
}

export function getWhapleInstance(): Whaple {
  if (!whapleInstance) {
    console.log('🔧 Initializing Whaple SDK for Next.js...');
    
    whapleInstance = new Whaple({
      useDirectWhatsApp: true,
      firebaseConfig: getFirebaseConfig(),
      enableSmartRouting: true,
      debug: true,
      // For direct WhatsApp mode, we don't need a server URL
      whatsappServerUrl: process.env.WHATSAPP_SERVER_URL || 'http://localhost:3000',
      apiKey: process.env.API_KEY || '',
      healthCheckTimeout: 3000,
      queueTimeout: 30000,
      queueThreshold: 0,
      retryAttempts: 2,
      retryDelay: 1000
    });

    console.log('✅ Whaple SDK initialized for Next.js');
  }
  
  return whapleInstance;
}

// For routes that need to ensure WhatsApp connection
export async function ensureWhatsAppConnection(): Promise<Whaple> {
  const whaple = getWhapleInstance();
  
  try {
    // Try to connect to WhatsApp if not already connected
    await whaple.connectToWhatsApp();
  } catch (error) {
    console.warn('WhatsApp connection warning:', error);
    // Don't throw here - let individual routes handle connection issues
  }
  
  return whaple;
}