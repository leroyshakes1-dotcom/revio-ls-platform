import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

export async function POST(request: Request) {
  try {
    const { paths } = await request.json();
    
    if (!paths || !Array.isArray(paths)) {
      revalidatePath('/', 'layout');
      return NextResponse.json({ revalidated: true, paths: ['/'] });
    }

    for (const path of paths) {
      revalidatePath(path);
    }

    return NextResponse.json({ revalidated: true, paths });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
