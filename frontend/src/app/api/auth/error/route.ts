import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');

  // Log the error for debugging
  console.log('NextAuth Error:', { error, errorDescription });

  // Redirect to home page with error parameters
  const redirectUrl = new URL('/', request.url);
  if (error) {
    redirectUrl.searchParams.set('error', error);
  }
  if (errorDescription) {
    redirectUrl.searchParams.set('error_description', errorDescription);
  }

  return NextResponse.redirect(redirectUrl);
}
