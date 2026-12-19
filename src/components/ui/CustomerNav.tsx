import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, CalendarHeart, Send, Tags, CalendarCheck, MessagesSquare, Heart, Star, UserRound } from 'lucide-react';
import { useTranslation } from '../../i18n/LanguageContext';
import { AnimatedIcon } from './AnimatedIcon';

const links = [
  ['dashboard', LayoutDashboard, 'Overview', 'Табло'],
  ['events', CalendarHeart, 'Events', 'Събития'],
  ['requests', Send, 'Requests', 'Запитвания'],
  ['offers', Tags, 'Offers', 'Оферти'],
  ['bookings', CalendarCheck, 'Bookings', 'Резервации'],
  ['messages', MessagesSquare, 'Messages', 'Съобщения'],
  ['favorites', Heart, 'Favorites', 'Любими'],
  ['reviews', Star, 'Reviews', 'Отзиви'],
  ['profile', UserRound, 'Profile', 'Профил'],
] as const;

export function CustomerNav({ pathname }: { pathname: string }) {
  const { isBg } = useTranslation();
  const current = useRef<HTMLAnchorElement>(null);
  const page = pathname.replace(/^\/(customer\/)?/, '').split('/')[0];
  const active = page === 'my-events' || page === 'event' ? 'events' : page;
  useEffect(() => {
    const item = current.current;
    const bar = item?.parentElement;
    if (item && bar) bar.scrollLeft = item.offsetLeft - (bar.clientWidth - item.clientWidth) / 2;
  }, [active]);
  if (!links.some(([path]) => path === active)) return null;
  return (
    <nav aria-label={isBg ? 'Моят профил' : 'My account'} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5">
      <div className="ep-glass relative flex overflow-x-auto rounded-2xl p-1.5 gap-1">
        {links.map(([path, icon, en, bg]) => (
          <Link key={path} to={`/${path}`} ref={path === active ? current : undefined}
            aria-current={path === active ? 'page' : undefined}
            className="group flex flex-1 items-center justify-center whitespace-nowrap gap-2 rounded-xl px-3 py-3 text-xs font-bold text-slate-600 hover:bg-cyan-50 aria-[current=page]:bg-slate-900 aria-[current=page]:text-white">
            <AnimatedIcon icon={icon} size="sm" animation={path === active ? 'float' : 'hover'}
              className={path === active ? 'text-teal-300' : 'text-cyan-700'} />
            {isBg ? bg : en}
          </Link>
        ))}
      </div>
    </nav>
  );
}
