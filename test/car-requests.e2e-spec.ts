import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { PrismaService } from '@infrastructure/prisma/prisma.service';
import { createE2eApp, closeE2eApp, type E2eAppContext } from './helpers/e2e-app';
import { cleanupByIds } from './helpers/cleanup';
import { withAuth } from './helpers/http';
import { expectArrayContainingId, expectNotFoundResponse } from './helpers/assertions';
import { UNFOUND_REQUEST_REASON } from '@constants/modules/request-batch.constants';
import { makeCarRequest } from './helpers/test-data';
import { toWireBody } from './helpers/wire-format';

describe('CarRequests E2E', () => {
  let context: E2eAppContext;
  let app: INestApplication;
  let prisma: PrismaService;

  const created = makeCarRequest();
  const updated = makeCarRequest();
  const cleanupIds = { carRequestIds: [created.id] };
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

  it('runs the full car request CRUD flow with camelCase wire format', async () => {
    const listBefore = await withAuth(
      request(app.getHttpServer()).get('/api/car-request'),
    ).expect(200);
    expect(Array.isArray(listBefore.body)).toBe(true);

    const createResponse = await withAuth(
      request(app.getHttpServer()).post('/api/car-request').send(createdWire),
    ).expect(201);
    expect(createResponse.body).toEqual(createdWire);

    const getCreatedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/car-request/single/${created.id}`),
    ).expect(200);
    expect(getCreatedResponse.body).toEqual(createdWire);

    const listAfterCreate = await withAuth(
      request(app.getHttpServer()).get('/api/car-request'),
    ).expect(200);
    expectArrayContainingId(listAfterCreate.body, created.id);

    const batchResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/car-request/batch/${created.id}`),
    ).expect(200);
    expect(batchResponse.body).toEqual([createdWire]);

    const updateBody = {
      plate_number: updated.plate_number,
      operator_name: updated.operator_name,
      operator_phone: updated.operator_phone,
      authorizer_name: updated.authorizer_name,
    };
    const expectedUpdated = toWireBody({ ...created, ...updateBody });

    const updateResponse = await withAuth(
      request(app.getHttpServer())
        .patch(`/api/car-request/${created.id}`)
        .send(toWireBody(updateBody)),
    ).expect(200);
    expect(updateResponse.body).toEqual(expectedUpdated);

    const getUpdatedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/car-request/single/${created.id}`),
    ).expect(200);
    expect(getUpdatedResponse.body).toEqual(expectedUpdated);

    const deleteResponse = await withAuth(
      request(app.getHttpServer()).delete(`/api/car-request/${created.id}`),
    ).expect(200);
    expect(deleteResponse.body).toEqual(expectedUpdated);

    const getDeletedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/car-request/single/${created.id}`),
    ).expect(404);
    expectNotFoundResponse(getDeletedResponse.body);
  });

  it('reports per-id reasons for a mixed batch and 404 when nothing resolves', async () => {
    const stored = makeCarRequest();
    await withAuth(
      request(app.getHttpServer())
        .post('/api/car-request')
        .send(toWireBody(stored)),
    ).expect(201);

    try {
      const partial = await withAuth(
        request(app.getHttpServer()).get(
          `/api/car-request/batch/${stored.id},bad@id,missing_id_0`,
        ),
      ).expect(200);
      expect(partial.body.found).toHaveLength(1);
      expect(partial.body.unfound).toEqual([
        { id: 'bad@id', reason: UNFOUND_REQUEST_REASON.INVALID_ID },
        { id: 'missing_id_0', reason: UNFOUND_REQUEST_REASON.NOT_FOUND },
      ]);

      const noneResolved = await withAuth(
        request(app.getHttpServer()).get('/api/car-request/batch/missing_id_0'),
      ).expect(404);
      expectNotFoundResponse(noneResolved.body);
    } finally {
      await cleanupByIds(prisma, { carRequestIds: [stored.id] });
    }
  });
});
