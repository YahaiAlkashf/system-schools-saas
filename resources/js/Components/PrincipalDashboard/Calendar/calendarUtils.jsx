import {
  AcademicCapIcon,
  CalendarDaysIcon,
  FlagIcon,
  SparklesIcon,
  SunIcon,
} from '@heroicons/react/24/outline';

export const CALENDAR_TYPE_TABS = [
  { key: '', label: 'الكل', Icon: CalendarDaysIcon },
  { key: 'milestone', label: 'المحطات الرسمية', Icon: FlagIcon },
  { key: 'holiday', label: 'الإجازات', Icon: SunIcon },
  { key: 'occasion', label: 'المناسبات الوطنية والعالمية', Icon: SparklesIcon },
  { key: 'school_event', label: 'فعاليات مدرستنا', Icon: AcademicCapIcon },
];

export function EventTypeIcon({ type, className = 'w-4 h-4 shrink-0' }) {
  switch (type) {
    case 'milestone':
      return <FlagIcon className={`${className} text-[#1F3A5F] dark:text-[#93C5FD]`} />;
    case 'holiday':
      return <SunIcon className={`${className} text-[#1B5E4B] dark:text-[#7AC7AE]`} />;
    case 'school_event':
      return <AcademicCapIcon className={`${className} text-[#B45309] dark:text-[#FCD34D]`} />;
    default:
      return <SparklesIcon className={`${className} text-[#5A6577] dark:text-[#9AA3AF]`} />;
  }
}

export function eventBadgeStyle(type) {
  switch (type) {
    case 'milestone':
      return 'bg-[#EEF2F7] dark:bg-[#1E293B] text-[#1F3A5F] dark:text-[#93C5FD]';
    case 'holiday':
      return 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]';
    case 'school_event':
      return 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]';
    default:
      return 'bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1]';
  }
}

export function formatHijri(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(`${dateStr}T00:00:00`);
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return '';
  }
}

export function formatGregorian(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(`${dateStr}T00:00:00`);
    return new Intl.DateTimeFormat('ar-SA', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateStr;
  }
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.round((target - now) / (1000 * 60 * 60 * 24));
}
