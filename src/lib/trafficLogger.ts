interface TrafficEntry {
  method: string;
  url: string;
  statusCode: number;
  timestamp: number;
  userAgent?: string;
  ip?: string;
}

class TrafficLogger {
  private logs: TrafficEntry[] = [];
  private maxLogs = 1000; // Keep last 1000 entries

  log(entry: TrafficEntry) {
    this.logs.push(entry);
    
    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }
  }

  getLogs(limit?: number): TrafficEntry[] {
    const logs = limit ? this.logs.slice(-limit) : this.logs;
    return logs;
  }

  getStats() {
    return {
      total: this.logs.length,
      successful: this.logs.filter(r => r.statusCode < 300).length,
      warnings: this.logs.filter(r => r.statusCode >= 300 && r.statusCode < 400).length,
      errors: this.logs.filter(r => r.statusCode >= 400).length,
    };
  }
}

export const trafficLogger = new TrafficLogger();

export function logTraffic(req: Request, statusCode: number) {
  const url = new URL(req.url);
  
  trafficLogger.log({
    method: req.method,
    url: url.pathname + url.search,
    statusCode,
    timestamp: Date.now(),
    userAgent: req.headers.get('user-agent') || undefined,
    ip: req.headers.get('x-forwarded-for') || undefined
  });
}