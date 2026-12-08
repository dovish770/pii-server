import { LOG_LEVELS, LOG_SOURCES } from "@constants/logger.constants";

export interface LogErrorPayload {
  timestamp: string;
  errorCode?: string;
  message?: string;
  file?: string;
  function?: string;
  line?: number;
  path?: string;
  method?: string;
}

export interface LogInfoPayload {
  success: boolean;
  timestamp: string;
  method: string;
  path: string;
  statusCode: number;
  latencyMs: number;
}

export type LogLevel = typeof LOG_LEVELS[keyof typeof LOG_LEVELS];

export type LogSource = typeof LOG_SOURCES[keyof typeof LOG_SOURCES];