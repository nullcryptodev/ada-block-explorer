import { ExplorerTx, NormalizedFeedEvent, NormalizedTxEvent, PoolPmBlockEvent, PoolPmFeedEvent, PoolPmFeedResponse, PoolPmTxEvent } from "./pool-pm.types";

export function flattenFeed(
  feed: PoolPmFeedResponse
): NormalizedFeedEvent[] {
  const result: NormalizedFeedEvent[] = [];

  for (const network in feed) {
    for (const timestamp in feed[network]) {
      const events = feed[network][timestamp];

      for (const event of events) {
        result.push({
          ...event,
          timestamp: Number(timestamp),
          network,
        });
      }
    }
  }

  return result.sort((a, b) => b.timestamp - a.timestamp);
}

export function lovelaceToAda(lovelace: number): number {
  return lovelace / 1_000_000;
}

export function formatAda(amount: number): string {
  return `${lovelaceToAda(amount).toFixed(2)} ADA`;
}

export function isTxEvent(
  event: PoolPmFeedEvent
): event is PoolPmTxEvent {
  return event.type === "tx";
}

export function isBlockEvent(
  event: PoolPmFeedEvent
): event is PoolPmBlockEvent {
  return event.type === "block";
}

export function extractPoolsFromFeed(
  events: NormalizedFeedEvent[]
): Set<string> {
  const pools = new Set<string>();

  for (const event of events) {
    if (event.type === "block") {
      pools.add(event.pool);
    } else {
      event.from_pools.forEach(p => pools.add(p));
      event.to_pools.forEach(p => pools.add(p));
    }
  }

  return pools;
}

export function mapToExplorerTx(
  event: PoolPmTxEvent,
  timestamp: number
): ExplorerTx {
  return {
    amountAda: lovelaceToAda(event.amount),
    assetCount: Object.keys(event.assets).length,
    timestamp,
  };
}

export function isNormalizedTxEvent(
  event: NormalizedFeedEvent
): event is NormalizedTxEvent {
  return event.type === "tx";
}