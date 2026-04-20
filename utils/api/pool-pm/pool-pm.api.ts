import { PoolPmFeedResponse, PoolPmPoolsResponse, PoolPmTotals } from "./pool-pm.types";

const BASE_URL = "https://pool.pm";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Pool.pm error: ${res.status}`);
  }

  return res.json();
}

export async function fetchPools(): Promise<PoolPmPoolsResponse> {
  return fetchJson(`${BASE_URL}/pools.json`);
}

export async function fetchTotals(): Promise<PoolPmTotals> {
  return fetchJson(`${BASE_URL}/total.json`);
}

export async function fetchFeed(): Promise<PoolPmFeedResponse> {
  return fetchJson(`${BASE_URL}/feed.json`);
}