import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  normalizeToCamelCase,
} from '@utils/case-keys.util';

@Injectable()
export class CamelCaseKeysInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((data: unknown) => normalizeToCamelCase(data)),
    );
  }
}
