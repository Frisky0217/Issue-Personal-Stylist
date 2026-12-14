const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// The IANA timezone at a location, e.g. "America/New_York".
export async function getTimezone(lat: number, lon: number): Promise<string> {
  const url = `${FORECAST_URL}?latitude=${lat}&longitude=${lon}&timezone=auto&forecast_days=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Weather service unavailable");
  const { timezone } = await res.json();
  return timezone;
}
