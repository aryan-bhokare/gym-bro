import "./globals.css";
import { Home, Dumbbell, Calendar, History, TrendingUp } from 'lucide-react';

export const metadata = {
  title: "Gym Bro - Workout Tracker",
  description: "Track your gym workouts, follow training programs, and analyze your progress",
  manifest: "/manifest.json",
  themeColor: "#0a0a0a",
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Gym Bro",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Share+Tech+Mono&display=swap"
          rel="stylesheet"
        />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
      </head>
      <body className="bg-background text-foreground antialiased min-h-screen pb-20">
        {children}
        <BottomNav />
      </body>
    </html>
  );
}

function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-cyber-black/80 backdrop-blur-md border-t border-cyber-slate pb-safe">
      <div className="flex justify-around items-center h-16">
        <NavLink href="/" icon={<Home className="w-5 h-5" />} label="Home" active />
        <NavLink href="/workout" icon={<Dumbbell className="w-5 h-5" />} label="Workout" />
        <NavLink href="/programs" icon={<Calendar className="w-5 h-5" />} label="Programs" />
        <NavLink href="/history" icon={<History className="w-5 h-5" />} label="History" />
        <NavLink href="/analytics" icon={<TrendingUp className="w-5 h-5" />} label="Stats" />
      </div>
    </nav>
  );
}

function NavLink({ href, icon, label, active }) {
  // In a real app we'd use usePathname() from next/navigation to determine active state
  // maintaining the href prop for now to match original file structure roughly
  return (
    <a
      href={href}
      className={`flex flex-col items-center justify-center gap-1 w-full h-full text-xs font-medium transition-colors ${active ? 'text-cyber-primary' : 'text-muted-foreground hover:text-foreground'
        }`}
    >
      {icon}
      <span>{label}</span>
    </a>
  );
}

