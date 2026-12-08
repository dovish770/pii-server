export function expectNotFoundResponse(body: unknown): void {
  expect(body).toMatchObject({
    success: false,
    error: {
      code: expect.any(String),
      message: expect.any(String),
    },
  });
}

export function expectArrayContainingId(body: unknown, id: string): void {
  expect(Array.isArray(body)).toBe(true);
  expect(body).toEqual(
    expect.arrayContaining([expect.objectContaining({ id })]),
  );
}
