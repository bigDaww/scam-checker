/**
 * Server-side calls to the Paddle Billing API.
 * Needs PADDLE_API_KEY. PADDLE_ENV=sandbox uses Paddle's test system.
 */

const baseUrl = () =>
  process.env.PADDLE_API_URL ||
  (process.env.PADDLE_ENV === "sandbox" ? "https://sandbox-api.paddle.com" : "https://api.paddle.com");

export function paddleConfigured(): boolean {
  return Boolean(process.env.PADDLE_API_KEY && process.env.NEXT_PUBLIC_PADDLE_PRICE_ID);
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${process.env.PADDLE_API_KEY}`,
      "content-type": "application/json",
      ...init?.headers,
    },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Paddle API ${path.split("/")[1]} returned ${res.status}`);
  const body = (await res.json()) as { data: T };
  return body.data;
}

export interface PaddleTransaction {
  id: string;
  status: string;
  subscription_id: string | null;
  customer_id: string | null;
  items: Array<{ price?: { id: string } | null; price_id?: string }>;
}

export interface PaddleSubscription {
  id: string;
  status: string;
  customer_id: string;
}

const idPattern = (prefix: string) => new RegExp(`^${prefix}_[a-z\\d]{26}$`);

export async function getTransaction(id: string): Promise<PaddleTransaction | null> {
  if (!idPattern("txn").test(id)) return null;
  return call<PaddleTransaction>(`/transactions/${id}`);
}

export async function getSubscription(id: string): Promise<PaddleSubscription | null> {
  if (!idPattern("sub").test(id)) return null;
  return call<PaddleSubscription>(`/subscriptions/${id}`);
}

/** Statuses that should keep the plan unlocked. past_due gives people time to fix a failed card. */
export function subscriptionActive(status: string): boolean {
  return ["active", "trialing", "past_due"].includes(status);
}

/** Link to Paddle's own page where the customer can cancel or change their card. */
export async function portalLink(customerId: string, subscriptionId: string): Promise<string | null> {
  if (!idPattern("ctm").test(customerId)) return null;
  const session = await call<{
    urls: {
      general: { overview: string };
      subscriptions: Array<{ id: string; view_subscription: string }>;
    };
  }>(`/customers/${customerId}/portal-sessions`, {
    method: "POST",
    body: JSON.stringify({ subscription_ids: [subscriptionId] }),
  });
  return session.urls.subscriptions[0]?.view_subscription || session.urls.general.overview;
}
