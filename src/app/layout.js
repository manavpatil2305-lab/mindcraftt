import './globals.css';

export const metadata = {
  title: 'Mindcraft — Clinical Hypnotherapy & Subconscious Coaching',
  description:
    'Join live guided hypnotherapy batches or book private 1-on-1 sessions to quiet overthinking, restore deep sleep, and master your mind.',
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#060814] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}