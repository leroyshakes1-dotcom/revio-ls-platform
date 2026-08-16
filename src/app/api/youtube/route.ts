import { NextResponse } from 'next/server';

export const revalidate = 21600;

export async function GET() {
  const API_KEY = process.env.YOUTUBE_API_KEY;
  const CHANNEL_ID = 'UCxxxxx'; // TODO: Replace with actual channel ID for @L.SPerformance

  if (!API_KEY) {
    return NextResponse.json({ videos: [] }); // Fallback handles the mock data
  }

  try {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${CHANNEL_ID}&maxResults=20&order=date&type=video&key=${API_KEY}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch from YouTube');
    }
    const data = await response.json();
    const videos = data.items.map((item: any) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url,
      publishedAt: item.snippet.publishedAt,
      videoUrl: `https://www.youtube.com/embed/${item.id.videoId}`
    }));
    return NextResponse.json({ videos });
  } catch (error) {
    return NextResponse.json({ videos: [] });
  }
}
