import { useState } from 'react';
import axios from 'axios';

const CRITERIA = [
  { key: 'innovation', label: 'الابتكار والأصالة (25)', max: 25 },
  { key: 'impact', label: 'الأثر التربوي والمجتمعي (25)', max: 25 },
  { key: 'evidence', label: 'جودة الشواهد والتوثيق (25)', max: 25 },
  { key: 'sustainability', label: 'الاستدامة وقابلية التعميم (25)', max: 25 },
];

export default function BlindEvaluationCard({ item }) {
  const [scores, setScores] = useState(
    item.my_criteria || { innovation: 20, impact: 20, evidence: 20, sustainability: 20 }
  );
  const [strengths, setStrengths] = useState(item.my_strengths || '');
  const [recommendations, setRecommendations] = useState(item.my_recommendations || '');
  const [saving, setSaving] = useState(false);
  const [savedScore, setSavedScore] = useState(item.my_score ?? null);
  const [msg, setMsg] = useState(null);

  const total = CRITERIA.reduce((acc, c) => acc + Number(scores[c.key] || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMsg(null);
      const { data } = await axios.post(`/judge/submissions/${item.submission_id}/evaluate`, {
        criteria_scores: scores,
        strengths: strengths.trim() || null,
        recommendations: recommendations.trim() || null,
      });
      setSavedScore(data.evaluation?.total_score ?? total);
      setMsg(data.message);
    } catch (err) {
      setMsg(err.response?.data?.message || 'تعذر حفظ التقييم.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded bg-[#1E3A5F] text-white font-mono text-xs font-bold">
              {item.blind_code}
            </span>
            <span className="text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">{item.track_label}</span>
          </div>
          <h3 className="text-sm font-bold mt-1.5">{item.title}</h3>
        </div>
        <div className="text-left">
          <div className="text-[11px] text-[#5A6577]">الدرجة المحتسبة (MID-J05)</div>
          <div className="text-xl font-extrabold font-mono text-[#1B5E4B] dark:text-[#7AC7AE]">{savedScore ?? total} / 100</div>
        </div>
      </div>

      <p className="text-xs text-[#4A5568] dark:text-[#CBD5E1] leading-relaxed">{item.summary}</p>

      {msg && (
        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {msg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CRITERIA.map((c) => (
            <div key={c.key} className="space-y-1">
              <label className="text-[11px] font-semibold text-[#374151] dark:text-[#D1D5DB]">{c.label}</label>
              <input
                type="number"
                min="0"
                max={c.max}
                step="0.5"
                value={scores[c.key] ?? 0}
                onChange={(e) => setScores((p) => ({ ...p, [c.key]: Number(e.target.value) }))}
                className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-1.5 text-xs font-mono"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <textarea
            rows={2}
            value={strengths}
            onChange={(e) => setStrengths(e.target.value)}
            placeholder="أبرز نقاط القوة..."
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs"
          />
          <textarea
            rows={2}
            value={recommendations}
            onChange={(e) => setRecommendations(e.target.value)}
            placeholder="التوصيات التطويرية..."
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {saving ? 'جارٍ الاعتماد...' : 'اعتماد تقييم استمارة MID-J05'}
          </button>
        </div>
      </form>
    </div>
  );
}
