import { test } from "node:test";
import { strict as assert } from "node:assert";
import nextConfig from "../next.config.ts";

test("CSP permite a origem configurada do Supabase e limita unsafe-eval ao desenvolvimento", async () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const originalNodeEnv = process.env.NODE_ENV;
  try {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co/path";
    Reflect.set(process.env, "NODE_ENV", "development");
    const development = await nextConfig.headers!();
    const devCsp = development[0].headers.find((header) => header.key === "Content-Security-Policy")!.value;
    assert.match(devCsp, /connect-src [^;]* https:\/\/example\.supabase\.co(?:;| )/);
    assert.doesNotMatch(devCsp, /example\.supabase\.co\/path/);
    assert.match(devCsp, /script-src [^;]*'unsafe-eval'/);

    Reflect.set(process.env, "NODE_ENV", "production");
    const production = await nextConfig.headers!();
    const prodCsp = production[0].headers.find((header) => header.key === "Content-Security-Policy")!.value;
    assert.match(prodCsp, /connect-src [^;]* https:\/\/example\.supabase\.co(?:;| )/);
    assert.doesNotMatch(prodCsp, /'unsafe-eval'/);
    assert.match(prodCsp, /frame-src [^;]*https:\/\/open\.spotify\.com\/embed\/(?:;| |$)/);
    assert.match(prodCsp, /frame-src [^;]*https:\/\/www\.google\.com\/recaptcha\/(?:;| |$)/);
  } finally {
    if (originalUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
    if (originalNodeEnv === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
    else Reflect.set(process.env, "NODE_ENV", originalNodeEnv);
  }
});
