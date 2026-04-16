import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

// Determine current season based on month
function getCurrentSeason(): string {
  const month = new Date().getMonth() + 1; // 1-12
  // Kharif: June-November, Rabi: December-May
  if (month >= 6 && month <= 11) return "kharif";
  return "rabi";
}

// Get Bengali month name
function getBengaliMonth(): string {
  const months = [
    "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
    "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"
  ];
  return months[new Date().getMonth()];
}

function buildEmailHtml(params: {
  farmerName: string;
  cropType: string;
  emailType: "weekly_tips" | "seasonal_reminder" | "disease_alert";
  tips: Array<{ disease_name_bn: string; prevention_tips: string[]; symptoms: string; severity_level: string }>;
  calendarEntries: Array<{ crop_name_bn: string; sowing_months: string[]; harvesting_months: string[]; notes: string }>;
  outbreakAlerts: Array<{ title: string; message: string; region: string; disease_type: string }>;
}): string {
  const { farmerName, cropType, emailType, tips, calendarEntries, outbreakAlerts } = params;
  const currentMonth = getBengaliMonth();

  const severityColor: Record<string, string> = {
    critical: "#dc2626",
    high: "#ea580c",
    medium: "#d97706",
    low: "#16a34a",
  };

  const tipsHtml = tips.length > 0
    ? tips.map(tip => `
      <div style="background:#f0fdf4;border-left:4px solid ${severityColor[tip.severity_level] ?? "#16a34a"};padding:16px;margin-bottom:12px;border-radius:4px;">
        <h3 style="margin:0 0 8px;color:#166534;font-size:16px;">${tip.disease_name_bn}</h3>
        <p style="margin:0 0 8px;color:#374151;font-size:14px;"><strong>লক্ষণ:</strong> ${tip.symptoms}</p>
        <ul style="margin:0;padding-left:20px;color:#374151;font-size:14px;">
          ${tip.prevention_tips.map(t => `<li style="margin-bottom:4px;">${t}</li>`).join("")}
        </ul>
      </div>
    `).join("")
    : "<p style='color:#6b7280;'>আপনার ফসলের জন্য কোনো প্রতিরোধ টিপস পাওয়া যায়নি।</p>";

  const calendarHtml = calendarEntries.length > 0
    ? calendarEntries.map(entry => `
      <div style="background:#eff6ff;border:1px solid #bfdbfe;padding:16px;margin-bottom:12px;border-radius:8px;">
        <h3 style="margin:0 0 8px;color:#1e40af;font-size:16px;">${entry.crop_name_bn}</h3>
        <p style="margin:4px 0;color:#374151;font-size:14px;"><strong>বপনের সময়:</strong> ${entry.sowing_months.join(", ")}</p>
        <p style="margin:4px 0;color:#374151;font-size:14px;"><strong>ফসল কাটার সময়:</strong> ${entry.harvesting_months.join(", ")}</p>
        <p style="margin:8px 0 0;color:#6b7280;font-size:13px;">${entry.notes}</p>
      </div>
    `).join("")
    : "";

  const alertsHtml = outbreakAlerts.length > 0
    ? outbreakAlerts.map(alert => `
      <div style="background:#fef2f2;border-left:4px solid #dc2626;padding:16px;margin-bottom:12px;border-radius:4px;">
        <h3 style="margin:0 0 8px;color:#991b1b;font-size:16px;">⚠️ ${alert.title}</h3>
        <p style="margin:0 0 4px;color:#374151;font-size:14px;">${alert.message}</p>
        <p style="margin:0;color:#6b7280;font-size:13px;">📍 অঞ্চল: ${alert.region}</p>
      </div>
    `).join("")
    : "";

  const subjectMap = {
    weekly_tips: "সাপ্তাহিক কৃষি টিপস",
    seasonal_reminder: `${currentMonth} মাসের মৌসুমী পরামর্শ`,
    disease_alert: "রোগ প্রতিরোধ সতর্কতা",
  };

  return `
<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subjectMap[emailType]}</title>
</head>
<body style="margin:0;padding:0;background:#f9fafb;font-family:Arial,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;">
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#166534,#15803d);padding:32px 24px;text-align:center;">
      <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:bold;">🌾 AgroGuard AI</h1>
      <p style="margin:8px 0 0;color:#bbf7d0;font-size:14px;">স্মার্ট কৃষি সহায়তা</p>
    </div>

    <!-- Greeting -->
    <div style="padding:24px 24px 0;">
      <h2 style="color:#166534;font-size:20px;margin:0 0 8px;">প্রিয় ${farmerName},</h2>
      <p style="color:#374151;font-size:15px;margin:0 0 4px;">
        আপনার ফসল: <strong style="color:#166534;">${cropType}</strong>
      </p>
      <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">
        ${currentMonth} মাসের জন্য আপনার কৃষি পরামর্শ নিচে দেওয়া হলো।
      </p>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 24px;">
    </div>

    <!-- Outbreak Alerts (if any) -->
    ${alertsHtml ? `
    <div style="padding:0 24px 24px;">
      <h2 style="color:#991b1b;font-size:18px;margin:0 0 16px;">🚨 রোগ প্রাদুর্ভাব সতর্কতা</h2>
      ${alertsHtml}
    </div>` : ""}

    <!-- Disease Prevention Tips -->
    ${tips.length > 0 ? `
    <div style="padding:0 24px 24px;">
      <h2 style="color:#166534;font-size:18px;margin:0 0 16px;">🛡️ রোগ প্রতিরোধ টিপস</h2>
      ${tipsHtml}
    </div>` : ""}

    <!-- Seasonal Calendar -->
    ${calendarEntries.length > 0 ? `
    <div style="padding:0 24px 24px;">
      <h2 style="color:#1e40af;font-size:18px;margin:0 0 16px;">📅 মৌসুমী রোপণ পরামর্শ</h2>
      ${calendarHtml}
    </div>` : ""}

    <!-- CTA -->
    <div style="padding:0 24px 24px;text-align:center;">
      <a href="https://agroguard2361.builtwithrocket.new/farming-guide"
         style="display:inline-block;background:#166534;color:#ffffff;padding:12px 28px;border-radius:8px;text-decoration:none;font-size:15px;font-weight:bold;">
        সম্পূর্ণ কৃষি গাইড দেখুন →
      </a>
    </div>

    <!-- Footer -->
    <div style="background:#f3f4f6;padding:20px 24px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="margin:0;color:#6b7280;font-size:13px;">
        এই ইমেইল AgroGuard AI থেকে পাঠানো হয়েছে।
        আপনার নোটিফিকেশন সেটিংস পরিবর্তন করতে
        <a href="https://agroguard2361.builtwithrocket.new/settings" style="color:#166534;">এখানে ক্লিক করুন</a>।
      </p>
    </div>
  </div>
</body>
</html>`;
}

serve(async (req) => {
  // ✅ CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "*",
      },
    });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Parse optional body for targeted sends
    let body: { email_type?: string; user_id?: string } = {};
    try {
      body = await req.json();
    } catch {
      // No body — run full batch
    }

    const emailType = (body.email_type as "weekly_tips" | "seasonal_reminder" | "disease_alert") ?? "weekly_tips";
    const currentSeason = getCurrentSeason();

    // Fetch farmers who have email notifications enabled
    let farmersQuery = supabase
      .from("user_profiles")
      .select("id, email, full_name, region, notif_type_outbreaks, notif_type_analysis, notif_type_treatment, notif_frequency, notif_contact_method")
      .eq("role", "farmer")
      .eq("is_active", true)
      .or("notif_contact_method.eq.email,notif_contact_method.eq.all");

    if (body.user_id) {
      farmersQuery = farmersQuery.eq("id", body.user_id);
    }

    const { data: farmers, error: farmersError } = await farmersQuery;

    if (farmersError) throw new Error(`Failed to fetch farmers: ${farmersError.message}`);
    if (!farmers || farmers.length === 0) {
      return new Response(JSON.stringify({ success: true, sent: 0, message: "No eligible farmers found" }), {
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    // Fetch most recent crop type per farmer from crop_analysis_records
    const farmerIds = farmers.map((f) => f.id);
    const { data: cropRecords } = await supabase
      .from("crop_analysis_records")
      .select("user_id, crop_type, created_at")
      .in("user_id", farmerIds)
      .order("created_at", { ascending: false });

    // Build map: farmer_id -> most recent crop_type
    const farmerCropMap: Record<string, string> = {};
    if (cropRecords) {
      for (const record of cropRecords) {
        if (!farmerCropMap[record.user_id]) {
          farmerCropMap[record.user_id] = record.crop_type;
        }
      }
    }

    // Fetch disease prevention tips for current season
    const { data: allTips } = await supabase
      .from("disease_prevention_tips")
      .select("crop_type, disease_name_bn, prevention_tips, symptoms, severity_level, season")
      .or(`season.eq.${currentSeason},season.eq.all`);

    // Fetch planting calendar for current season
    const { data: allCalendar } = await supabase
      .from("planting_calendar")
      .select("crop_type, crop_name_bn, sowing_months, harvesting_months, season, notes")
      .eq("season", currentSeason);

    // Fetch recent unread outbreak alerts (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { data: recentAlerts } = await supabase
      .from("notifications")
      .select("user_id, title, message, region, disease_type, notification_type, created_at")
      .eq("notification_type", "alert")
      .eq("is_read", false)
      .gte("created_at", sevenDaysAgo)
      .in("user_id", farmerIds);

    const results: Array<{ farmer_id: string; email: string; status: string; error?: string }> = [];

    for (const farmer of farmers) {
      try {
        // Skip if farmer doesn't want this type of notification
        if (emailType === "disease_alert" && !farmer.notif_type_outbreaks) continue;
        if (emailType === "weekly_tips" && !farmer.notif_type_treatment) continue;
        if (emailType === "seasonal_reminder" && !farmer.notif_type_analysis) continue;

        const cropType = farmerCropMap[farmer.id] ?? "rice";
        const farmerName = farmer.full_name || farmer.email.split("@")[0];

        // Filter tips for this farmer's crop
        const farmerTips = (allTips ?? [])
          .filter((t) => t.crop_type === cropType)
          .slice(0, 3);

        // Filter calendar for this farmer's crop
        const farmerCalendar = (allCalendar ?? [])
          .filter((c) => c.crop_type === cropType)
          .slice(0, 2);

        // Filter outbreak alerts for this farmer
        const farmerAlerts = (recentAlerts ?? [])
          .filter((a) => a.user_id === farmer.id)
          .slice(0, 3);

        const subjectMap = {
          weekly_tips: `🌾 সাপ্তাহিক কৃষি টিপস — ${cropType} ফসলের জন্য`,
          seasonal_reminder: `📅 ${getBengaliMonth()} মাসের মৌসুমী পরামর্শ`,
          disease_alert: `⚠️ রোগ প্রতিরোধ সতর্কতা — ${cropType}`,
        };

        const htmlContent = buildEmailHtml({
          farmerName,
          cropType,
          emailType,
          tips: farmerTips,
          calendarEntries: farmerCalendar,
          outbreakAlerts: farmerAlerts,
        });

        // Send via Resend API
        const resendResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "onboarding@resend.dev",
            to: [farmer.email],
            subject: subjectMap[emailType],
            html: htmlContent,
          }),
        });

        const resendData = await resendResponse.json();

        if (!resendResponse.ok) {
          throw new Error(resendData.message ?? "Resend API error");
        }

        // Log the sent email
        await supabase.from("email_logs").insert({
          user_id: farmer.id,
          email: farmer.email,
          email_type: emailType,
          crop_type: cropType,
          resend_id: resendData.id ?? null,
          status: "sent",
        });

        results.push({ farmer_id: farmer.id, email: farmer.email, status: "sent" });
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : "Unknown error";
        // Log failed attempt
        await supabase.from("email_logs").insert({
          user_id: farmer.id,
          email: farmer.email,
          email_type: emailType,
          crop_type: farmerCropMap[farmer.id] ?? "unknown",
          status: "failed",
          error_message: errorMessage,
        });
        results.push({ farmer_id: farmer.id, email: farmer.email, status: "failed", error: errorMessage });
      }
    }

    const sentCount = results.filter((r) => r.status === "sent").length;
    const failedCount = results.filter((r) => r.status === "failed").length;

    return new Response(
      JSON.stringify({
        success: true,
        sent: sentCount,
        failed: failedCount,
        total: results.length,
        results,
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});
