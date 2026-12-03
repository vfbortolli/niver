/**
 * Security utilities for input validation and spam detection
 */

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  spamScore: number; // 0-1, where 1 is definitely spam
}

export interface RateLimitInfo {
  allowed: boolean;
  remainingAttempts: number;
  resetTime?: Date;
}

/**
 * Detect common spam patterns in input
 */
export function detectSpamPatterns(input: string): number {
  if (!input) return 0;

  const text = input.toLowerCase();
  let spamScore = 0;

  // Check for excessive special characters
  const specialCharCount = (text.match(/[!@#$%^&*()_+=\[\]{};:'",.<>?/\\]/g) || []).length;
  if (specialCharCount > text.length * 0.3) spamScore += 0.3;

  // Check for repetitive patterns
  if (/(.)\1{4,}/.test(text)) spamScore += 0.2; // aaaaaa pattern
  if (/(\w+)\s+\1{2,}/.test(text)) spamScore += 0.2; // word word word pattern

  // Check for suspicious URLs
  if (/https?:|www\.|\.com|\.br|\.net/i.test(text)) spamScore += 0.3;

  // Check for excessive capitalization
  const capitals = (text.match(/[A-Z]/g) || []).length;
  if (capitals > text.length * 0.4 && text.length > 10) spamScore += 0.1;

  // Common spam keywords
  const spamKeywords = [
    "click here",
    "buy now",
    "buy",
    "free money",
    "win prize",
    "win",
    "viagra",
    "casino",
    "lottery",
  ];

  if (spamKeywords.some((keyword) => text.includes(keyword))) {
    spamScore += 0.4;
  }

  return Math.min(spamScore, 1);
}

/**
 * Validate and sanitize RSVP input
 */
export function validateRsvpSecurity(input: {
  name: string;
  song: string;
}): ValidationResult {
  const errors: string[] = [];
  let spamScore = 0;

  // Check name validity
  const nameSpamScore = detectSpamPatterns(input.name);
  spamScore += nameSpamScore * 0.6; // Weight name more heavily
  if (nameSpamScore > 0.6) {
    errors.push("Nome contém padrões suspeitos de spam.");
  }

  // Additional name validation
  if (/^[0-9]+$/.test(input.name.trim())) {
    errors.push("Nome não pode conter apenas números.");
    spamScore += 0.3;
  }

  // Check song validity if provided
  if (input.song) {
    const songSpamScore = detectSpamPatterns(input.song);
    spamScore += songSpamScore * 0.4;
    if (songSpamScore > 0.7) {
      errors.push("Sugestão de música contém padrões suspeitos.");
    }
  }

  // Check for injection attempts
  if (/<[^>]*>/g.test(input.name) || /<[^>]*>/g.test(input.song)) {
    errors.push("Entrada contém caracteres inválidos.");
    spamScore = 1;
  }

  // SQL injection patterns
  if (/['";\\\-]/g.test(input.name) && input.name.length < 5) {
    errors.push("Entrada suspeita detectada.");
    spamScore = Math.min(spamScore + 0.2, 1);
  }

  return {
    isValid: errors.length === 0,
    errors,
    spamScore: Math.min(spamScore, 1),
  };
}

/**
 * Extract IP address from request headers (for use in API routes)
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    // x-forwarded-for can be a comma-separated list; take the first
    return forwarded.split(",")[0].trim();
  }

  const ip = request.headers.get("x-real-ip");
  if (ip) return ip;

  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp;

  // Fallback - this shouldn't happen in production
  return "0.0.0.0";
}

/**
 * Generate security headers for responses
 */
export function getSecurityHeaders(): Record<string, string> {
  return {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-XSS-Protection": "1; mode=block",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
    "Content-Security-Policy":
      "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://js.recaptcha.net https://www.google.com",
  };
}
