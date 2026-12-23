import { useState } from 'react';
import axios from 'axios';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { confirmDialog } from '../../../Context/ConfirmContext';

export default function OwnerExpensesSection({ expenses = [], onChanged }) {
    const [savingExp, setSavingExp] = useState(false);
    const [expForm, setExpForm] = useState({
        title: '',
        category: 'opex_monthly',
        amount: '',
        billing_cycle: 'monthly',
        expense_date: new Date().toISOString().slice(0, 10),
        notes: '',
    });

    const handleAddExpense = async (e) => {
        e.preventDefault();
        setSavingExp(true);
        try {
            const res = await axios.post('/super-admin/owner-finance/expenses', expForm);
            setExpForm({ ...expForm, title: '', amount: '', notes: '' });
            onChanged?.(res.data.message);
        } finally {
            setSavingExp(false);
        }
    };

    const handleDeleteExpense = async (id) => {
        if (!(await confirmDialog({
            title: 'حذف المصروف',
            message: 'هل أنت متأكد من حذف هذا المصروف من السجل المالي؟',
            confirmText: 'نعم، احذف',
            variant: 'danger',
        }))) return;
        const res = await axios.delete(`/super-admin/owner-finance/expenses/${id}`);
        onChanged?.(res.data.message);
    };

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form onSubmit={handleAddExpense} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                    <PlusIcon className="h-5 w-5 text-[#1B5E4B]" />
                    تسجيل مصروف منصة (CAPEX / OPEX)
                </h2>
                <input
                    required
                    type="text"
                    placeholder="بيان المصروف..."
                    value={expForm.title}
                    onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                />
                <select
                    value={expForm.category}
                    onChange={(e) => setExpForm({ ...expForm, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                >
                    <option value="capex_dev">تأسيس وبرمجة (CAPEX)</option>
                    <option value="gov_licensing">رسوم واشتراكات حكومية</option>
                    <option value="opex_monthly">تشغيل وسيرفرات (OPEX)</option>
                    <option value="addons">إضافات وخدمات مساندة</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                    <input
                        required
                        type="number"
                        step="0.01"
                        placeholder="المبلغ (ر.س)"
                        value={expForm.amount}
                        onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />
                    <input
                        required
                        type="date"
                        value={expForm.expense_date}
                        onChange={(e) => setExpForm({ ...expForm, expense_date: e.target.value })}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />
                </div>
                <button
                    type="submit"
                    disabled={savingExp}
                    className="w-full rounded-xl bg-[#1B5E4B] py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                >
                    {savingExp ? 'جاري الحفظ...' : 'إضافة المصروف'}
                </button>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328] lg:col-span-2">
                <h2 className="mb-3 text-sm font-bold text-slate-800 dark:text-white">سجل المصروفات ({expenses.length})</h2>
                {expenses.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">لا توجد مصروفات مسجلة بعد.</p>
                ) : (
                    <div className="space-y-2">
                        {expenses.map((ex) => (
                            <div key={ex.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs dark:border-[#2B3036]">
                                <div>
                                    <div className="font-bold text-slate-800 dark:text-white">{ex.title}</div>
                                    <div className="text-slate-400">{ex.category_label || ex.category} • {ex.expense_date}</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-rose-600">{ex.amount} ر.س</span>
                                    <button type="button" onClick={() => handleDeleteExpense(ex.id)} className="text-rose-500 hover:text-rose-700">
                                        <TrashIcon className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
