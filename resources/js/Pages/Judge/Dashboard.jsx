import { Head } from '@inertiajs/react';
import JudgeLayout from '../../Layouts/JudgeLayout';
import BlindEvaluationCard from '../../Components/JudgeDashboard/BlindEvaluationCard';

export default function Dashboard({ assignments = [] }) {
  return (
    <JudgeLayout>
      <Head title="بوابة التحكيم السري — برنامج مِدراك الوطني للتميز" />

      {assignments.length === 0 ? (
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-10 text-center text-xs text-[#5A6577]">
          لا توجد مشاركات مسندة إليك للتحكيم حالياً.
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((item) => (
            <BlindEvaluationCard key={item.assignment_id} item={item} />
          ))}
        </div>
      )}
    </JudgeLayout>
  );
}
