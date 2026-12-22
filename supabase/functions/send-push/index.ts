// Supabase Edge Function: send-push
// Deploy with: supabase functions deploy send-push
// Set secrets: FCM_PROJECT_ID, FCM_ACCESS_TOKEN (or service account), WEBHOOK_SECRET

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

serve(async (req) => {
  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (secret && req.headers.get("x-webhook-secret") !== secret) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  try {
    const payload = await req.json();
    const record = payload.record ?? payload;
    const fcmProject = Deno.env.get("FCM_PROJECT_ID");
    const fcmToken = Deno.env.get("FCM_ACCESS_TOKEN");

    if (!fcmProject || !fcmToken || !record?.token) {
      return new Response(
        JSON.stringify({ ok: true, skipped: "Missing FCM config or device token" }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    const res = await fetch(
      `https://fcm.googleapis.com/v1/projects/${fcmProject}/messages:send`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${fcmToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: {
            token: record.token,
            notification: {
              title: record.title ?? "Sunday Fit Update",
              body: record.body ?? "You have a new notification.",
            },
          },
        }),
      }
    );

    const data = await res.json();
    return new Response(JSON.stringify(data), {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
