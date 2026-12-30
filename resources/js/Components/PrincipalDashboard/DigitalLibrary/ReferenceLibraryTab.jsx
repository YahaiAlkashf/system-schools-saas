import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowDownTrayIcon, DocumentTextIcon, FolderOpenIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

function formatBytes(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ReferenceLibraryTab({ collections = [] }) {
  const [selectedCollection, setSelectedCollection] = useState('');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [counts, setCounts] = useState({});
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchReference = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/principal/digital-library/reference', {
        params: {
          collection: selectedCollection || undefined,
          search: search.trim() || undefined,
        },
      });
      setItems(data.items || []);
      setCounts(data.counts || {});
      setTotal(data.total || 0);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [selectedCollection, search]);

  useEffect(() => {
    const t = setTimeout(fetchReference, 200);
    return () => clearTimeout(t);
  }, [fetchReference]);

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FolderOpenIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <div>
              <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                المكتبة المرجعية الرسمية 1448هـ وكليشات الاختبارات (489 ملفاً)
              </h2>
              <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                مفهرسة بالكامل من الحقائب الرسمية الـ 14، كليشات ومرايا الاختبارات الـ 63، حقيبة المدير 1448هـ، حقيبة التوجيه الطلابي، واللجان.
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold">
            النتائج: {total}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCollection('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              selectedCollection === ''
                ? 'bg-[#1B5E4B] text-white'
                : 'bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#E2E6EC]'
            }`}
          >
            الكل
          </button>
          {collections.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setSelectedCollection(c.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                selectedCollection === c.value
                  ? 'bg-[#1B5E4B] text-white'
                  : 'bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#E2E6EC]'
              }`}
            >
              {c.label} {counts[c.value] !== undefined ? `(${counts[c.value]})` : ''}
            </button>
          ))}
        </div>

        <div className="relative">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#8A94A6] absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم الملف أو المادة أو المجلد (مثال: كليشة، رياضيات، غياب، محضر، لجان)..."
            className="w-full ps-9 pe-3 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] text-xs"
          />
        </div>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-10 text-center text-xs text-[#5A6577]">
          جارٍ تحميل فهرس المكتبة المرجعية...
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-10 text-center text-xs text-[#5A6577]">
          لا توجد ملفات مطابقة لبحثك.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-[#1B5E4B]/50 transition"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] font-mono text-[10px] font-bold uppercase">
                    {item.extension}
                  </span>
                  <span className="text-[10px] font-mono text-[#7A869A]">{formatBytes(item.size_bytes)}</span>
                </div>
                <div className="flex items-start gap-2">
                  <DocumentTextIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0 mt-0.5" />
                  <h3 className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4] leading-snug line-clamp-2">
                    {item.title}
                  </h3>
                </div>
                {item.subfolder && (
                  <p className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF] truncate" title={item.subfolder}>
                    المسار: {item.subfolder}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9] dark:border-[#2B3036]">
                <span className="text-[10px] font-mono text-[#8A94A6]">{item.id}</span>
                <a
                  href={`/principal/digital-library/reference/${item.id}/download`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#1B5E4B] hover:bg-[#144839] text-white text-[11px] font-semibold"
                >
                  <ArrowDownTrayIcon className="w-3.5 h-3.5" />
                  <span>تحميل</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
