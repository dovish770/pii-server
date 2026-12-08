import { KEY_NAMES, MESSAGES } from "@constants/general.constants";
import { LogInfoPayload, LogErrorPayload, LogLevel, LogSource } from "@types&interfaces/logger.types";
import { ElasticTransport } from "./elasticTransport.class";
import { LOG_LEVELS, LOG_SOURCES } from "@constants/logger.constants";
import { maskSensitive, stringifyForLog } from "@utils/logger.util";

export class AppLogger {
  private static elasticTransport?: ElasticTransport;

  static registerElastic(transport: ElasticTransport) {
    this.elasticTransport = transport;
  }

  private static write(
    level: LogLevel,
    message: string,
    source: LogSource,
    context: Record<string, unknown>,
  ): void {
    const baseTimestamp =
      (context[KEY_NAMES.TIMESTAMP] as string | undefined) ??
      new Date().toISOString();

    const payload = {
      level,
      source,
      timestamp: baseTimestamp,
      message,
      ...context,
    };

    process.stdout.write(
      stringifyForLog(payload) + '\n'
    );

    this.elasticTransport?.send(payload).catch((err: unknown) => {
      const error =
        err instanceof Error
          ? { name: err.name, message: err.message, stack: err.stack }
          : { message: String(err) };
      process.stderr.write(
        stringifyForLog({ message: MESSAGES.LOGGING_INFRASTRUCTURE_TRANSPORT_FAILED, error }) + '\n',
      );
    });
  }

  /**
   * HTTP transport-level info logs
   */
  static http(message: string, context: LogInfoPayload): void {
    this.write(
      LOG_LEVELS.INFO,
      message,
      LOG_SOURCES.HTTP,
      context as unknown as Record<string, unknown>,
    );
  }

  /**
   * System transport-level error logs
   */
  static error(message: string, context: LogErrorPayload): void {
    this.write(
      LOG_LEVELS.ERROR,
      message,
      LOG_SOURCES.SYSTEM,
      context as unknown as Record<string, unknown>,
    );
  }

  /**
  * Business/domain event logs
  */
  static event(eventName: string, context: Record<string, unknown>): void {
    const maskedContext = maskSensitive(context);
    this.write(
      LOG_LEVELS.INFO,
      eventName,
      LOG_SOURCES.BUSINESS,
      maskedContext,
    );
  }

  /**
 * Generic info (kept for compatibility)
 */
  static info(message: string, context: Record<string, unknown>): void {
    this.write(
      LOG_LEVELS.INFO,
      message,
      LOG_SOURCES.SYSTEM,
      context,
    );
  }
}
