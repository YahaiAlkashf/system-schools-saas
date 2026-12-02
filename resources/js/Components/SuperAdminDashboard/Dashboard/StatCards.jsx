import StatCard from './StatCard';

export default function StatCards({ stats, loading = false }) {
  const totalSchools = stats ? Number(stats.total_schools).toLocaleString('en-US') : '0';
  const newSchools = stats ? `+${stats.new_schools_this_month} مدارس جديدة` : '+0 جديدة';
  const totalUsers = stats ? Number(stats.total_users).toLocaleString('en-US') : '0';
  const teachersCount = stats ? stats.total_teachers : 0;
  const studentsCount = stats ? stats.total_students : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <StatCard
        eyebrow="سجل المؤسسات والتراخيص"
        title="إجمالي المدارس المشتركة"
        icon="apartment"
        iconBg="bg-[#EEF5F2] dark:bg-[#1F332C]"
        iconColor="border-[#C6DED4] dark:border-[#2C4B40] text-[#1B5E4B] dark:text-[#7AC7AE]"
        value={loading ? '...' : totalSchools}
        suffix="مدرسة مسجلة بالنظام"
        footerBadge={{
          icon: 'trending_up',
          label: newSchools,
          className: 'text-[#1B5E4B] dark:text-[#7AC7AE] bg-[#EEF5F2] dark:bg-[#1F332C] border-[#C6DED4] dark:border-[#2C4B40]',
        }}
        footerHint="خلال الشهر الجاري"
      />
      <StatCard
        eyebrow="نشاط المنظومة التعليمية"
        title="إجمالي المستخدمين المسجلين"
        icon="groups"
        iconBg="bg-[#EEF2F7] dark:bg-[#1E293B]"
        iconColor="border-[#CBD5E1] dark:border-[#334155] text-[#1F3A5F] dark:text-[#93C5FD]"
        value={loading ? '...' : totalUsers}
        suffix="مستخدم نشط عبر النظام"
        footerBadge={{
          icon: 'verified',
          label: 'بيانات حية مباشرة',
          className: 'text-[#1F3A5F] dark:text-[#93C5FD] bg-[#EEF2F7] dark:bg-[#1E293B] border-[#CBD5E1] dark:border-[#334155]',
        }}
        footerHint={`${teachersCount} معلم • ${studentsCount} طالب`}
      />
    </div>
  );
}
