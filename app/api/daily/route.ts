import { NextRequest } from "next/server";
import { getLiturgicalDay, getReading } from "@/lib/lectionary";
import { fetchPassage } from "@/lib/bible-api";
import { getCachedInterpretation } from "@/lib/claude";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const lang = searchParams.get("lang") || "en";
  const denomination = searchParams.get("denom") || "catholic";
  const translation = searchParams.get("translation") || "web";
  const dateParam = searchParams.get("date");

  const date = dateParam ? new Date(dateParam) : new Date();

  try {
    const litDay = getLiturgicalDay(date);
    const reading = getReading(litDay);

    if (!reading) {
      return Response.json({ error: "No reading found for this date" }, { status: 404 });
    }

    // Fetch Bible passage
    let passage;
    try {
      passage = await fetchPassage(reading.gospel, translation);
    } catch {
      // Fallback to web translation
      passage = await fetchPassage(reading.gospel, "web");
    }

    // Generate interpretation with cache key
    const today = date.toISOString().slice(0, 10);
    const cacheKey = `${today}:${lang}:${denomination}`;

    const interpretation = await getCachedInterpretation(cacheKey, {
      reference: reading.gospel,
      passageText: passage.text,
      gospelTitle: reading.gospelTitle,
      seasonLabel: litDay.seasonLabel,
      language: lang,
      denomination,
    });

    return Response.json({
      date: today,
      liturgicalDay: {
        season: litDay.season,
        seasonLabel: litDay.seasonLabel,
        seasonColor: litDay.seasonColor,
        year: litDay.year,
        week: litDay.week,
        isHolyDay: litDay.isHolyDay,
        holyDayName: litDay.holyDayName,
      },
      reading: {
        reference: passage.reference,
        gospelTitle: reading.gospelTitle,
        text: passage.text,
        translationId: passage.translationId,
        translationName: passage.translationName,
      },
      interpretation,
      lang,
      denomination,
    });
  } catch (err) {
    console.error("Daily reading error:", err);
    return Response.json(
      { error: "Failed to fetch today's reading. Please try again." },
      { status: 500 }
    );
  }
}
