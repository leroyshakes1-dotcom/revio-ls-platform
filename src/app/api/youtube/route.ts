import { NextResponse } from 'next/server';

export const revalidate = 3600; // Cache for 1 hour; automatically pulls new video uploads

const CHANNEL_ID = 'UCsTKxgcr4a8YMcTuIkhYVLw'; // L.S Performance @L.S_Performance

function cleanHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function detectCategory(title: string, description: string): string {
  const t = (title + ' ' + description).toLowerCase();
  if (t.includes('bakkie') || t.includes('hilux') || t.includes('ranger') || t.includes('d-max') || t.includes('tunland') || t.includes('tasman')) {
    return 'Performance Bakkies';
  }
  if (t.includes('4x4') || t.includes('offroad') || t.includes('desert') || t.includes('dune') || t.includes('suv') || t.includes('land cruiser') || t.includes('prado')) {
    return '4x4 & Offroad';
  }
  if (t.includes('m3') || t.includes('m4') || t.includes('porsche') || t.includes('amg') || t.includes('supercar') || t.includes('gt3') || t.includes('ferrari') || t.includes('turbo')) {
    return 'Supercars';
  }
  return 'All';
}

export async function GET() {
  const API_KEY = process.env.YOUTUBE_API_KEY;

  // 1. Try YouTube Data API v3 if API key is provided
  if (API_KEY) {
    try {
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${CHANNEL_ID}&maxResults=30&order=date&type=video&key=${API_KEY}`;
      const response = await fetch(url, { next: { revalidate: 3600 } });
      if (response.ok) {
        const data = await response.json();
        if (data.items && data.items.length > 0) {
          const videos = data.items.map((item: any) => ({
            id: item.id.videoId,
            title: cleanHtmlEntities(item.snippet.title),
            description: cleanHtmlEntities(item.snippet.description || ''),
            thumbnail: item.snippet.thumbnails?.maxres?.url || item.snippet.thumbnails?.high?.url || `https://i.ytimg.com/vi/${item.id.videoId}/hqdefault.jpg`,
            publishedAt: item.snippet.publishedAt,
            videoUrl: `https://www.youtube.com/embed/${item.id.videoId}`,
            category: detectCategory(item.snippet.title, item.snippet.description || '')
          }));
          return NextResponse.json({ videos, source: 'youtube_api' });
        }
      }
    } catch (err) {
      console.warn('YouTube API fetch warning, falling back to RSS:', err);
    }
  }

  // 2. Direct zero-key YouTube Channel RSS Feed (Always works, auto-updates on new uploads)
  try {
    const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
    const rssRes = await fetch(rssUrl, { next: { revalidate: 3600 } });
    if (rssRes.ok) {
      const xml = await rssRes.text();
      const entryMatches = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];

      const videos = entryMatches.map((entryXml) => {
        const videoId = (entryXml.match(/<yt:videoId>(.*?)<\/yt:videoId>/) || [])[1] || '';
        const rawTitle = (entryXml.match(/<title>(.*?)<\/title>/) || [])[1] || 'L.S Performance Review';
        const publishedAt = (entryXml.match(/<published>(.*?)<\/published>/) || [])[1] || new Date().toISOString();
        const rawDesc = (entryXml.match(/<media:description>([\s\S]*?)<\/media:description>/) || [])[1] || '';
        const title = cleanHtmlEntities(rawTitle);
        const description = cleanHtmlEntities(rawDesc);

        return {
          id: videoId,
          title,
          description: description.slice(0, 300) + (description.length > 300 ? '...' : ''),
          thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          publishedAt: publishedAt.split('T')[0],
          videoUrl: `https://www.youtube.com/embed/${videoId}`,
          category: detectCategory(title, description)
        };
      }).filter((v) => Boolean(v.id));

      if (videos.length > 0) {
        return NextResponse.json({ videos, source: 'youtube_rss' });
      }
    }
  } catch (err) {
    console.error('YouTube RSS fetch error:', err);
  }

  return NextResponse.json({ videos: [], source: 'none' });
}
