import { ReactNode } from 'react';

import { Link } from '@repo/ui/link';

import '@/styles/globals.css';

import { ChatWidget } from '@repo/ui/chat-widget';

export const metadata = {
  title: '생산 품질 대시보드',
};

const NAV = [
  { href: '/', label: '품질 현황' },
  { href: '/batches', label: '배치 목록' },
  { href: '/capa', label: '시정조치' },
];

const RootLayout = ({ children }: { children: ReactNode }) => {
  return (
    <html lang="ko">
      <body>
        <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b px-6 py-3">
          <span className="font-semibold">생산 품질 대시보드</span>
          <nav aria-label="주 메뉴" className="flex gap-4">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
              </Link>
            ))}
          </nav>
        </header>
        {children}
        <ChatWidget />
      </body>
    </html>
  );
};

export default RootLayout;
