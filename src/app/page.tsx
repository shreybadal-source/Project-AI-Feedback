import { redirect } from 'next/navigation';

export default function Home() {
  const mode = process.env.NEXT_PUBLIC_APP_MODE;

  if (mode === 'admin') {
    redirect('/admin');
  }

  // Default behavior (mode === 'user' OR 'hybrid')
  // We want the root '/' to show the user dashboard
  // BUT the user explicitly asked for /user.
  // So we redirect / to /user? Or we just import the component here.
  // To keep it simple and clean URL, usually / is user dashboard.
  // But user asked for /user explicitly.

  if (mode === 'user') {
    // If strict user mode, maybe we still want / to be the dashboard?
    // Or redirect to /user? User asked for localhost:3000/user
    redirect('/user');
  }

  // Hybrid mode (local dev)
  redirect('/user');
}
