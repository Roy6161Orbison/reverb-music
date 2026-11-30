import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> } // <-- Now a Promise
) {
  const { id } = await params; // <-- Await the params to get the ID
  
  // ... rest of your logic
}