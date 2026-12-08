import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';
import { normalizeToSnakeCase } from '@utils/case-keys.util';

@Injectable()
export class SnakeCaseKeysPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    if (metadata.type === 'body' || metadata.type === 'query') {
      return normalizeToSnakeCase(value);
    }
    return value;
  }
}
