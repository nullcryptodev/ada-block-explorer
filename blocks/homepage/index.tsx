"use client"
import { useEffect, useMemo, useState } from "react";
import { Line, XAxis, Tooltip, ResponsiveContainer, BarChart, Bar, YAxis } from "recharts";
import { SpinnerGapIcon } from "@phosphor-icons/react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

import { fetchTotals, fetchFeed, fetchPools } from "@/utils/api/pool-pm/pool-pm.api";
import { flattenFeed, lovelaceToAda, formatAda, isNormalizedTxEvent } from "@/utils/api/pool-pm/pool-pm.helpers";
import type { PoolPmTotals, PoolPmPoolsResponse, NormalizedFeedEvent } from "@/utils/api/pool-pm/pool-pm.types";

export default function ExplorerHome() {
  const [totals, setTotals] = useState<PoolPmTotals | null>(null);
  const [feed, setFeed] = useState<NormalizedFeedEvent[]>([]);
  const [pools, setPools] = useState<PoolPmPoolsResponse>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [t, f, p] = await Promise.all([
          fetchTotals(),
          fetchFeed(),
          fetchPools()
        ]);

        setTotals(t);
        setFeed(flattenFeed(f).slice(0, 100));
        setPools(p);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const recentTxs = useMemo(
    () => feed.filter(isNormalizedTxEvent),
    [feed]
  );

  const blocks = useMemo(
    () => feed.filter(e => e.type === "block"),
    [feed]
  );

  const chartData = useMemo(() => {
    return blocks.map(block => ({
      block: block.number,
      txs: block.txs,
      volume: lovelaceToAda(block.amount)
    })).reverse();
  }, [blocks]);

  const getPoolMeta = (id?: string) => {
    if (!id) return null;
    return pools[id];
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <SpinnerGapIcon className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">

      {/*
      <div className="flex items-center gap-2 max-w-xl">
        <MagnifyingGlassIcon className="w-4 h-4" />
        <Input placeholder="Search address, pool, tx..." />
      </div>
      */}

      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>ADA Price</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold">£{totals!.ADAGBP.toFixed(2)}</p>
            <p className="text-muted-foreground text-sm">${totals!.ADAUSD.toFixed(2)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Circulating</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold">
              {(totals!.circulation / 1_000_000).toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })} ADA
            </p>
            <p className="text-sm text-muted-foreground">
              {totals!.delegations.toLocaleString()} delegations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Staked</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold">
              {(totals!.stake / 1_000_000).toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })} ADA
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Network Load</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Badge>5m {(totals!.load_5m * 100).toFixed(1)}%</Badge>
            <Badge>1h {(totals!.load_1h * 100).toFixed(1)}%</Badge>
            <Badge>24h {(totals!.load_24h * 100).toFixed(1)}%</Badge>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="block" />

              {/* LEFT AXIS → TX COUNT */}
              <YAxis yAxisId="left" />

              {/* RIGHT AXIS → ADA VOLUME */}
              <YAxis yAxisId="right" orientation="right" />

              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                }}
              />

              <Bar
                yAxisId="left"
                dataKey="txs"
                fill="var(--primary)"
                name="Transactions"
              />

              <Line
                yAxisId="right"
                type="monotone"
                dataKey="volume"
                stroke="var(--chart-1)"
                strokeWidth={2}
                dot={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Live Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <div className="space-y-3">
              {recentTxs.map((tx, i) => {
                const pool = getPoolMeta(tx.from_pools?.[0]);
                const isWhale = lovelaceToAda(tx.amount) > 100_000;

                return (
                  <div
                    key={i}
                    className="p-4 border rounded-2xl flex justify-between items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">Transaction</p>
                        {isWhale && <Badge>Whale</Badge>}
                      </div>

                      <p className="text-sm text-muted-foreground">
                        {Object.keys(tx.assets).length} assets
                      </p>

                      {pool && (
                        <p className="text-xs text-muted-foreground">
                          via {pool.ticker} ({pool.name})
                        </p>
                      )}
                    </div>

                    <p className="font-semibold">
                      {formatAda(tx.amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}