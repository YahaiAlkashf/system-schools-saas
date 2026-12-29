import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    ArrowPathIcon,
    CheckCircleIcon,
    LockClosedIcon,
    ShieldCheckIcon,
    Squares2X2Icon,
    UserPlusIcon,
} from '@heroicons/react/24/outline';

export default function ToolkitsWorkspace({ schoolName, roles = [], staff = [] }) {
    const [toolkits, setToolkits] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [savingKey, setSavingKey] = useState(null);
    const [resetting, setResetting] = useState(false);
    const [toast, setToast] = useState('');
    const [expandedDelegate, setExpandedDelegate] = useState(null);

    const fetchToolkits = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/toolkits/data');
            setToolkits(data.toolkits || []);
            setStats(data.stats || {});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchToolkits();
    }, []);

    const saveToolkit = async (tk, patch = {}) => {
        const payload = {
            is_enabled: patch.is_enabled ?? tk.is_enabled,
            allowed_roles: patch.allowed_roles ?? tk.allowed_roles,
            allowed_user_ids: patch.allowed_user_ids ?? tk.allowed_user_ids,
        };

        setSavingKey(tk.key);
        try {
            const { data } = await axios.put(`/principal/toolkits/${tk.key}`, payload);
            setToast(data.message);
            setToolkits((prev) =>
                prev.map((item) => (item.key === tk.key ? { ...item, ...payload } : item))
            );
            setStats((prev) => {
                const updated = toolkits.map((item) =>
                    item.key === tk.key ? { ...item, ...payload } : item
                );
                return {
                    total: updated.length,
                    enabled: updated.filter((i) => i.is_enabled).length,
                    disabled: updated.filter((i) => !i.is_enabled).length,
                };
            });
        } finally {
            setSavingKey(null);
        }
    };

    const toggleRole = (tk, roleValue) => {
        const exists = tk.allowed_roles.includes(roleValue);
        const nextRoles = exists
            ? tk.allowed_roles.filter((r) => r !== roleValue)
            : [...tk.allowed_roles, roleValue];
        saveToolkit(tk, { allowed_roles: nextRoles });
    };

    const toggleUser = (tk, userId) => {
        const exists = tk.allowed_user_ids.includes(userId);
        const nextUsers = exists
            ? tk.allowed_user_ids.filter((id) => id !== userId)
            : [...tk.allowed_user_ids, userId];
        saveToolkit(tk, { allowed_user_ids: nextUsers });
    };

    const handleResetDefaults = async () => {
        setResetting(true);
        try {
            const { data } = await axios.post('/principal/toolkits/reset-defaults');
            setToast(data.message);
            await fetchToolkits();
        } finally {
            setResetting(false);
        }
    };

    return (
        <div dir="rtl" className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <Squares2X2Icon className="h-6 w-6 text-emerald-200" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">إدارة الحقائب التنظيمية وتفويض الصلاحيات</h1>
                        <p className="text-xs text-emerald-100">
                            {schoolName} — تحكم كمدير مدرسة في فتح أو إغلاق أي حقيبة وتحديد الأدوار والمنسوبين المسموح لهم بالوصول إليها
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleResetDefaults}
                    disabled={resetting}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25 disabled:opacity-50"
                >
                    <ArrowPathIcon className="h-4 w-4" />
                    {resetting ? 'جاري الاستعادة...' : 'استعادة الافتراضي'}
                </button>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">إجمالي الحقائب التنظيمية</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{stats.total ?? 17}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">حقائب مفتوحة ومفعّلة</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">{stats.enabled ?? 17}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">حقائب مغلقة / مخفية</div>
                    <div className="mt-1 text-2xl font-bold text-rose-600">{stats.disabled ?? 0}</div>
                </div>
            </div>

            {/* Toolkits Grid */}
            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-400">
                    جاري تحميل مصفوفة الحقائب التنظيمية...
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {toolkits.map((tk) => {
                        const isBusy = savingKey === tk.key;
                        return (
                            <div
                                key={tk.key}
                                className={`rounded-2xl border p-5 shadow-sm transition ${
                                    tk.is_enabled
                                        ? 'border-slate-200 bg-white dark:border-[#2B3036] dark:bg-[#1E2328]'
                                        : 'border-rose-200 bg-rose-50/40 dark:border-rose-900/40 dark:bg-[#231C1E]'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3">
                                        <div
                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                                tk.is_enabled
                                                    ? 'bg-[#EEF5F2] text-[#1B5E4B]'
                                                    : 'bg-rose-100 text-rose-700'
                                            }`}
                                        >
                                            <span className="material-symbols-outlined text-[20px]">{tk.icon}</span>
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                {tk.code && (
                                                    <span className="rounded-md bg-[#1B5E4B]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#1B5E4B] dark:bg-[#2D8A6E]/25 dark:text-[#7AC7AE]">
                                                        {tk.code}
                                                    </span>
                                                )}
                                                <div className="flex items-center gap-2">
                                                {tk.official_code && (
                                                    <span className="rounded-md bg-[#EEF5F2] px-1.5 py-0.5 text-[10px] font-extrabold text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]">
                                                        {tk.official_code}
                                                    </span>
                                                )}
                                                <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                                                    {tk.label}
                                                </h2>
                                            </div>
                                            </div>
                                            {tk.section_label && (
                                                <div className="mt-0.5 text-[10px] font-semibold text-emerald-700/80 dark:text-emerald-300/80">
                                                    {tk.section_label}
                                                </div>
                                            )}
                                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                {tk.description}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => saveToolkit(tk, { is_enabled: !tk.is_enabled })}
                                        className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                            tk.is_enabled
                                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                                : 'bg-rose-600 text-white hover:bg-rose-700'
                                        } disabled:opacity-50`}
                                    >
                                        {tk.is_enabled ? (
                                            <>
                                                <CheckCircleIcon className="h-4 w-4" />
                                                مفتوحة
                                            </>
                                        ) : (
                                            <>
                                                <LockClosedIcon className="h-4 w-4" />
                                                مغلقة
                                            </>
                                        )}
                                    </button>
                                </div>

                                {/* Role Permissions */}
                                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-[#2B3036]">
                                    <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-slate-500">
                                        <span className="flex items-center gap-1">
                                            <ShieldCheckIcon className="h-4 w-4 text-[#1B5E4B]" />
                                            الأدوار المسموح لها بفتح الحقيبة:
                                        </span>
                                        {staff.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setExpandedDelegate(
                                                        expandedDelegate === tk.key ? null : tk.key
                                                    )
                                                }
                                                className="inline-flex items-center gap-1 text-[#1B5E4B] hover:underline"
                                            >
                                                <UserPlusIcon className="h-3.5 w-3.5" />
                                                تفويض أشخاص ({tk.allowed_user_ids.length})
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {roles.map((r) => {
                                            const active = tk.allowed_roles.includes(r.value);
                                            return (
                                                <button
                                                    key={r.value}
                                                    type="button"
                                                    disabled={!tk.is_enabled || isBusy}
                                                    onClick={() => toggleRole(tk, r.value)}
                                                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                                                        active && tk.is_enabled
                                                            ? 'border-[#1B5E4B] bg-[#EEF5F2] text-[#1B5E4B]'
                                                            : 'border-slate-200 bg-slate-50 text-slate-400 hover:bg-slate-100 dark:border-[#2B3036] dark:bg-[#252A30]'
                                                    } disabled:cursor-not-allowed disabled:opacity-50`}
                                                >
                                                    {active ? '✓ ' : '+ '}
                                                    {r.label}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {expandedDelegate === tk.key && staff.length > 0 && (
                                        <div className="mt-3 max-h-36 space-y-1 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-2.5 dark:border-[#2B3036] dark:bg-[#161A1E]">
                                            <div className="mb-1 text-[11px] font-bold text-slate-500">
                                                تفويض استثنائي لموظف محدد (يفتح الحقيبة له حتى لو كان دوره غير محدد):
                                            </div>
                                            <div className="flex flex-wrap gap-1.5">
                                                {staff.map((u) => {
                                                    const checked = tk.allowed_user_ids.includes(u.id);
                                                    return (
                                                        <button
                                                            key={u.id}
                                                            type="button"
                                                            disabled={!tk.is_enabled || isBusy}
                                                            onClick={() => toggleUser(tk, u.id)}
                                                            className={`rounded-lg border px-2 py-1 text-[11px] transition ${
                                                                checked
                                                                    ? 'border-amber-500 bg-amber-50 font-bold text-amber-800'
                                                                    : 'border-slate-200 bg-white text-slate-600'
                                                            }`}
                                                        >
                                                            {u.name}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
