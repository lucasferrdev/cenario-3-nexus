import { afterEach, describe, expect, test, vi } from "vitest";
import { ApiError, getTasks } from "../src/services/api";

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("api.getTasks", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("omite o query param em Todas", async () => {
    const fetchMock = mockFetch(200, []);

    await getTasks("token-1");

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/tasks$/);
    expect(new Headers(options.headers).get("Authorization")).toBe(
      "Bearer token-1",
    );
  });

  test("envia completed=true para Concluídas", async () => {
    const fetchMock = mockFetch(200, []);

    await getTasks("token-1", true);

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/tasks\?completed=true$/);
  });

  test("envia completed=false para Pendentes", async () => {
    const fetchMock = mockFetch(200, []);

    await getTasks("token-1", false);

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/tasks\?completed=false$/);
  });

  test("propaga a mensagem de erro da API", async () => {
    mockFetch(400, { error: 'O filtro "completed" deve ser "true" ou "false"' });

    await expect(getTasks("token-1", true)).rejects.toEqual(
      new ApiError(400, 'O filtro "completed" deve ser "true" ou "false"'),
    );
  });
});
