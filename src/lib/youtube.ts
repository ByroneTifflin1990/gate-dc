export function youtubeId(url: string): string | null {
  if (!url) return null;
  if (/^[\w-]{11}$/.test(url)) return url;
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1, 12) || null;
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    const m = u.pathname.match(/\/(embed|live|shorts)\/([\w-]{11})/);
    return m ? m[2] : null;
  } catch {
    return null;
  }
}

export const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const embed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
export const liveEmbed = (channelId: string) =>
  `https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(channelId)}`;

export interface ChannelVideo {
  id: string;
  title: string;
  date: string;
}

// Optional: needs VITE_YOUTUBE_API_KEY. Uses the channel's uploads playlist (1 quota unit per call).
export async function fetchChannelUploads(channelId: string, max = 12): Promise<ChannelVideo[]> {
  const key = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!key || !channelId.startsWith("UC")) return [];
  const playlist = "UU" + channelId.slice(2);
  const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=${max}&playlistId=${playlist}&key=${key}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const json = await res.json();
  return (json.items ?? [])
    .map((it: { snippet: { title: string; publishedAt: string; resourceId: { videoId: string } } }) => ({
      id: it.snippet.resourceId.videoId,
      title: it.snippet.title,
      date: it.snippet.publishedAt.slice(0, 10),
    }))
    .filter((v: ChannelVideo) => v.title !== "Private video" && v.title !== "Deleted video");
}
