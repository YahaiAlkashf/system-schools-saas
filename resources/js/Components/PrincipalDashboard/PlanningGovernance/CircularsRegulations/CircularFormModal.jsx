import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { CIRCULAR_CATEGORIES, TARGET_AUDIENCES, formatFileSize } from './circularsData';

const BASE_URL = '/principal/planning-governance/circulars-regulations';

const inputCls =
  'w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]';

function getTodayHijri() {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value || '1448';
    const m = parts.find((p) => p.type === 'month')?.value || '01';
    const d = parts.find((p) => p.type === 'day')?.value || '01';
    return `${y}/${m}/${d}`;
  } catch {
    return '1448/01/01';
  }
}

export default function CircularFormModal({ isOpen, onClose, initialData, onSuccess }) {
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [category, setCategory] = useState(CIRCULAR_CATEGORIES[0]);
  const [targetAudience, setTargetAudience] = useState(TARGET_AUDIENCES[0]);
  const [issueDate, setIssueDate] = useState('');
  const [content, setContent] = useState('');

  // Track existing server attachments separately from newly selected File objects
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState([]);
  const [newFiles, setNewFiles] = useState([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setTitle(initialData.title || '');
      setReferenceNumber(initialData.referenceNumber || '');
      setCategory(initialData.category || CIRCULAR_CATEGORIES[0]);
      setTargetAudience(initialData.targetAudience || TARGET_AUDIENCES[0]);
      setIssueDate(initialData.issueDate || getTodayHijri());
      setContent(initialData.content || '');
      setExistingAttachments(initialData.attachments || []);
    } else {
      setTitle('');
      setReferenceNumber('');
      setCategory(CIRCULAR_CATEGORIES[0]);
      setTargetAudience(TARGET_AUDIENCES[0]);
      setIssueDate(getTodayHijri());
      setContent('');
      setExistingAttachments([]);
    }
    setRemovedAttachmentIds([]);
    setNewFiles([]);
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const isEdit = Boolean(initialData);

  const handleFilesSelected = (e) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    const mapped = selected.map((file) => ({
      id: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      size: file.size,
      file,
    }));

    setNewFiles((prev) => [...prev, ...mapped]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveExisting = (attId) => {
    setExistingAttachments((prev) => prev.filter((a) => a.id !== attId));
    setRemovedAttachmentIds((prev) => [...prev, attId]);
  };

  const handleRemoveNew = (tempId) => {
    setNewFiles((prev) => prev.filter((f) => f.id !== tempId));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('عنوان التعميم أو اللائحة مطلوب.');
      return;
    }

    setSaving(true);
    setError('');

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('category', category);
    if (referenceNumber.trim()) formData.append('reference_number', referenceNumber.trim());
    if (targetAudience) formData.append('target_audience', targetAudience);
    if (issueDate.trim()) formData.append('issue_date', issueDate.trim());
    // content is nullable
    formData.append('content', content.trim());

    removedAttachmentIds.forEach((id) => {
      formData.append('removed_attachment_ids[]', String(id));
    });

    newFiles.forEach((item) => {
      formData.append('files[]', item.file);
    });

    try {
      let res;
      if (isEdit) {
        formData.append('_method', 'PUT');
        res = await axios.post(`${BASE_URL}/${initialData.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await axios.post(BASE_URL, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      onSuccess(res.data.message || (isEdit ? 'تم تحديث التعميم بنجاح.' : 'تم إنشاء التعميم بنجاح.'));
      onClose();
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors).flat()[0];
        setError(firstError || 'يرجى التحقق من البيانات المدخلة.');
      } else {
        setError(err.response?.data?.message || 'حدث خطأ أثناء حفظ التعميم.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-2xl shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <div>
            <h3 className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4]">
              {isEdit ? 'تعديل التعميم / اللائحة' : 'إنشاء تعميم جديد'}
            </h3>
            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
              يمكنك كتابة نص التعميم، أو إرفاق ملفات، أو كليهما معاً (كلاهما اختياري)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#8A94A6] hover:text-[#1A202C] dark:hover:text-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] dark:border-[#7F1D1D] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                عنوان التعميم / اللائحة <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: تنظيم الاختبارات الفصلية والجدول الزمني"
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">رقم التعميم</label>
              <input
                type="text"
                dir="ltr"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="48/130"
                className={`${inputCls} text-left font-mono`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">التصنيف</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                {CIRCULAR_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الفئة المستهدفة</label>
              <select value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} className={inputCls}>
                {TARGET_AUDIENCES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">تاريخ الصدور (هجري)</label>
              <input
                type="text"
                dir="ltr"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                placeholder="1448/01/01"
                className={`${inputCls} text-left font-mono`}
              />
            </div>
          </div>

          {/* Optional Text Content */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                نص التعميم / التفاصيل
              </label>
              <span className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF]">اختياري</span>
            </div>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="اكتب نص التعميم أو التوجيه هنا (يمكن تركه فارغاً والاكتفاء برفع ملفات)..."
              className={inputCls}
            />
          </div>

          {/* Optional Multi-File Upload */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                المرفقات (ملفات PDF / Word / صور)
              </label>
              <span className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF]">اختياري — بحد أقصى 10MB للملف</span>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#D4DAE2] dark:border-[#2B3036] hover:border-[#1B5E4B] dark:hover:border-[#2D8A6E] rounded-lg p-5 text-center bg-[#F7F8FA] dark:bg-[#14171A] transition-colors cursor-pointer"
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                onChange={handleFilesSelected}
                className="hidden"
              />
              <span className="material-symbols-outlined text-[28px] text-[#1B5E4B] dark:text-[#7AC7AE]">
                upload_file
              </span>
              <p className="text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] mt-1">
                اضغط لاختيار ملفات أو إرفاق مستندات التعميم
              </p>
              <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
                PDF, Word, Excel, PNG, JPG
              </p>
            </div>

            {(existingAttachments.length > 0 || newFiles.length > 0) && (
              <div className="space-y-1.5 pt-1">
                {existingAttachments.map((att) => (
                  <div
                    key={`ex-${att.id}`}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0">
                        description
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#1A202C] dark:text-[#ECEFF4] truncate">{att.name}</p>
                        <p className="text-[10px] text-[#5A6577] dark:text-[#9AA3AF]" dir="ltr">
                          {formatFileSize(att.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveExisting(att.id)}
                      className="text-[#B91C1C] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1F22] p-1 rounded cursor-pointer shrink-0"
                      title="حذف المرفق"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                ))}

                {newFiles.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-md bg-[#EEF5F2]/60 dark:bg-[#1F332C]/50 border border-[#BFE0D2] dark:border-[#2D8A6E]/50"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0">
                        upload_file
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#1A202C] dark:text-[#ECEFF4] truncate">{item.name}</p>
                        <p className="text-[10px] text-[#1B5E4B] dark:text-[#7AC7AE]" dir="ltr">
                          {formatFileSize(item.size)} • جديد
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveNew(item.id)}
                      className="text-[#B91C1C] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1F22] p-1 rounded cursor-pointer shrink-0"
                      title="إزالة الملف"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-[#4A5568] dark:text-[#D1D5DB] text-xs font-semibold hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#144839] dark:bg-[#2D8A6E] dark:hover:bg-[#24725A] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {saving ? 'جاري الحفظ...' : isEdit ? 'حفظ التعديلات' : 'حفظ ونشر التعميم'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
