import { supabase } from "@/lib/supabase";
import {
  validateRsvpSecurity,
  getClientIp,
  getSecurityHeaders,
} from "@/lib/security";

const RATE_LIMIT_PER_IP_HOUR = 3; // Max submissions per IP per hour
const RATE_LIMIT_CHECK_HOURS = 1;

export async function POST(request: Request) {
  // Add security headers to response
  const securityHeaders = getSecurityHeaders();

  try {
    // Verify supabase is available
    if (!supabase) {
      return new Response(
        JSON.stringify({
          error: "As confirmações ainda não estão disponíveis. Tente novamente mais tarde.",
        }),
        {
          status: 503,
          headers: {
            "Content-Type": "application/json",
            ...securityHeaders,
          },
        }
      );
    }

    // Parse request body
    const body = await request.json();

    // Get client IP
    const clientIp = getClientIp(request);

    // Validate input for spam patterns
    const validation = validateRsvpSecurity({
      name: body.name || "",
      song: body.song || "",
    });

    // Log suspicious activity
    if (validation.spamScore > 0.5) {
      await supabase.from("security_logs").insert({
        event_type: "suspicious_submission",
        ip_address: clientIp,
        severity: validation.spamScore > 0.8 ? "high" : "medium",
        details: {
          name: body.name?.substring(0, 50),
          spam_score: validation.spamScore,
          errors: validation.errors,
        },
      });

      if (!validation.isValid) {
        return new Response(
          JSON.stringify({
            error:
              validation.errors[0] ||
              "Confira os dados informados (validação de segurança).",
          }),
          {
            status: 400,
            headers: {
              "Content-Type": "application/json",
              ...securityHeaders,
            },
          }
        );
      }
    }

    // Check rate limit
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - RATE_LIMIT_CHECK_HOURS * 60 * 60 * 1000);

    const { data: rateLimitData, error: rateLimitError } = await supabase
      .from("rate_limits")
      .select("*")
      .eq("ip_address", clientIp)
      .single();

    if (rateLimitError && rateLimitError.code !== "PGRST116") {
      console.error("Rate limit check error:", rateLimitError);
    }

    if (rateLimitData) {
      if (rateLimitData.blocked) {
        return new Response(
          JSON.stringify({
            error: "Muitos envios detectados. Tente novamente mais tarde.",
          }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "Retry-After": "3600",
              ...securityHeaders,
            },
          }
        );
      }

      // Check if the last submission was within the rate limit window
      const lastSubmission = new Date(rateLimitData.last_submission);
      if (lastSubmission >= oneHourAgo) {
        // Within the rate limit window
        if (rateLimitData.submission_count >= RATE_LIMIT_PER_IP_HOUR) {
          // Update rate limit record and block
          await supabase
            .from("rate_limits")
            .update({
              blocked: true,
              block_reason: "Rate limit exceeded",
              last_submission: now.toISOString(),
            })
            .eq("ip_address", clientIp);

          return new Response(
            JSON.stringify({
              error: "Muitos envios detectados. Tente novamente mais tarde.",
            }),
            {
              status: 429,
              headers: {
                "Content-Type": "application/json",
                "Retry-After": "3600",
                ...securityHeaders,
              },
            }
          );
        }

        // Increment counter
        await supabase
          .from("rate_limits")
          .update({
            submission_count: rateLimitData.submission_count + 1,
            last_submission: now.toISOString(),
          })
          .eq("ip_address", clientIp);
      } else {
        // Reset counter (outside the rate limit window)
        await supabase
          .from("rate_limits")
          .update({
            submission_count: 1,
            last_submission: now.toISOString(),
            blocked: false,
            block_reason: null,
          })
          .eq("ip_address", clientIp);
      }
    } else {
      // First submission from this IP
      await supabase.from("rate_limits").insert({
        ip_address: clientIp,
        submission_count: 1,
        last_submission: now.toISOString(),
      });
    }

    // Return success (the actual RSVP insertion will be handled by the client)
    return new Response(
      JSON.stringify({
        ok: true,
        spamScore: validation.spamScore,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...securityHeaders,
        },
      }
    );
  } catch (error) {
    console.error("Security check error:", error);

    return new Response(
      JSON.stringify({
        error: "Erro ao processar sua solicitação. Tente novamente.",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          ...securityHeaders,
        },
      }
    );
  }
}
