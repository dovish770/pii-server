import { KEY_NAMES } from '@constants/general.constants';
import { Client } from '@elastic/elasticsearch';

export class ElasticTransport {
  constructor(
    private readonly client: Client,
    private readonly index: string,
  ) { }

  async send(payload: Record<string, unknown>) {
    const piiPayload = {
      source: KEY_NAMES.PII_SERVER,
      ...payload,
    };
    await this.client.index({
      index: this.index,
      document: piiPayload,
    });
  }
}
