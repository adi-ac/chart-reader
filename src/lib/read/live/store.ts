// The live read's durable store (docs/decisions/reading.md, "The read is real"): Upstash Redis,
// added to the Vercel project through the Vercel Marketplace, which sets its REST URL and token as
// environment variables. Reached over its REST API with fetch, so there's no client library to
// add. A store is anything that runs a list of Redis commands as one transaction (MULTI/EXEC) and
// returns each result in order; the tests use memoryStore, below.

export type Command = (string | number)[];

export interface Store {
  /** Runs the commands as one transaction and returns their results, in order. */
  exec(commands: Command[]): Promise<unknown[]>;
}

/** The store's REST URL and token from the environment. Marketplace's Upstash integration sets
 *  KV_REST_API_URL and KV_REST_API_TOKEN; an Upstash database made directly uses the UPSTASH_
 *  names. Null when neither pair is set: real reads are then off. */
export function storeConfig(env: Record<string, string | undefined>): { url: string; token: string } | null {
  const url = env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

export function upstashStore({ url, token }: { url: string; token: string }): Store {
  return {
    async exec(commands) {
      const response = await fetch(`${url}/multi-exec`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(commands.map((c) => c.map(String))),
        cache: "no-store",
      });
      if (!response.ok) throw new Error(`The store answered ${response.status}`);
      const results = (await response.json()) as { result?: unknown; error?: string }[];
      const failed = results.find((r) => r.error);
      if (failed) throw new Error(`The store refused a command: ${failed.error}`);
      return results.map((r) => r.result);
    },
  };
}

/** An in-memory store for tests: the handful of Redis commands the limits use. */
export function memoryStore(): Store & { data: Map<string, unknown> } {
  const data = new Map<string, unknown>();
  const zset = (key: string) => {
    let z = data.get(key) as Map<string, number> | undefined;
    if (!z) data.set(key, (z = new Map()));
    return z;
  };
  const run = ([name, key, ...args]: Command): unknown => {
    const k = String(key);
    switch (String(name).toUpperCase()) {
      case "INCRBY": {
        const next = Number(data.get(k) ?? 0) + Number(args[0]);
        data.set(k, next);
        return next;
      }
      case "DECRBY": {
        const next = Number(data.get(k) ?? 0) - Number(args[0]);
        data.set(k, next);
        return next;
      }
      case "GET":
        return data.has(k) ? String(data.get(k)) : null;
      case "ZADD":
        zset(k).set(String(args[1]), Number(args[0]));
        return 1;
      case "ZREM":
        return zset(k).delete(String(args[0])) ? 1 : 0;
      case "ZCARD":
        return zset(k).size;
      case "ZREMRANGEBYSCORE": {
        const z = zset(k);
        const lo = args[0] === "-inf" ? -Infinity : Number(args[0]);
        const hi = Number(args[1]);
        let n = 0;
        for (const [m, s] of z)
          if (s >= lo && s <= hi) {
            z.delete(m);
            n++;
          }
        return n;
      }
      case "ZRANGE": {
        const z = [...zset(k)].sort((a, b) => a[1] - b[1]);
        return z.slice(Number(args[0]), Number(args[1]) === -1 ? undefined : Number(args[1]) + 1).flatMap(([m, s]) => (args[2] === "WITHSCORES" ? [m, String(s)] : [m]));
      }
      case "PEXPIRE":
      case "EXPIRE":
        return 1;
      default:
        throw new Error(`memoryStore doesn't know ${name}`);
    }
  };
  return { data, exec: async (commands) => commands.map(run) };
}
