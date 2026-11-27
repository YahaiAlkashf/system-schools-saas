import StatCard from './StatCard';

export default function StatCards({ stats, loading = false }) {
  const totalSchools = stats ? Number(stats.total_schools).toLocaleString('ar-SA') : '0';
  const newSchools = stats ? `+${stats.new_schools_this_month} مدارس جديدة` : '+0 جديدة';
  const totalUsers = stats ? Number(stats.total_users).toLocaleString('ar-SA') : '0';
  const teachersCount = stats ? stats.total_teachers : 0;
  const studentsCount = stats ? stats.total_students : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <StatCard
        eyebrow="سجل المؤسسات والتراخيص"
        title="إجمالي المدارس المشتركة"
        icon="apartment"
        iconBg="bg-blue-600/10"
        iconColor="border-blue-500/20 text-blue-600 dark:text-blue-400"
        value={loading ? '...' : totalSchools}
        suffix="مدرسة مسجلة بالنظام"
        footerBadge={{
          icon: 'trending_up',
          label: newSchools,
          className: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30 dark:border-emerald-500/20',
        }}
        footerHint="خلال الشهر الجاري"
      />
      <StatCard
        eyebrow="نشاط المنظومة التعليمية"
        title="إجمالي المستخدمين المسجلين"
        icon="groups"
        iconBg="bg-sky-500/10"
        iconColor="border-sky-500/20 text-sky-600 dark:text-sky-400"
        value={loading ? '...' : totalUsers}
        suffix="مستخدم نشط عبر النظام"
        footerBadge={{
          icon: 'verified',
          label: 'بيانات حية مباشرة',
          className: 'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/30 dark:border-blue-500/20',
        }}
        footerHint={`${teachersCount} معلم • ${studentsCount} طالب`}
      />
    </div>
  );
}
