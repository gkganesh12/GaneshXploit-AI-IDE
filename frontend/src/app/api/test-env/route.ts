import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    hasGithubId: !!process.env.GITHUB_ID,
    hasGithubSecret: !!process.env.GITHUB_SECRET,
    hasNextAuthSecret: !!process.env.NEXTAUTH_SECRET,
    nextAuthUrl: process.env.NEXTAUTH_URL,
    githubIdLength: process.env.GITHUB_ID?.length || 0,
    nodeEnv: process.env.NODE_ENV,
  });
}
