import { NextResponse } from 'next/server';

export async function POST() {
  // Mock authentication for development
  const mockUser = {
    id: '1',
    name: 'Ganesh Khetawat',
    email: 'ganesh@example.com',
    image: 'https://github.com/gkganesh12.png',
    githubId: 'gkganesh12'
  };

  // In a real app, you'd set proper JWT cookies here
  const response = NextResponse.json({
    success: true,
    user: mockUser,
    message: 'Mock authentication successful'
  });

  // Set a simple session cookie for development
  response.cookies.set('mock-session', JSON.stringify(mockUser), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7 // 7 days
  });

  return response;
}
