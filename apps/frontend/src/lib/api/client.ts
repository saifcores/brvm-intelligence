export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly body: unknown;

  constructor(status: number, message: string, body?: unknown, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
    this.code = code;
  }
}

export function apiBaseUrl(): string {
  const base = (import.meta.env.VITE_API_URL as string | undefined) ?? "";
  return base.replace(/\/$/, "");
}

export function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${apiBaseUrl()}/api${normalized}`;
}

type RequestOptions = {
  method?: string;
  body?: BodyInit | null;
  headers?: HeadersInit;
  signal?: AbortSignal;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: options.method ?? "GET",
    body: options.body,
    headers: options.headers,
    signal: options.signal,
  });

  const contentType = response.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      (typeof (payload as { message: unknown }).message === "string" ||
        Array.isArray((payload as { message: unknown }).message))
        ? Array.isArray((payload as { message: unknown }).message)
          ? (payload as { message: string[] }).message.join("; ")
          : (payload as { message: string }).message
        : `La requête a échoué (${response.status})`;
    const code =
      typeof payload === "object" &&
      payload !== null &&
      "code" in payload &&
      typeof (payload as { code: unknown }).code === "string"
        ? (payload as { code: string }).code
        : undefined;
    throw new ApiError(response.status, message, payload, code);
  }

  return payload as T;
}
