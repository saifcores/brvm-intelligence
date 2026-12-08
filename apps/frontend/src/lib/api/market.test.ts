import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "./client";
import { getImport, listInstruments, listPrices, postImport } from "./market";

describe("market API client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("posts a CSV import as multipart FormData", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({
        id: "batch_1",
        fileName: "eod.csv",
        contentChecksum: "abc",
        status: "applied",
        acceptedCount: 1,
        rejectedCount: 0,
        importedAt: "2026-12-05T12:00:00.000Z",
        alreadyProcessed: false,
        dataSource: { code: "csv_eod", category: "imported" },
        issues: [],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const file = new File(
      ["symbol,session_date,close\nSNTS,2026-12-05,100\n"],
      "eod.csv",
      {
        type: "text/csv",
      },
    );
    const result = await postImport(file);

    expect(result.id).toBe("batch_1");
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/market\/imports$/);
    expect(init.method).toBe("POST");
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.body as FormData).get("file")).toBeInstanceOf(File);
  });

  it("lists instruments and prices with query params", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => [
          {
            id: "inst_1",
            symbol: "SNTS",
            name: "Sonatel",
            createdAt: "2026-01-01T00:00:00.000Z",
          },
        ],
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          instrument: { id: "inst_1", symbol: "SNTS", name: "Sonatel" },
          bars: [],
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    await expect(listInstruments()).resolves.toEqual([
      {
        id: "inst_1",
        symbol: "SNTS",
        name: "Sonatel",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
    ]);
    await expect(
      listPrices("inst_1", { from: "2026-01-01", to: "2026-12-31" }),
    ).resolves.toEqual({
      instrument: { id: "inst_1", symbol: "SNTS", name: "Sonatel" },
      bars: [],
    });

    expect(fetchMock.mock.calls[1]?.[0]).toContain(
      "/api/market/instruments/inst_1/prices?from=2026-01-01&to=2026-12-31",
    );
  });

  it("surfaces API errors with status and code", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          statusCode: 400,
          message: "En-tête CSV invalide",
          code: "IMPORT_FILE_REJECTED",
        }),
      }),
    );

    await expect(getImport("missing")).rejects.toMatchObject({
      name: "ApiError",
      status: 400,
      code: "IMPORT_FILE_REJECTED",
      message: "En-tête CSV invalide",
    } satisfies Partial<ApiError>);
  });
});
