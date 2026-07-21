import {
  CatalogSchema,
  QuoteResponseSchema,
  type Catalog,
  type QuoteRequest,
  type QuoteResponse,
} from "@pergola/shared";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    let detail = "";
    try {
      detail = JSON.stringify(await res.json());
    } catch {
      /* ignore */
    }
    throw new Error(`API ${res.status} ${res.statusText} ${detail}`.trim());
  }
  return res.json();
}

/** Load the full option catalog, validated against the shared schema. */
export async function fetchCatalog(): Promise<Catalog> {
  return CatalogSchema.parse(await request("/catalog"));
}

/** Submit a quote request (create a lead). */
export async function submitQuote(body: QuoteRequest): Promise<QuoteResponse> {
  return QuoteResponseSchema.parse(
    await request("/quotes", { method: "POST", body: JSON.stringify(body) }),
  );
}
