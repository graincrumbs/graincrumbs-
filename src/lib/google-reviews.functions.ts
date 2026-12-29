import { createServerFn } from "@tanstack/react-start";
import { readServerEnv } from "@/integrations/supabase/env.server";

// If the client's Google Business Place ID is known, set GOOGLE_PLACE_ID in
// env to skip the text-search lookup below. Otherwise we resolve it once
// (per server boot) from the business name with Places API (New) Text Search.
const FALLBACK_SEARCH_TEXT = "Grain Crumbs Kharadi Pune Maharashtra";

export type GoogleReview = {
  author: string;
  rating: number;
  text: string;
  relativeTime: string;
  profilePhoto?: string;
  authorUrl?: string;
};

export type GoogleReviewsResult = {
  configured: boolean;
  rating?: number;
  totalReviews?: number;
  reviews: GoogleReview[];
  mapsUrl?: string;
};

type ApiReview = {
  rating?: number;
  text?: { text?: string };
  relativePublishTimeDescription?: string;
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
};

let cachedPlaceId: string | null | undefined; // undefined = not yet looked up

async function resolvePlaceId(apiKey: string): Promise<string | null> {
  const explicit = readServerEnv("GOOGLE_PLACE_ID");
  if (explicit) return explicit;
  if (cachedPlaceId !== undefined) return cachedPlaceId;

  try {
    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "places.id",
      },
      body: JSON.stringify({ textQuery: FALLBACK_SEARCH_TEXT }),
    });
    // Don't cache failures, so a fixed key starts working without a restart.
    if (!res.ok) {
      console.error("Google place lookup failed:", res.status, await res.text());
      return null;
    }
    const json = await res.json();
    cachedPlaceId = json?.places?.[0]?.id ?? null;
  } catch (error) {
    console.error("Google place lookup failed:", error);
    return null;
  }
  return cachedPlaceId ?? null;
}

/** Public: fetch the business's live Google rating + 5-star reviews. Returns
 * configured:false (no error thrown) until GOOGLE_PLACES_API_KEY is set, so
 * the UI can quietly fall back to the static testimonials until then. */
export const getGoogleReviews = createServerFn({ method: "GET" }).handler(
  async (): Promise<GoogleReviewsResult> => {
    const apiKey = readServerEnv("GOOGLE_PLACES_API_KEY");
    if (!apiKey) return { configured: false, reviews: [] };

    try {
      const placeId = await resolvePlaceId(apiKey);
      if (!placeId) return { configured: false, reviews: [] };

      const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri",
        },
      });
      if (!res.ok) {
        console.error("Google reviews request failed:", res.status, await res.text());
        return { configured: true, reviews: [] };
      }
      const result = await res.json();

      const reviews: GoogleReview[] = ((result.reviews ?? []) as ApiReview[])
        .filter((r) => r.rating === 5 && r.text?.text) // client asked: 5-star only
        .map((r) => ({
          author: r.authorAttribution?.displayName ?? "Google user",
          rating: 5,
          text: r.text?.text ?? "",
          relativeTime: r.relativePublishTimeDescription ?? "",
          profilePhoto: r.authorAttribution?.photoUri,
          authorUrl: r.authorAttribution?.uri,
        }));

      return {
        configured: true,
        rating: result.rating,
        totalReviews: result.userRatingCount,
        reviews,
        mapsUrl: result.googleMapsUri,
      };
    } catch (error) {
      console.error("Google reviews request failed:", error);
      return { configured: true, reviews: [] };
    }
  },
);
