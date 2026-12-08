import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { PrismaService } from '@infrastructure/prisma/prisma.service';
import { createE2eApp, closeE2eApp, type E2eAppContext } from './helpers/e2e-app';
import { cleanupByIds } from './helpers/cleanup';
import { withAuth } from './helpers/http';
import { expectArrayContainingId, expectNotFoundResponse } from './helpers/assertions';
import { makeCar } from './helpers/test-data';
import { toWireBody } from './helpers/wire-format';

describe('Cars E2E', () => {
  let context: E2eAppContext;
  let app: INestApplication;
  let prisma: PrismaService;

  const created = makeCar();
  const updated = makeCar();
  const cleanupIds = { carIds: [created.id] };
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

  it('runs the full car CRUD flow with camelCase wire format', async () => {
    const listBefore = await withAuth(
      request(app.getHttpServer()).get('/api/car'),
    ).expect(200);
    expect(Array.isArray(listBefore.body)).toBe(true);

    const createResponse = await withAuth(
      request(app.getHttpServer()).post('/api/car').send(createdWire),
    ).expect(201);
    expect(createResponse.body).toEqual(createdWire);
    expect(createResponse.body).not.toHaveProperty('vehicleNumberHash');

    const getCreatedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/car/${created.id}`),
    ).expect(200);
    expect(getCreatedResponse.body).toEqual(createdWire);

    const listAfterCreate = await withAuth(
      request(app.getHttpServer()).get('/api/car'),
    ).expect(200);
    expectArrayContainingId(listAfterCreate.body, created.id);

    const expectedUpdated = toWireBody({
      ...created,
      vehicle_number: updated.vehicle_number,
    });
    const updateResponse = await withAuth(
      request(app.getHttpServer())
        .patch(`/api/car/${created.id}`)
        .send(
          toWireBody({
            vehicle_number: updated.vehicle_number,
          }),
        ),
    ).expect(200);
    expect(updateResponse.body).toEqual(expectedUpdated);

    const getUpdatedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/car/${created.id}`),
    ).expect(200);
    expect(getUpdatedResponse.body).toEqual(expectedUpdated);

    const deleteResponse = await withAuth(
      request(app.getHttpServer()).delete(`/api/car/${created.id}`),
    ).expect(200);
    expect(deleteResponse.body).toEqual(expectedUpdated);

    const getDeletedResponse = await withAuth(
      request(app.getHttpServer()).get(`/api/car/${created.id}`),
    ).expect(404);
    expectNotFoundResponse(getDeletedResponse.body);
  });
});
