import { NextRequest, NextResponse } from 'next/server';

interface RateLimitStore {
  [key: string]: {
    count: number;
    windowStart: number;
  };
}

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  message: {
    error: string;
    retryAfter: string;
  };
}

class RateLimiter {
  private store: RateLimitStore = {};
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
    
    // Clean up old entries every 5 minutes
    setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000);
  }

  private getClientId(req: NextRequest): string {
    const forwarded = req.headers.get('x-forwarded-for');
    const realIP = req.headers.get('x-real-ip');
    const ip = forwarded ? forwarded.split(',')[0].trim() : realIP || 'unknown';
    return ip;
  }

  private cleanup(): void {
    const now = Date.now();
    for (const key in this.store) {
      if (now - this.store[key].windowStart > this.config.windowMs) {
        delete this.store[key];
      }
    }
  }

  check(req: NextRequest): { allowed: boolean; response?: NextResponse } {
    const clientId = this.getClientId(req);
    const now = Date.now();
    
    if (!this.store[clientId] || (now - this.store[clientId].windowStart) > this.config.windowMs) {
      this.store[clientId] = {
        count: 1,
        windowStart: now
      };
      return { allowed: true };
    }

    this.store[clientId].count++;

    if (this.store[clientId].count > this.config.maxRequests) {
      const response = NextResponse.json(this.config.message, { status: 429 });
      response.headers.set('X-RateLimit-Limit', this.config.maxRequests.toString());
      response.headers.set('X-RateLimit-Remaining', '0');
      response.headers.set('X-RateLimit-Reset', 
        Math.ceil((this.store[clientId].windowStart + this.config.windowMs) / 1000).toString()
      );
      return { allowed: false, response };
    }

    return { allowed: true };
  }
}

export const generalLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 100,
  message: {
    error: "Too many requests from this IP, please try again later.",
    retryAfter: "15 minutes",
  }
});

export const strictLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 20,
  message: {
    error: "Too many requests to this endpoint, please try again later.",
    retryAfter: "15 minutes",
  }
});

export function withRateLimit(limiter: RateLimiter) {
  return (req: NextRequest): { allowed: boolean; response?: NextResponse } => {
    return limiter.check(req);
  };
}