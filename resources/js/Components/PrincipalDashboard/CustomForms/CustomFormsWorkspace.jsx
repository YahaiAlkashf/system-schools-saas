import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState } from 'react';
import { usePage } from '@inertiajs/react';
import axios from 'axios';
import {
  AdjustmentsHorizontalIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  DocumentPlusIcon,
  ExclamationCircleIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import FormsWorkspace from '../FormEngine/FormsWorkspace';
import CustomFormBuilder from './CustomFormBuilder';
import { createEmptyCustomDraft } from './customFormsConstants';

export default function CustomFormsWorkspace({ initialTemplates = [] }) {
  const { props } = usePage();
  const user = props.auth?.user;
  const branding = props.auth?.branding;

  const [templates, setTemplates] = useState(initialTemplates);
  const [mode, setMode] = useState('manage'); // 'manage' | 'builder' | 'use'
  const [draft, setDraft] = useState(createEmptyCustomDraft);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const openNewBuilder = () => {
    setDraft(createEmptyCustomDraft());
    setErrorMsg('');
    setMode('builder');
  };

  const openEditBuilder = (tpl) => {
    setDraft({
      id: tpl.customTemplateId,
      title: tpl.title || '',
      subtitle: tpl.subtitle || '',
      department: tpl.department || 'planning_governance',
      section: tpl.section || 'custom',
      is_confidential: Boolean(tpl.isConfidential),
      show_seal: tpl.showSeal !== false,
      is_active: tpl.is_active !== false,
      sections: Array.isArray(tpl.sections) ? JSON.parse(JSON.stringify(tpl.sections)) : [],
      signatures: Array.isArray(tpl.signatures) ? JSON.parse(JSON.stringify(tpl.signatures)) : [],
    });
    setErrorMsg('');
    setMode('builder');
  };

  const handleSaveTemplate = async () => {
    if (!draft.title.trim()) {
      setErrorMsg('يرجى كتابة عنوان المسودة المخصصة.');
      return;
    }
    if (draft.sections.length === 0) {
      setErrorMsg('يجب إضافة قسم واحد على الأقل داخل المسودة.');
      return;
    }

    setSaving(true);
    setErrorMsg('');

    const payload = {
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim() || null,
      department: draft.department,
      section: draft.section,
      icon: 'post_add',
      is_confidential: draft.is_confidential,
      show_seal: draft.show_seal,
      is_active: draft.is_active,
      schema_json: {
        sections: draft.sections,
        signatures: draft.signatures,
      },
    };

    try {
      const res = draft.id
        ? await axios.put(`/principal/custom-forms/templates/${draft.id}`, payload)
        : await axios.post('/principal/custom-forms/templates', payload);

      const saved = res.data.template;
      setTemplates((prev) => {
        const exists = prev.some((t) => t.customTemplateId === saved.customTemplateId);
        return exists
          ? prev.map((t) => (t.customTemplateId === saved.customTemplateId ? saved : t))
          : [saved, ...prev];
      });
      showToast(res.data.message || 'تم حفظ المسودة المخصصة بنجاح.');
      setMode('manage');
    } catch (error) {
      const errs = error.response?.data?.errors;
      if (errs) {
        setErrorMsg(Object.values(errs).flat()[0] || 'يرجى التحقق من البيانات المدخلة.');
      } else {
        setErrorMsg(error.response?.data?.message || 'حدث خطأ أثناء حفظ المسودة.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTemplate = async (tpl) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف المسودة المخصصة «${tpl.title}»؟`))) return;
    setDeletingId(tpl.customTemplateId);
    try {
      const res = await axios.delete(`/principal/custom-forms/templates/${tpl.customTemplateId}`);
      setTemplates((prev) => prev.filter((t) => t.customTemplateId !== tpl.customTemplateId));
      showToast(res.data.message || 'تم حذف المسودة المخصصة.');
    } catch {
      showToast('تعذر حذف المسودة.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      {toast && (
        <div
          className={`no-print fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-sm text-xs font-semibold ${
            toast.type === 'error'
              ? 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] dark:border-[#7F1D1D] text-[#B91C1C] dark:text-[#FCA5A5]'
              : 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#BFE0D2] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE]'
          }`}
        >
          {toast.type === 'error' ? (
            <ExclamationCircleIcon className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircleIcon className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {mode === 'use' ? (
        <div className="space-y-4">
          <div className="no-print flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMode('manage')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
            >
              <ArrowRightIcon className="w-4 h-4" />
              <span>العودة لإدارة القوالب</span>
            </button>
          </div>
          <FormsWorkspace
            pageTitle="تعبئة وإصدار المسودات المخصصة"
            pageSubtitle="اختر أي مسودة مخصصة لتعبئتها وإصدارها بالختم والتوقيع التلقائي."
            schemas={templates.filter((t) => t.is_active !== false)}
            disableAutoCustomFetch
            onlyCustomRecords
          />
        </div>
      ) : mode === 'builder' ? (
        <CustomFormBuilder
          draft={draft}
          setDraft={setDraft}
          saving={saving}
          errorMsg={errorMsg}
          user={user}
          branding={branding}
          onSave={handleSaveTemplate}
          onCancel={() => setMode('manage')}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                المسودات المخصصة للمدرسة
              </h1>
              <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
                أنشئ مسودات ونماذج جديدة خاصة بمدرستك، وستُحفظ لديك وتظهر تلقائياً في القسم المختار بالختم والتوقيع التلقائي.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {templates.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMode('use')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#1B5E4B] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] text-xs font-semibold cursor-pointer"
                >
                  <PencilSquareIcon className="w-4 h-4" />
                  <span>تعبئة وإصدار مسودة</span>
                </button>
              )}

              <button
                type="button"
                onClick={openNewBuilder}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
              >
                <PlusIcon className="w-4 h-4" />
                <span>إنشاء مسودة جديدة</span>
              </button>
            </div>
          </div>

          {templates.length === 0 ? (
            <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center mx-auto">
                <DocumentPlusIcon className="w-6 h-6" />
              </div>
              <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                لا توجد مسودات مخصصة بعد
              </h2>
              <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] max-w-md mx-auto">
                يمكنك تصميم أي مسودة أو محضر خاص بمدرستك (بحقول مخصصة وجدول أعضاء بتوقيع) وحفظه لتستخدمه وتطبعه في أي وقت.
              </p>
              <button
                type="button"
                onClick={openNewBuilder}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold cursor-pointer"
              >
                <PlusIcon className="w-4 h-4" />
                <span>ابدأ بإنشاء أول مسودة مخصصة</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((tpl) => (
                <div
                  key={tpl.customTemplateId}
                  className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#EEF2F7] dark:bg-[#1E293B] text-[#1F3A5F] dark:text-[#93C5FD] text-[10.5px] font-bold">
                        {tpl.code}
                      </span>
                      <span className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF] font-semibold">
                        {tpl.department_label}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">{tpl.title}</h3>
                    {tpl.subtitle && (
                      <p className="text-[11.5px] text-[#5A6577] dark:text-[#9AA3AF]">{tpl.subtitle}</p>
                    )}
                    <div className="text-[10.5px] text-[#7A869A]">
                      عدد الأقسام: {tpl.sections?.length || 0} • آخر تحديث: {tpl.updated_at}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[#F0F2F5] dark:border-[#252A30] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setMode('use')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold cursor-pointer"
                    >
                      <PencilSquareIcon className="w-3.5 h-3.5" />
                      <span>تعبئة</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditBuilder(tpl)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#F3F5F7] dark:bg-[#252A30] text-[#374151] dark:text-[#D1D5DB] text-[11px] font-semibold cursor-pointer"
                      >
                        <AdjustmentsHorizontalIcon className="w-3.5 h-3.5" />
                        <span>تعديل القالب</span>
                      </button>

                      <button
                        type="button"
                        disabled={deletingId === tpl.customTemplateId}
                        onClick={() => handleDeleteTemplate(tpl)}
                        className="inline-flex items-center p-1.5 rounded bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] cursor-pointer disabled:opacity-50"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
