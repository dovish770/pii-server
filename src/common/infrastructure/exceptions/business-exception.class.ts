import { HttpException } from '@nestjs/common';
import type { BusinessErrorResponse, ErrorDefinition } from '@types&interfaces/errors.types';

export class BusinessException extends HttpException {
  constructor(errorDefinition: ErrorDefinition) {
    const responseBody: BusinessErrorResponse = {
      success: false,
      error: {
        code: errorDefinition.code,
        message: errorDefinition.message,
        details: errorDefinition.details,
      },
    };

    super(responseBody, errorDefinition.httpStatus);
  }
}

