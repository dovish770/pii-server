import type { PrismaService } from '@infrastructure/prisma/prisma.service';

type DeleteManyDelegate = {
  deleteMany(args: { where: Record<string, unknown> }): Promise<unknown>;
};

type CleanupClient = {
  users: DeleteManyDelegate;
  cars: DeleteManyDelegate;
  carsRequests: DeleteManyDelegate;
  entryConfirmationRequest: DeleteManyDelegate;
};

export type CleanupIds = {
  userIds?: string[];
  carIds?: string[];
  carRequestIds?: string[];
  entryRequestIds?: string[];
};

export async function cleanupByIds(
  prisma: PrismaService,
  ids: CleanupIds,
): Promise<void> {
  const client = prisma as unknown as CleanupClient;
  const carRequestIds = unique(ids.carRequestIds);
  const entryRequestIds = unique(ids.entryRequestIds);
  const carIds = unique(ids.carIds);
  const userIds = unique(ids.userIds);

  if (carRequestIds.length > 0) {
    await client.carsRequests.deleteMany({
      where: { id: { in: carRequestIds } },
    });
  }

  if (entryRequestIds.length > 0) {
    await client.entryConfirmationRequest.deleteMany({
      where: { id: { in: entryRequestIds } },
    });
  }

  if (carIds.length > 0) {
    await client.cars.deleteMany({ where: { id: { in: carIds } } });
  }

  if (userIds.length > 0) {
    await client.users.deleteMany({ where: { id: { in: userIds } } });
  }
}

function unique(values: string[] | undefined): string[] {
  return [...new Set(values ?? [])];
}
