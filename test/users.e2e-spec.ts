import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { PrismaService } from '@infrastructure/prisma/prisma.service';
import { createE2eApp, closeE2eApp, type E2eAppContext } from './helpers/e2e-app';
import { cleanupByIds } from './helpers/cleanup';
import { withAuth } from './helpers/http';
import { expectArrayContainingId, expectNotFoundResponse } from './helpers/assertions';
import { UNFOUND_REQUEST_REASON } from '@constants/modules/request-batch.constants';
import { makeUser } from './helpers/test-data';
import { toWireBody } from './helpers/wire-format';

describe('Users E2E', () => {
  let context: E2eAppContext;
  let app: INestApplication;
  let prisma: PrismaService;

  const created = makeUser();
  const updated = makeUser();
  const cleanupIds = { userIds: [created.id] };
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

  it('runs the full user CRUD flow with camelCase wire format', async () => {
    const listBefore = await withAuth(
      request(app.getHttpServer()).get('/api/user'),
    ).expect(200);
    expect(Array.isArray(listBefore.body)).toBe(true);

    const createResponse = await withAuth(
      request(app.getHttpServer()).post('/api/user').send(createdWire),
    ).expect(201);
    expect(createResponse.body).toEqual(createdWire);
    expect(createResponse.body).not.toHaveProperty('phoneNumberHash');
    expect(createResponse.body).not.toHaveProperty('userNameHash');

    const getCreatedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/user/${created.id}`),
    ).expect(200);
    expect(getCreatedResponse.body).toEqual(createdWire);

    const listAfterCreate = await withAuth(
      request(app.getHttpServer()).get('/api/user'),
    ).expect(200);
    expectArrayContainingId(listAfterCreate.body, created.id);

    const batchResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/user/batch/${created.id}`),
    ).expect(200);
    expect(batchResponse.body).toEqual([createdWire]);

    const expectedUpdated = toWireBody({
      ...created,
      user_name: updated.user_name,
      phone_number: updated.phone_number,
    });
    const updateResponse = await withAuth(
      request(app.getHttpServer())
        .patch(`/api/user/${created.id}`)
        .send(
          toWireBody({
            user_name: updated.user_name,
            phone_number: updated.phone_number,
          }),
        ),
    ).expect(200);
    expect(updateResponse.body).toEqual(expectedUpdated);

    const getUpdatedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/user/${created.id}`),
    ).expect(200);
    expect(getUpdatedResponse.body).toEqual(expectedUpdated);

    const deleteResponse = await withAuth(
      request(app.getHttpServer()).delete(`/api/user/${created.id}`),
    ).expect(200);
    expect(deleteResponse.body).toEqual(expectedUpdated);

    const getDeletedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/user/${created.id}`),
    ).expect(404);
    expectNotFoundResponse(getDeletedResponse.body);
  });

  it('reports per-id reasons for a mixed batch and 404 when nothing resolves', async () => {
    const stored = makeUser();
    await withAuth(
      request(app.getHttpServer()).post('/api/user').send(toWireBody(stored)),
    ).expect(201);

    try {
      const partial = await withAuth(
        request(app.getHttpServer()).get(
          `/api/user/batch/${stored.id},missing_user_0`,
        ),
      ).expect(200);
      expect(partial.body.found).toEqual([toWireBody(stored)]);
      expect(partial.body.unfound).toEqual([
        { id: 'missing_user_0', reason: UNFOUND_REQUEST_REASON.NOT_FOUND },
      ]);

      const noneResolved = await withAuth(
        request(app.getHttpServer()).get('/api/user/batch/missing_user_0'),
      ).expect(404);
      expectNotFoundResponse(noneResolved.body);
    } finally {
      await cleanupByIds(prisma, { userIds: [stored.id] });
    }
  });
});
