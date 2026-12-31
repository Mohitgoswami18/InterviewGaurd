import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";

export const metadata = {
  title: "InterviewAI | AI-Powered Multi-Agent Interview Platform",
  description:
    "Complete AI-powered interview preparation platform with authentication, adaptive voice interviews, real-time face & gaze analysis, and PDF evaluation reports.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900 overflow-x-hidden selection:bg-teal-100 selection:text-teal-900">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
