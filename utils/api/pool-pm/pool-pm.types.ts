export interface PoolPmPool {
  name: string;
  ticker: string;
  homepage?: string;
  addr: string;
  retired?: number; // epoch retired
}

export type PoolPmPoolsResponse = Record<string, PoolPmPool>;

export interface PoolPmTotals {
  supply: number;
  circulation: number;
  delegations: number;
  stake: number;

  d: number;
  k: number;

  ADABTC: number;
  ADAUSD: number;
  ADAEUR: number;
  ADAJPY: number;
  ADAGBP: number;
  ADACAD: number;
  ADAAUD: number;
  ADABRL: number;

  tokens: number;
  nfts: number;
  nft_policies: number;
  policies: number;

  load_24h: number;
  load_1h: number;
  load_5m: number;
}

export type PoolPmAddress = string;
export type PoolPmPoolId = string;
export type PoolPmAssetId = string;

export type PoolPmAssets = Record<PoolPmAssetId, string>;

export interface PoolPmTxEvent {
  type: "tx";
  amount: number;
  assets: PoolPmAssets;

  from: PoolPmAddress[];
  from_pools: PoolPmPoolId[];

  to: PoolPmAddress[];
  to_pools: PoolPmPoolId[];
}

export interface PoolPmBlockEvent {
  type: "block";
  number: number;
  pool: PoolPmPoolId;

  txs: number;
  amount: number;
  fees: number;

  size: number;
  plutusScripts: number;
}

export type PoolPmFeedEvent = PoolPmTxEvent | PoolPmBlockEvent;

export type PoolPmFeedResponse = Record<
  string, // epoch no. (e.g. "625")
  Record<
    string, // timestamp
    PoolPmFeedEvent[]
  >
>;

export type NormalizedTxEvent = PoolPmTxEvent & {
  timestamp: number;
  network: string;
};

export type NormalizedBlockEvent = PoolPmBlockEvent & {
  timestamp: number;
  network: string;
};

export type NormalizedFeedEvent =
  | NormalizedTxEvent
  | NormalizedBlockEvent;

export interface ExplorerTx {
  hash?: string;
  amountAda: number;
  assetCount: number;
  timestamp: number;
}
