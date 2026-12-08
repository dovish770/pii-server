import { Injectable, PipeTransform, } from '@nestjs/common';
import { handleZodError } from '@utils/errors.util';
import { ZodSchema } from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) { }

  transform(value: unknown) {
    try {
      const parsedValue = this.schema.parse(value);
      return parsedValue;
    } catch (error) {
      handleZodError(error);
    }
  }
}