type LogLevel = "debug" | "info" | "warn" | "error"

interface LogEntry {
  level: LogLevel
  message: string
  timestamp: string
  metadata?: Record<string, any>
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === "development"

  private formatMessage(level: LogLevel, message: string, metadata?: Record<string, any>): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      metadata,
    }
  }

  private log(level: LogLevel, message: string, metadata?: Record<string, any>) {
    const entry = this.formatMessage(level, message, metadata)
    
    if (this.isDevelopment) {
      const color = {
        debug: "\x1b[36m", // cyan
        info: "\x1b[32m",   // green
        warn: "\x1b[33m",   // yellow
        error: "\x1b[31m",  // red
      }[level]
      
      console.log(
        `${color}[${entry.timestamp}] [${level.toUpperCase()}]\x1b[0m ${message}`,
        metadata ? metadata : ""
      )
    } else {
      // In production, you might want to send logs to a service
      // For now, we'll just log errors
      if (level === "error") {
        console.error(JSON.stringify(entry))
      }
    }
  }

  debug(message: string, metadata?: Record<string, any>) {
    this.log("debug", message, metadata)
  }

  info(message: string, metadata?: Record<string, any>) {
    this.log("info", message, metadata)
  }

  warn(message: string, metadata?: Record<string, any>) {
    this.log("warn", message, metadata)
  }

  error(message: string, error?: Error | unknown, metadata?: Record<string, any>) {
    const errorMetadata = {
      ...metadata,
      ...(error instanceof Error
        ? {
            errorName: error.name,
            errorMessage: error.message,
            errorStack: error.stack,
          }
        : { error: String(error) }),
    }
    this.log("error", message, errorMetadata)
  }
}

export const logger = new Logger()

// MCP-compatible logging hook
export function createLogHook(component: string) {
  return {
    debug: (message: string, data?: any) => logger.debug(`[${component}] ${message}`, data),
    info: (message: string, data?: any) => logger.info(`[${component}] ${message}`, data),
    warn: (message: string, data?: any) => logger.warn(`[${component}] ${message}`, data),
    error: (message: string, error?: any, data?: any) =>
      logger.error(`[${component}] ${message}`, error, data),
  }
}
