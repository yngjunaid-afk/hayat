const STREAMING_API_URL = process.env.EXPO_PUBLIC_API_URL?.trim() || "https://YOUR-BACKEND.example.com";

export async function searchSongs(query: string) {
  const res = await fetch(
    `${STREAMING_API_URL}/api/search?q=${encodeURIComponent(query)}`
  );

  const json = await res.json();

  if (!json.success) {
    throw new Error(json.error || "Search failed");
  }

  return json.data;
}

export async function getStream(id: string) {
  const res = await fetch(
    `${STREAMING_API_URL}/api/songs/${id}`
  );

  const json = await res.json();

  if (!json.success) {
    throw new Error(json.error || "Stream failed");
  }

  return json.data;
}