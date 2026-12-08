import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { handleZodError } from '@utils/errors.util';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ZodSchema } from 'zod';

@Injectable()
export class ZodResponseInterceptor implements NestInterceptor {
  constructor(private readonly schema: ZodSchema) { }

  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((data) => {
        try {
          return this.schema.parse(data);
        } catch (error) {
          handleZodError(error);
        }
      }),
    );
  }
}