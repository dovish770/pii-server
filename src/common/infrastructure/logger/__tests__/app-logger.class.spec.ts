/// <reference types="jest" />
import { AppLogger } from '../app-logger.class';
import { ElasticTransport } from '../elasticTransport.class';
import { MESSAGES } from '@constants/general.constants';

describe('AppLogger', () => {
  let stdoutSpy: jest.SpyInstance;

  beforeEach(() => {
    stdoutSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
    AppLogger['elasticTransport'] = undefined;
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
    AppLogger['elasticTransport'] = undefined;
  });

  it('writes JSON lines to stdout for error', () => {
    AppLogger.error('something failed', {
      timestamp: new Date().toISOString(),
      path: '/test',
    });

    expect(stdoutSpy).toHaveBeenCalled();
    const calls = stdoutSpy.mock.calls as unknown as [string | Buffer][];
    const firstChunk = calls[0]?.[0];
    const line = String(firstChunk ?? '');
    const parsed = JSON.parse(line.trim()) as { level?: string; message?: string };
    expect(parsed.level).toBe('error');
    expect(parsed.message).toBe('something failed');
  });

  it('keeps id lists on a single line inside the pretty-printed log', () => {
    AppLogger.info('list', { userIds: ['a', 'b', 'c'] });

    const calls = stdoutSpy.mock.calls as unknown as [string | Buffer][];
    const output = String(calls[0]?.[0] ?? '');
    expect(output).toContain('"userIds": ["a","b","c"]');
  });

  it('registerElastic attaches transport; send failures are swallowed to stderr', async () => {
    const stderrSpy = jest
      .spyOn(process.stderr, 'write')
      .mockImplementation(() => true);

    const send = jest.fn().mockRejectedValue(new Error('elastic down'));
    const transport = { send } as unknown as ElasticTransport;

    AppLogger.registerElastic(transport);
    AppLogger.info('hello', { component: 'system' });

    await new Promise((r) => setImmediate(r));

    expect(send).toHaveBeenCalled();
    expect(stderrSpy).toHaveBeenCalled();
    const errCalls = stderrSpy.mock.calls as unknown as [string | Buffer][];
    const errChunk = errCalls[0]?.[0];
    const errLine = String(errChunk ?? '');
    expect(errLine).toContain(MESSAGES.LOGGING_INFRASTRUCTURE_TRANSPORT_FAILED);

    stderrSpy.mockRestore();
  });
});
