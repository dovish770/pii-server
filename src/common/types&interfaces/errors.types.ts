export interface ErrorDefinition {
  code: string;
  message: string;
  httpStatus: number;
  details?: Record<string, unknown>;
}

export interface BusinessErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface ParsedStackLocation {
  file?: string;
  function?: string;
  line?: number;
}

export interface UnifiedErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export type DriverError = {
  driverAdapterError?: {
    cause?: {
      constraint?: {
        fields?: string[];
      };
    };
  };
};