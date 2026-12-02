import { vi } from "vitest";

// A thenable fluent query double. Tests can inspect SQL-builder arguments.
export function supabaseQuery(result: unknown) {
  const promise = Promise.resolve(result);
  const query = {
    select: vi.fn(), eq: vi.fn(), order: vi.fn(), range: vi.fn(),
    maybeSingle: vi.fn(), single: vi.fn(), gte: vi.fn(), gt: vi.fn(), lte: vi.fn(), or: vi.fn(),
    update: vi.fn(), delete: vi.fn(),
    then: promise.then.bind(promise),
  };
  for (const method of [
    query.select, query.eq, query.order, query.range, query.maybeSingle,
    query.single, query.gte, query.gt, query.lte, query.or, query.update, query.delete,
  ]) method.mockReturnValue(query);
  return query;
}
