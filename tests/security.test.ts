import { test } from "node:test";
import assert from "node:assert";
import {
  detectSpamPatterns,
  validateRsvpSecurity,
  getClientIp,
  getSecurityHeaders,
} from "../src/lib/security.ts";

test("Spam detection", async (t) => {
  await t.test("should detect URLs in input", () => {
    const result = detectSpamPatterns("http://malware.com");
    assert.ok(result > 0.2, "Should detect URLs");
  });

  await t.test("should detect repeated characters", () => {
    const result = detectSpamPatterns("Win NOW!!!!!!!");
    assert.ok(result > 0.1, "Should detect excessive punctuation");
  });

  await t.test("should detect spam keywords", () => {
    const result = detectSpamPatterns("Buy now and win a prize!");
    assert.ok(result > 0.3, "Should detect spam keywords");
  });

  await t.test("should not flag legitimate names", () => {
    const result = detectSpamPatterns("João Silva");
    assert.ok(result < 0.3, "Should not flag legitimate names");
  });

  await t.test("should not flag legitimate songs", () => {
    const result = detectSpamPatterns("Aquele Abraço - Gilberto Gil");
    assert.ok(result < 0.3, "Should not flag legitimate songs");
  });
});

test("RSVP Security Validation - Full Input", async (t) => {
  await t.test("should reject purely numeric names", () => {
    const result = validateRsvpSecurity({
      name: "12345",
      song: "",
    });
    assert.ok(!result.isValid, "Should reject numeric names");
    assert.ok(result.errors.length > 0, "Should have error messages");
  });

  await t.test("should reject potential HTML injection", () => {
    const result = validateRsvpSecurity({
      name: "<script>alert('xss')</script>",
      song: "",
    });
    assert.ok(!result.isValid, "Should reject HTML tags");
    assert.strictEqual(result.spamScore, 1, "Should have maximum spam score");
  });

  await t.test("should accept legitimate input", () => {
    const result = validateRsvpSecurity({
      name: "Maria Santos",
      song: "Garota de Ipanema",
    });
    assert.ok(result.isValid, "Should accept legitimate input");
    assert.ok(result.spamScore < 0.5, "Should have moderate spam score");
  });

  await t.test("should accept names with accents", () => {
    const result = validateRsvpSecurity({
      name: "José Pereira da Silva",
      song: "",
    });
    assert.ok(result.isValid, "Should accept accented names");
  });
});

test("Client IP extraction", async (t) => {
  await t.test("should extract IP from x-forwarded-for header", () => {
    const request = new Request("http://localhost", {
      headers: {
        "x-forwarded-for": "192.168.1.1, 10.0.0.1",
      },
    });
    const ip = getClientIp(request);
    assert.strictEqual(ip, "192.168.1.1", "Should extract first IP from x-forwarded-for");
  });

  await t.test("should extract IP from x-real-ip header", () => {
    const request = new Request("http://localhost", {
      headers: {
        "x-real-ip": "203.0.113.1",
      },
    });
    const ip = getClientIp(request);
    assert.strictEqual(ip, "203.0.113.1", "Should extract IP from x-real-ip");
  });

  await t.test("should fallback to default IP", () => {
    const request = new Request("http://localhost");
    const ip = getClientIp(request);
    assert.strictEqual(ip, "0.0.0.0", "Should fallback to default IP");
  });
});

test("Security headers", async (t) => {
  await t.test("should include required security headers", () => {
    const headers = getSecurityHeaders();
    assert.ok(headers["X-Content-Type-Options"], "Should have X-Content-Type-Options");
    assert.ok(headers["X-Frame-Options"], "Should have X-Frame-Options");
    assert.ok(headers["X-XSS-Protection"], "Should have X-XSS-Protection");
    assert.ok(headers["Referrer-Policy"], "Should have Referrer-Policy");
    assert.ok(headers["Permissions-Policy"], "Should have Permissions-Policy");
    assert.ok(headers["Content-Security-Policy"], "Should have CSP");
  });

  await t.test("should have correct CSP directives", () => {
    const headers = getSecurityHeaders();
    const csp = headers["Content-Security-Policy"];
    assert.ok(csp.includes("default-src 'self'"), "Should restrict default source");
    assert.ok(csp.includes("script-src"), "Should define script sources");
    assert.ok(csp.includes("style-src"), "Should define style sources");
  });
});
