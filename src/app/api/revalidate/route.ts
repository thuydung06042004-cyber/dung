import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

export async function GET() {
  revalidatePath('/', 'layout');
  revalidatePath('/admin/feedbacks');
  revalidatePath('/dashboard');
  revalidatePath('/admin');
  return NextResponse.json({ revalidated: true, message: 'All caches busted!' });
}
