import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { PrismaService } from '@infrastructure/prisma/prisma.service';
import { UNFOUND_REQUEST_REASON } from '@constants/modules/request-batch.constants';
import { createE2eApp, closeE2eApp, type E2eAppContext } from './helpers/e2e-app';
import { cleanupByIds } from './helpers/cleanup';
import { withAuth } from './helpers/http';
import { expectArrayContainingId, expectNotFoundResponse } from './helpers/assertions';
import { makeEntryRequest } from './helpers/test-data';
import { toWireBody } from './helpers/wire-format';

describe('EntryRequests E2E', () => {
  let context: E2eAppContext;
  let app: INestApplication;
  let prisma: PrismaService;

  const created = makeEntryRequest();
  const updated = makeEntryRequest();
  const cleanupIds = { entryRequestIds: [created.id] };
  const createdWire = toWireBody(created);

  beforeAll(async () => {
    context = await createE2eApp();
    app = context.app;
    prisma = context.prisma;
    await cleanupByIds(prisma, cleanupIds);
  });

  afterAll(async () => {
    await cleanupByIds(prisma, cleanupIds);
    await closeE2eApp(context);
  });

  it('runs the full entry confirmation request CRUD flow with camelCase wire format', async () => {
    const listBefore = await withAuth(
      request(app.getHttpServer()).get('/api/entry-request'),
    ).expect(200);
    expect(Array.isArray(listBefore.body)).toBe(true);

    const createResponse = await withAuth(
      request(app.getHttpServer()).post('/api/entry-request').send(createdWire),
    ).expect(201);
    expect(createResponse.body).toEqual(createdWire);

    const getCreatedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/entry-request/single/${created.id}`),
    ).expect(200);
    expect(getCreatedResponse.body).toEqual(createdWire);

    const listAfterCreate = await withAuth(
      request(app.getHttpServer()).get('/api/entry-request'),
    ).expect(200);
    expectArrayContainingId(listAfterCreate.body, created.id);

    const batchResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/entry-request/batch/${created.id}`),
    ).expect(200);
    expect(batchResponse.body).toEqual([createdWire]);

    const updateBody = {
      id_number: updated.id_number,
      confirmation_owner_phone: updated.confirmation_owner_phone,
      rank: updated.rank,
      escort_phone: updated.escort_phone,
    };
    const expectedUpdated = toWireBody({ ...created, ...updateBody });

    const updateResponse = await withAuth(
      request(app.getHttpServer())
        .patch(`/api/entry-request/${created.id}`)
        .send(toWireBody(updateBody)),
    ).expect(200);
    expect(updateResponse.body).toEqual(expectedUpdated);

    const getUpdatedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/entry-request/single/${created.id}`),
    ).expect(200);
    expect(getUpdatedResponse.body).toEqual(expectedUpdated);

    const deleteResponse = await withAuth(
      request(app.getHttpServer()).delete(`/api/entry-request/${created.id}`),
    ).expect(200);
    expect(deleteResponse.body).toEqual(expectedUpdated);

    const getDeletedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/entry-request/single/${created.id}`),
    ).expect(404);
    expectNotFoundResponse(getDeletedResponse.body);
  });

  it('rejects a create that is missing a required column', async () => {
    const incomplete = makeEntryRequest();
    const { id_number: _idNumber, ...withoutIdNumber } = incomplete;

    const response = await withAuth(
      request(app.getHttpServer())
        .post('/api/entry-request')
        .send(toWireBody(withoutIdNumber)),
    ).expect(400);
    expect(response.body).toMatchObject({ success: false });
  });

  it('reports per-id reasons for a mixed batch and 404 when nothing resolves', async () => {
    const stored = makeEntryRequest();
    await withAuth(
      request(app.getHttpServer())
        .post('/api/entry-request')
        .send(toWireBody(stored)),
    ).expect(201);

    try {
      const partial = await withAuth(
        request(app.getHttpServer()).get(
          `/api/entry-request/batch/${stored.id},bad@id,missing_id_0`,
        ),
      ).expect(200);
      expect(partial.body.found).toHaveLength(1);
      expect(partial.body.unfound).toEqual([
        { id: 'bad@id', reason: UNFOUND_REQUEST_REASON.INVALID_ID },
        { id: 'missing_id_0', reason: UNFOUND_REQUEST_REASON.NOT_FOUND },
      ]);

      const noneResolved = await withAuth(
        request(app.getHttpServer()).get('/api/entry-request/batch/missing_id_0'),
      ).expect(404);
      expectNotFoundResponse(noneResolved.body);
    } finally {
      await cleanupByIds(prisma, { entryRequestIds: [stored.id] });
    }
  });
});
