import { env } from "cloudflare:workers";
import { it, expect } from "vitest";
it("D1 migrated", async () => {
  const r = await (env as any).DB.prepare("SELECT value FROM schema_meta WHERE key='schema_version'").first();
  expect(r.value).toBe("1");
});
