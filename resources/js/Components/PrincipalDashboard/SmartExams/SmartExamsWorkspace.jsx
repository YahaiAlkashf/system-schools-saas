import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import axios from 'axios';
import QRCode from 'qrcode';
import {
  ArrowDownTrayIcon,
  CameraIcon,
  ChartBarSquareIcon,
  CheckBadgeIcon,
  ClipboardDocumentListIcon,
  ExclamationTriangleIcon,
  PhotoIcon,
  PlusIcon,
  PrinterIcon,
  QrCodeIcon,
  SparklesIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import SubjectBagsBar from './SubjectBagsBar';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

const OPTIONS_KEYS = ['A', 'B', 'C', 'D'];

export default function SmartExamsWorkspace({
  schoolName = '',
  students = [],
  bloomLevels = [],
  difficulties = [],
}) {
  const [activeTab, setActiveTab] = useState('questions');
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [summary, setSummary] = useState({ total_questions: 0, total_exams: 0, total_submissions: 0 });
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [examQuestionSubjectFilter, setExamQuestionSubjectFilter] = useState('');
  const [questions, setQuestions] = useState([]);
  const [exams, setExams] = useState([]);
  const [feedback, setFeedback] = useState(null);

  // Selected exam analytics / grading / OMR
  const [selectedExamId, setSelectedExamId] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [omrQrUrl, setOmrQrUrl] = useState('');
  const [showOmrModal, setShowOmrModal] = useState(false);

  // Add Question Modal
  const [showQModal, setShowQModal] = useState(false);
  const [savingQ, setSavingQ] = useState(false);
  const [qForm, setQForm] = useState({
    subject_name: '',
    grade_name: '',
    unit_name: '',
    bloom_level: bloomLevels[1]?.value || 'understanding',
    difficulty: 'medium',
    question_text: '',
    options: { A: '', B: '', C: '', D: '' },
    correct_option: 'A',
    points: 2,
  });

  // Create Exam Modal
  const [showExamModal, setShowExamModal] = useState(false);
  const [savingExam, setSavingExam] = useState(false);
  const [examForm, setExamForm] = useState({
    title: '',
    subject_name: '',
    grade_name: '',
    exam_date: new Date().toISOString().slice(0, 10),
    duration_min: 45,
    question_ids: [],
  });

  // Quick Auto-Grade Form (supports both manual entry & AI photo grading)
  const [gradeMode, setGradeMode] = useState('photo'); // 'photo' | 'manual'
  const [gradeStudentId, setGradeStudentId] = useState('');
  const [gradeStudentName, setGradeStudentName] = useState('');
  const [gradeClassroom, setGradeClassroom] = useState('');
  const [gradeAnswers, setGradeAnswers] = useState({});
  const [savingGrade, setSavingGrade] = useState(false);

  // AI Photo Grading state
  const photoInputRef = useRef(null);
  const [sheetFile, setSheetFile] = useState(null);
  const [sheetPreviewUrl, setSheetPreviewUrl] = useState('');
  const [autoSavePhoto, setAutoSavePhoto] = useState(false);
  const [analyzingPhoto, setAnalyzingPhoto] = useState(false);
  const [aiGradeResult, setAiGradeResult] = useState(null);
  const [aiGradeError, setAiGradeError] = useState(null);

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/smart-exams/data');
      setSummary(data.summary || {});
      setSubjects(data.subjects || []);
      setQuestions(data.questions || []);
      setExams(data.exams || []);
      if (!selectedExamId && data.exams?.length > 0) {
        setSelectedExamId(String(data.exams[0].id));
      }
    } catch {
      showToast('تعذّر تحميل بيانات منظومة الاختبارات.', 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedExamId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fetchAnalytics = useCallback(async (examId) => {
    if (!examId) {
      setAnalytics(null);
      return;
    }
    try {
      const { data } = await axios.get(`/principal/smart-exams/exams/${examId}/analytics`);
      setAnalytics(data);
      const initAns = {};
      (data.questions || []).forEach((q) => {
        initAns[String(q.id)] = '';
      });
      setGradeAnswers(initAns);
    } catch {
      setAnalytics(null);
    }
  }, []);

  useEffect(() => {
    if (selectedExamId) {
      fetchAnalytics(selectedExamId);
    }
  }, [selectedExamId, fetchAnalytics]);

  const handleSeedQuestions = async () => {
    setSeeding(true);
    try {
      const { data } = await axios.post('/principal/smart-exams/seed-questions');
      showToast(data.message || 'تمت تهيئة بنك الأسئلة.');
      fetchData();
    } catch {
      showToast('تعذّر تهيئة الأسئلة.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const allSubjectBags = useMemo(() => subjects, [subjects]);

  const filteredQuestions = useMemo(() => {
    if (!selectedSubject) return questions;
    return questions.filter((q) => q.subject_name === selectedSubject);
  }, [questions, selectedSubject]);

  const questionsPag = usePagination(filteredQuestions, 10);
  const submissionsPag = usePagination(analytics?.submissions || [], 10);

  const examModalQuestions = useMemo(() => {
    if (!examQuestionSubjectFilter) return questions;
    return questions.filter((q) => q.subject_name === examQuestionSubjectFilter);
  }, [questions, examQuestionSubjectFilter]);

  const openQuestionModalForSubject = (subjectName = '') => {
    const targetSubject = subjectName || selectedSubject || allSubjectBags[0]?.name || '';
    setQForm((prev) => ({
      ...prev,
      subject_name: targetSubject,
    }));
    setShowQModal(true);
  };

  const handleAddSubjectBag = async (trimmed) => {
    try {
      await axios.post('/principal/curriculum-portal/subjects', { name: trimmed });
      setSelectedSubject(trimmed);
      showToast(`تم حفظ حقيبة مادة «${trimmed}» وربطها بمواد المدرسة.`);
      await fetchData();
      return true;
    } catch (err) {
      if (err.response?.status === 422 && allSubjectBags.some((s) => s.name === trimmed)) {
        setSelectedSubject(trimmed);
        return true;
      }
      showToast(err.response?.data?.message || 'تعذّر إضافة المادة.', 'error');
      return false;
    }
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    setSavingQ(true);
    try {
      const { data } = await axios.post('/principal/smart-exams/questions', {
        ...qForm,
        points: Number(qForm.points || 1),
      });
      showToast(data.message || 'تم إضافة السؤال.');
      setShowQModal(false);
      setQForm((prev) => ({
        subject_name: selectedSubject || prev.subject_name || '',
        grade_name: prev.grade_name || '',
        unit_name: '',
        bloom_level: bloomLevels[1]?.value || 'understanding',
        difficulty: 'medium',
        question_text: '',
        options: { A: '', B: '', C: '', D: '' },
        correct_option: 'A',
        points: 2,
      }));
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من حقول السؤال والخيارات الأربعة.', 'error');
    } finally {
      setSavingQ(false);
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!(await confirmDialog('حذف السؤال من البنك؟'))) return;
    try {
      await axios.delete(`/principal/smart-exams/questions/${id}`);
      fetchData();
    } catch {
      showToast('تعذّر الحذف.', 'error');
    }
  };

  const toggleExamQuestion = (qId) => {
    setExamForm((prev) => ({
      ...prev,
      question_ids: prev.question_ids.includes(qId)
        ? prev.question_ids.filter((id) => id !== qId)
        : [...prev.question_ids, qId],
    }));
  };

  const handleSaveExam = async (e) => {
    e.preventDefault();
    if (examForm.question_ids.length === 0) {
      showToast('اختر سؤالاً واحداً على الأقل من بنك الأسئلة.', 'error');
      return;
    }
    setSavingExam(true);
    try {
      const { data } = await axios.post('/principal/smart-exams/exams', examForm);
      showToast(data.message || 'تم إنشاء الاختبار.');
      setShowExamModal(false);
      setExamForm({
        title: '',
        subject_name: selectedSubject || '',
        grade_name: '',
        exam_date: new Date().toISOString().slice(0, 10),
        duration_min: 45,
        question_ids: [],
      });
      await fetchData();
      if (data.exam?.id) setSelectedExamId(String(data.exam.id));
    } catch (err) {
      showToast(err.response?.data?.message || 'تعذّر إنشاء الاختبار.', 'error');
    } finally {
      setSavingExam(false);
    }
  };

  const handleDeleteExam = async (id) => {
    if (!(await confirmDialog('حذف هذا الاختبار وجميع نتائجه؟'))) return;
    try {
      await axios.delete(`/principal/smart-exams/exams/${id}`);
      if (String(id) === String(selectedExamId)) {
        setSelectedExamId('');
        setAnalytics(null);
      }
      fetchData();
    } catch {
      showToast('تعذّر حذف الاختبار.', 'error');
    }
  };

  const openOmrSheet = async (examId) => {
    setSelectedExamId(String(examId));
    await fetchAnalytics(examId);
    const exam = exams.find((e) => e.id === examId);
    const payload = `EXAM: ${exam?.exam_code || examId}\nSCHOOL: ${schoolName}\nTITLE: ${exam?.title || ''}`;
    try {
      const url = await QRCode.toDataURL(payload, { width: 140, margin: 1 });
      setOmrQrUrl(url);
    } catch {
      setOmrQrUrl('');
    }
    setShowOmrModal(true);
  };

  const handleSubmitGrade = async (e) => {
    e.preventDefault();
    if (!selectedExamId) return;
    setSavingGrade(true);
    try {
      const chosen = students.find((s) => String(s.id) === String(gradeStudentId));
      const { data } = await axios.post(`/principal/smart-exams/exams/${selectedExamId}/submissions`, {
        student_id: chosen ? chosen.id : null,
        student_name: chosen ? chosen.name : gradeStudentName,
        classroom_name: chosen ? `${chosen.grade || ''} ${chosen.class_section || ''}`.trim() : gradeClassroom,
        answers: gradeAnswers,
      });
      showToast(data.message || 'تم التصحيح الآلي بنجاح.');
      setGradeStudentId('');
      setGradeStudentName('');
      setAiGradeResult(null);
      setSheetFile(null);
      setSheetPreviewUrl('');
      fetchAnalytics(selectedExamId);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من اسم الطالب وإجاباته.', 'error');
    } finally {
      setSavingGrade(false);
    }
  };

  const handleSheetFileSelect = (file) => {
    if (!file) return;
    setSheetFile(file);
    setAiGradeResult(null);
    setAiGradeError(null);
    const reader = new FileReader();
    reader.onload = () => setSheetPreviewUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleAnalyzeSheetPhoto = async () => {
    if (!selectedExamId || !sheetFile) {
      showToast('يرجى اختيار الاختبار ورفع صورة ورقة إجابة الطالب أولاً.', 'error');
      return;
    }

    setAnalyzingPhoto(true);
    setAiGradeError(null);

    try {
      const chosen = students.find((s) => String(s.id) === String(gradeStudentId));
      const formData = new FormData();
      formData.append('image', sheetFile);
      if (chosen) {
        formData.append('student_id', String(chosen.id));
        formData.append('student_name', chosen.name);
        formData.append('classroom_name', `${chosen.grade || ''} ${chosen.class_section || ''}`.trim());
      } else {
        if (gradeStudentName.trim()) formData.append('student_name', gradeStudentName.trim());
        if (gradeClassroom.trim()) formData.append('classroom_name', gradeClassroom.trim());
      }
      formData.append('auto_save', autoSavePhoto ? '1' : '0');

      const { data } = await axios.post(
        `/principal/smart-exams/exams/${selectedExamId}/grade-image`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data', Accept: 'application/json' } }
      );

      const res = data.result || {};
      setAiGradeResult(res);

      if (res.answers) {
        setGradeAnswers((prev) => ({ ...prev, ...res.answers }));
      }
      if (!gradeStudentName.trim() && res.student_name_detected) {
        setGradeStudentName(res.student_name_detected);
      }

      showToast(data.message || 'تم تحليل ورقة الامتحان بنجاح.');

      if (data.submission) {
        setGradeStudentId('');
        setGradeStudentName('');
        setSheetFile(null);
        setSheetPreviewUrl('');
        fetchAnalytics(selectedExamId);
        fetchData();
      }
    } catch (err) {
      const msg =
        err.response?.data?.errors?.image?.[0] ||
        err.response?.data?.message ||
        'تعذّر تحليل صورة ورقة الامتحان.';
      setAiGradeError({ message: msg, code: err.response?.data?.error_code || null });
      showToast(msg, 'error');
    } finally {
      setAnalyzingPhoto(false);
    }
  };

  const handleDeleteSubmission = async (subId) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف ورقة إجابة الطالب هذه؟'))) return;
    try {
      await axios.delete(`/principal/smart-exams/submissions/${subId}`);
      fetchAnalytics(selectedExamId);
      fetchData();
    } catch {
      showToast('تعذّر حذف النتيجة.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 print:hidden">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            منظومة الاختبارات والتصحيح الذكي (OMR/QR) وتحليل الفاقد التعليمي
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — بنك أسئلة مصنف ببلوم، جدول مواصفات آلي، أوراق تظليل OMR/QR، تصحيح آلي، وتحليل الفاقد التعليمي.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openQuestionModalForSubject(selectedSubject)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-semibold cursor-pointer"
          >
            <PlusIcon className="w-4 h-4 text-[#1B5E4B]" />
            <span>{selectedSubject ? `سؤال جديد في ${selectedSubject}` : 'سؤال جديد'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (selectedSubject) {
                setExamForm((prev) => ({ ...prev, subject_name: selectedSubject }));
                setExamQuestionSubjectFilter(selectedSubject);
              }
              setShowExamModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>إنشاء اختبار</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`px-4 py-3 rounded-lg text-xs font-semibold border print:hidden ${feedback.kind === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {feedback.text}
        </div>
      )}

      {/* 3 Top KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577]">أسئلة بنك المدرسة</div>
          <div className="mt-1 text-2xl font-bold tabular-nums">{summary.total_questions || 0}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577]">الاختبارات المنشأة</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#1B5E4B] dark:text-[#7AC7AE]">{summary.total_exams || 0}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577]">أوراق الطلاب المصححة آلياً</div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-sky-600">{summary.total_submissions || 0}</div>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-[#E2E6EC] dark:border-[#2B3036] print:hidden">
          {[
            { id: 'questions', label: `بنك الأسئلة (${questions.length})`, icon: ClipboardDocumentListIcon },
            { id: 'exams', label: `الاختبارات وأوراق OMR (${exams.length})`, icon: QrCodeIcon },
            { id: 'grading', label: 'التصحيح الآلي السريع', icon: CheckBadgeIcon },
            { id: 'analytics', label: 'تحليل النتائج والفاقد التعليمي', icon: ChartBarSquareIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                  activeTab === tab.id ? 'bg-[#1B5E4B] text-white' : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Question Bank */}
        {activeTab === 'questions' && (
          <div className="p-5 space-y-4 print:hidden">
            <SubjectBagsBar
              subjectBags={allSubjectBags}
              totalQuestionsCount={questions.length}
              filteredCount={filteredQuestions.length}
              selectedSubject={selectedSubject}
              onSelectSubject={setSelectedSubject}
              onAddSubjectBag={handleAddSubjectBag}
              onAddQuestionForSubject={openQuestionModalForSubject}
            />

            <div className="overflow-x-auto">
              {loading ? (
                <div className="py-8 text-center text-xs text-[#5A6577]">جاري التحميل...</div>
              ) : filteredQuestions.length === 0 ? (
                <div className="py-10 text-center space-y-2.5">
                  <div className="text-xs text-[#5A6577]">
                    {selectedSubject
                      ? `لا توجد أسئلة في حقيبة مادة «${selectedSubject}» حتى الآن.`
                      : 'بنك الأسئلة فارغ حالياً. اضغط «سؤال جديد» للبدء.'}
                  </div>
                  <button
                    type="button"
                    onClick={() => openQuestionModalForSubject(selectedSubject)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold cursor-pointer"
                  >
                    <PlusIcon className="w-4 h-4" />
                    <span>{selectedSubject ? `إضافة أول سؤال في حقيبة ${selectedSubject}` : 'إضافة سؤال جديد'}</span>
                  </button>
                </div>
              ) : (
                <table className="w-full text-right text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F7F9FB] dark:bg-[#14171A] border-y border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577]">
                      <th className="py-2.5 px-3 font-bold">المادة / الوحدة</th>
                      <th className="py-2.5 px-3 font-bold">السؤال</th>
                      <th className="py-2.5 px-3 font-bold">مستوى بلوم</th>
                      <th className="py-2.5 px-3 font-bold">الصعوبة</th>
                      <th className="py-2.5 px-3 font-bold">المفتاح</th>
                      <th className="py-2.5 px-3 font-bold">الدرجة</th>
                      <th className="py-2.5 px-3 font-bold text-center">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                    {questionsPag.paginatedItems.map((q) => (
                      <tr key={q.id}>
                        <td className="py-2.5 px-3">
                          <div className="font-bold">{q.subject_name}</div>
                          <div className="text-[11px] text-[#5A6577]">{q.grade_name} {q.unit_name ? `• ${q.unit_name}` : ''}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <ContentModalButton
                            label="عرض السؤال"
                            title={`سؤال — ${q.subject_name || ''}`}
                            subtitle={[q.grade_name, q.unit_name].filter(Boolean).join(' • ')}
                            content={q.question_text}
                            metadata={[
                              { label: 'المادة', value: q.subject_name },
                              { label: 'الصف', value: q.grade_name },
                              { label: 'الوحدة / المهارة', value: q.unit_name },
                              { label: 'مستوى بلوم', value: q.bloom_label },
                              { label: 'الصعوبة', value: q.difficulty_label },
                              { label: 'الإجابة الصحيحة', value: q.correct_option },
                              { label: 'الدرجة', value: q.points },
                            ]}
                          />
                        </td>
                        <td className="py-2.5 px-3">{q.bloom_label}</td>
                        <td className="py-2.5 px-3">{q.difficulty_label}</td>
                        <td className="py-2.5 px-3 font-mono font-extrabold text-[#1B5E4B]">{q.correct_option}</td>
                        <td className="py-2.5 px-3 font-mono font-bold">{q.points}</td>
                        <td className="py-2.5 px-3 text-center">
                          <button type="button" onClick={() => handleDeleteQuestion(q.id)} className="text-rose-600 p-1 cursor-pointer">
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <TablePagination
              page={questionsPag.page}
              totalPages={questionsPag.totalPages}
              totalItems={questionsPag.totalItems}
              perPage={questionsPag.perPage}
              onPageChange={questionsPag.setPage}
              className="rounded-lg border border-[#E2E6EC] dark:border-[#2B3036]"
            />
          </div>
        )}

        {/* Tab 2: Exams & OMR */}
        {activeTab === 'exams' && (
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 print:hidden">
            {exams.length === 0 ? (
              <div className="col-span-full py-10 text-center text-xs text-[#5A6577]">لم يتم إنشاء اختبارات بعد.</div>
            ) : (
              exams.map((ex) => (
                <div key={ex.id} className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold text-[#1B5E4B] bg-[#EEF5F2] px-2 py-0.5 rounded">{ex.exam_code}</span>
                      <button type="button" onClick={() => handleDeleteExam(ex.id)} className="text-rose-600 p-1">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="text-sm font-bold">{ex.title}</h3>
                    <div className="text-[11px] text-[#5A6577]">
                      {ex.subject_name} • {ex.grade_name} • {ex.questions_count} أسئلة • {ex.total_points} درجة
                    </div>
                    <div className="text-[11px] text-[#5A6577] tabular-nums">
                      الأوراق المصححة: <strong>{ex.submissions_count}</strong>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                    <button
                      type="button"
                      onClick={() => openOmrSheet(ex.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-[11px] font-bold"
                    >
                      <QrCodeIcon className="w-3.5 h-3.5" />
                      <span>ورقة OMR/QR</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSelectedExamId(String(ex.id)); setActiveTab('grading'); }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#EEF5F2] text-[#1B5E4B] text-[11px] font-bold"
                    >
                      تصحيح آلي
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Auto-Grading */}
        {activeTab === 'grading' && (
          <div className="p-5 space-y-5 print:hidden">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-bold">اختر الاختبار:</label>
              <select
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 min-w-[240px]"
              >
                <option value="">— اختر اختباراً —</option>
                {exams.map((ex) => <option key={ex.id} value={ex.id}>{ex.exam_code} — {ex.title}</option>)}
              </select>
              {selectedExamId && (
                <a
                  href={`/principal/smart-exams/exams/${selectedExamId}/export`}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border text-xs font-semibold"
                >
                  <ArrowDownTrayIcon className="w-4 h-4 text-[#1B5E4B]" />
                  <span>تصدير الدرجات CSV</span>
                </a>
              )}
            </div>

            {analytics && (
              <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] p-4 space-y-4 bg-[#FAFBFC] dark:bg-[#14171A]">
                {/* Grading Mode Switcher: AI Photo Grading vs Manual Entry */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setGradeMode('photo')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                        gradeMode === 'photo'
                          ? 'bg-[#1B5E4B] text-white shadow-xs'
                          : 'bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#323840] text-[#4A5568] dark:text-[#CBD5E1]'
                      }`}
                    >
                      <CameraIcon className="w-4 h-4" />
                      <span>التصحيح الذكي بصورة الورقة (AI)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setGradeMode('manual')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                        gradeMode === 'manual'
                          ? 'bg-[#1B5E4B] text-white shadow-xs'
                          : 'bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#323840] text-[#4A5568] dark:text-[#CBD5E1]'
                      }`}
                    >
                      <ClipboardDocumentListIcon className="w-4 h-4" />
                      <span>إدخال الإجابات يدوياً</span>
                    </button>
                  </div>

                  <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                    {gradeMode === 'photo'
                      ? 'ارفع صورة ورقة الإجابة ليقرأها الذكاء الاصطناعي ويصححها تلقائياً وفق نموذج الإجابة'
                      : 'اختر إجابات الطالب يدوياً لكل سؤال وسيتم احتساب الدرجة فوراً'}
                  </span>
                </div>

                {/* Student Info Row (shared across both modes) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={gradeStudentId}
                    onChange={(e) => {
                      setGradeStudentId(e.target.value);
                      const st = students.find((s) => String(s.id) === e.target.value);
                      if (st) {
                        setGradeStudentName(st.name);
                        setGradeClassroom(`${st.grade || ''} ${st.class_section || ''}`.trim());
                      }
                    }}
                    className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-3 py-2"
                  >
                    <option value="">— اختر طالباً من المدرسة —</option>
                    {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <input
                    type="text"
                    required
                    value={gradeStudentName}
                    onChange={(e) => setGradeStudentName(e.target.value)}
                    placeholder={gradeMode === 'photo' ? 'اسم الطالب (أو يُقرأ تلقائياً من الورقة)' : 'أو اكتب اسم الطالب *'}
                    className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-3 py-2"
                  />
                  <input
                    type="text"
                    value={gradeClassroom}
                    onChange={(e) => setGradeClassroom(e.target.value)}
                    placeholder="الفصل (اختياري)"
                    className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-3 py-2"
                  />
                </div>

                {/* AI Photo Upload Stage */}
                {gradeMode === 'photo' && (
                  <div className="space-y-3 rounded-xl border border-dashed border-[#1B5E4B]/50 bg-white dark:bg-[#1C2024] p-4">
                    {aiGradeError && (
                      <div className="rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 px-3 py-2 text-xs text-rose-800 dark:text-rose-200 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold">{aiGradeError.message}</span>
                        {(aiGradeError.code === 'quota_exceeded' || aiGradeError.code === 'school_key_required' || aiGradeError.code === 'ai_not_configured') && (
                          <Link
                            href="/principal/settings"
                            className="px-2.5 py-1 rounded bg-[#1B5E4B] text-white text-[11px] font-bold"
                          >
                            إعدادات مفتاح AI
                          </Link>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-5 flex flex-col items-center justify-center rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F9FB] dark:bg-[#14171A] p-4 min-h-[150px]">
                        {sheetPreviewUrl ? (
                          <img
                            src={sheetPreviewUrl}
                            alt="معاينة ورقة الإجابة"
                            className="max-h-48 rounded object-contain"
                          />
                        ) : (
                          <div className="text-center space-y-1.5 text-[#7A869A]">
                            <PhotoIcon className="w-10 h-10 mx-auto opacity-60" />
                            <p className="text-xs font-bold">ارفع صورة ورقة إجابة الطالب</p>
                            <p className="text-[11px]">JPG / PNG / WEBP — حد أقصى 6MB</p>
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-7 space-y-3">
                        <input
                          ref={photoInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          capture="environment"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            handleSheetFileSelect(f);
                          }}
                        />

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => photoInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#C6DED4] dark:border-[#2C4B40] bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#DCECE5] text-xs font-bold cursor-pointer"
                          >
                            <CameraIcon className="w-4 h-4" />
                            <span>{sheetFile ? 'تغيير صورة الورقة' : 'اختيار / تصوير ورقة الامتحان'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={!sheetFile || analyzingPhoto}
                            onClick={handleAnalyzeSheetPhoto}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-l from-[#1B5E4B] to-emerald-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            <SparklesIcon className={`w-4 h-4 ${analyzingPhoto ? 'animate-spin' : ''}`} />
                            <span>{analyzingPhoto ? 'جاري قراءة الورقة والتصحيح...' : 'تحليل وتصحيح الورقة بالذكاء الاصطناعي'}</span>
                          </button>
                        </div>

                        <label className="inline-flex items-center gap-2 text-[11.5px] font-semibold text-[#4A5568] dark:text-[#CBD5E1] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={autoSavePhoto}
                            onChange={(e) => setAutoSavePhoto(e.target.checked)}
                            className="rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B]"
                          />
                          <span>حفظ النتيجة مباشرة في السجل دون مراجعة مسبقة (عند توفر اسم الطالب)</span>
                        </label>

                        {aiGradeResult && (
                          <div className="rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C]/60 border border-[#C6DED4] dark:border-[#2C4B40] p-3 space-y-1.5 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">
                                نتيجة التصحيح الذكي: {aiGradeResult.score} / {aiGradeResult.max_score} ({aiGradeResult.percentage}%)
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${aiGradeResult.passed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
                                {aiGradeResult.passed ? 'ناجح' : 'يحتاج خطة علاجية'}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#374151] dark:text-[#CBD5E1]">{aiGradeResult.confidence_note}</p>
                            <p className="text-[10.5px] text-[#5A6577]">
                              تم تعبئة الإجابات المستخرجة بالأسفل — يمكنك تعديل أي سؤال غير واضح ثم الضغط على «اعتماد وحفظ النتيجة».
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Answer Grid (always visible in manual mode, and visible after AI extraction for review/confirmation) */}
                {(gradeMode === 'manual' || aiGradeResult) && (
                  <form onSubmit={handleSubmitGrade} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {(analytics.questions || []).map((q) => {
                        const selectedOpt = gradeAnswers[String(q.id)] || '';
                        const isMatch = selectedOpt && selectedOpt === q.correct_option;
                        return (
                          <div
                            key={q.id}
                            className={`rounded-lg border p-3 flex items-center justify-between gap-2 ${
                              aiGradeResult && selectedOpt
                                ? isMatch
                                  ? 'border-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/20'
                                  : 'border-rose-300 bg-rose-50/60 dark:bg-rose-950/20'
                                : 'border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024]'
                            }`}
                          >
                            <div>
                              <span className="text-xs font-bold">س{q.order} ({q.points} د)</span>
                              {aiGradeResult && (
                                <div className="text-[10px] text-[#5A6577]">
                                  الصحيح: <strong className="font-mono text-[#1B5E4B]">{q.correct_option}</strong>
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              {OPTIONS_KEYS.map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setGradeAnswers((prev) => ({ ...prev, [String(q.id)]: opt }))}
                                  className={`w-7 h-7 rounded-full text-xs font-mono font-bold border transition cursor-pointer ${
                                    selectedOpt === opt
                                      ? 'bg-[#1B5E4B] text-white border-[#1B5E4B]'
                                      : 'border-[#D4DAE2] dark:border-[#323840] hover:bg-[#F3F5F7]'
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-end">
                      <button type="submit" disabled={savingGrade} className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer disabled:opacity-50">
                        {savingGrade ? 'جاري الحفظ...' : 'اعتماد وحفظ النتيجة'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {analytics?.submissions?.length > 0 && (
              <div>
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#F7F9FB] dark:bg-[#14171A] border-y border-[#E2E6EC] text-[#5A6577]">
                        <th className="py-2 px-3">الطالب</th>
                        <th className="py-2 px-3">الفصل</th>
                        <th className="py-2 px-3">الدرجة</th>
                        <th className="py-2 px-3">النسبة</th>
                        <th className="py-2 px-3">الحالة</th>
                        <th className="py-2 px-3 text-center">حذف</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E6EC]">
                      {submissionsPag.paginatedItems.map((sub) => (
                        <tr key={sub.id}>
                          <td className="py-2 px-3 font-bold">{sub.student_name}</td>
                          <td className="py-2 px-3">{sub.classroom_name || '—'}</td>
                          <td className="py-2 px-3 font-mono font-bold">{sub.score} / {sub.max_score}</td>
                          <td className="py-2 px-3 font-mono font-bold">{sub.percentage}%</td>
                          <td className="py-2 px-3">
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${sub.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                              {sub.passed ? 'ناجح' : 'يحتاج خطة علاجية'}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-center">
                            <button type="button" onClick={() => handleDeleteSubmission(sub.id)} className="text-rose-600">
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <TablePagination
                  page={submissionsPag.page}
                  totalPages={submissionsPag.totalPages}
                  totalItems={submissionsPag.totalItems}
                  perPage={submissionsPag.perPage}
                  onPageChange={submissionsPag.setPage}
                  className="rounded-lg border border-[#E2E6EC] dark:border-[#2B3036]"
                />
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Analytics & Learning Loss */}
        {activeTab === 'analytics' && (
          <div className="p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <select
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 min-w-[240px]"
              >
                <option value="">— اختر اختباراً لتحليل نتائجه —</option>
                {exams.map((ex) => <option key={ex.id} value={ex.id}>{ex.exam_code} — {ex.title}</option>)}
              </select>
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                <PrinterIcon className="w-4 h-4" />
                <span>طباعة تقرير الفاقد التعليمي A4</span>
              </button>
            </div>

            {!analytics ? (
              <div className="py-10 text-center text-xs text-[#5A6577]">اختر اختباراً لعرض التحليل الإحصائي ومهارات الفاقد التعليمي.</div>
            ) : (
              <div className="space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-lg border p-3.5 bg-[#FAFBFC] dark:bg-[#14171A]">
                    <div className="text-[11px] text-[#5A6577]">المتوسط العام</div>
                    <div className="text-xl font-extrabold text-[#1B5E4B] tabular-nums">{analytics.stats.avg_percentage}%</div>
                  </div>
                  <div className="rounded-lg border p-3.5 bg-[#FAFBFC] dark:bg-[#14171A]">
                    <div className="text-[11px] text-[#5A6577]">نسبة النجاح</div>
                    <div className="text-xl font-extrabold text-emerald-600 tabular-nums">{analytics.stats.pass_rate}%</div>
                  </div>
                  <div className="rounded-lg border p-3.5 bg-[#FAFBFC] dark:bg-[#14171A]">
                    <div className="text-[11px] text-[#5A6577]">أعلى / أدنى نسبة</div>
                    <div className="text-xl font-extrabold tabular-nums">{analytics.stats.highest_percentage}% / {analytics.stats.lowest_percentage}%</div>
                  </div>
                  <div className="rounded-lg border p-3.5 bg-rose-50 dark:bg-rose-900/20 border-rose-200">
                    <div className="text-[11px] text-rose-700">مهارات الفاقد (&lt; 60%)</div>
                    <div className="text-xl font-extrabold text-rose-700 tabular-nums">{analytics.stats.learning_loss_count}</div>
                  </div>
                </div>

                {/* Learning Loss Alerts */}
                {analytics.learning_loss_skills?.length > 0 && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/70 dark:bg-rose-900/20 p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-rose-800 dark:text-rose-200">
                      <ExclamationTriangleIcon className="w-5 h-5" />
                      <span>مهارات الفاقد التعليمي المرصودة تلقائياً (توصية بخطة علاجية فورية):</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-rose-900 dark:text-rose-100 list-disc list-inside">
                      {analytics.learning_loss_skills.map((sk) => (
                        <li key={sk.id}>
                          <strong>{sk.unit_name}</strong> (س{sk.order} — مستوى {sk.bloom_label}): نسبة الإتقان <strong className="tabular-nums">{sk.accuracy_pct}%</strong> — يوصى بإعادة شرح المهارة وتطبيق ورقة عمل علاجية.
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Specification Table */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] p-4">
                    <h3 className="text-xs font-bold text-[#1B5E4B] mb-2">جدول المواصفات — حسب مستويات بلوم</h3>
                    <div className="space-y-1.5 text-xs">
                      {(analytics.specification?.by_bloom || []).map((row, i) => (
                        <div key={i} className="flex justify-between">
                          <span>{row.label}</span>
                          <span className="font-mono font-bold">{row.count} أسئلة ({row.points} درجة)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] p-4">
                    <h3 className="text-xs font-bold text-[#1B5E4B] mb-2">جدول المواصفات — حسب مستوى الصعوبة</h3>
                    <div className="space-y-1.5 text-xs">
                      {(analytics.specification?.by_difficulty || []).map((row, i) => (
                        <div key={i} className="flex justify-between">
                          <span>{row.label}</span>
                          <span className="font-mono font-bold">{row.count} أسئلة ({row.points} درجة)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal 1: Add Question */}
      {showQModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto print:hidden">
          <div className="w-full max-w-xl rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden my-6">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold">إضافة سؤال جديد إلى بنك الأسئلة</h3>
              <button type="button" onClick={() => setShowQModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <form onSubmit={handleSaveQuestion} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <input
                    type="text"
                    required
                    list="smart-exam-subjects-list"
                    placeholder="المادة (اختر حقيبة أو اكتب) *"
                    value={qForm.subject_name}
                    onChange={(e) => setQForm({ ...qForm, subject_name: e.target.value })}
                    className="w-full rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]"
                  />
                  <datalist id="smart-exam-subjects-list">
                    {allSubjectBags.map((bag) => (
                      <option key={bag.name} value={bag.name} />
                    ))}
                  </datalist>
                </div>
                <input type="text" required placeholder="الصف *" value={qForm.grade_name} onChange={(e) => setQForm({ ...qForm, grade_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
                <input type="text" placeholder="الوحدة / المهارة" value={qForm.unit_name} onChange={(e) => setQForm({ ...qForm, unit_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={qForm.bloom_level} onChange={(e) => setQForm({ ...qForm, bloom_level: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]">
                  {bloomLevels.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
                </select>
                <select value={qForm.difficulty} onChange={(e) => setQForm({ ...qForm, difficulty: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]">
                  {difficulties.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
                <input type="number" min="1" max="20" value={qForm.points} onChange={(e) => setQForm({ ...qForm, points: e.target.value })} placeholder="الدرجة" className="rounded-lg border px-3 py-2 text-xs font-mono bg-white dark:bg-[#14171A]" />
              </div>
              <textarea rows={2} required placeholder="نص السؤال *" value={qForm.question_text} onChange={(e) => setQForm({ ...qForm, question_text: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {OPTIONS_KEYS.map((key) => (
                  <input
                    key={key}
                    type="text"
                    required
                    placeholder={`الخيار ${key} *`}
                    value={qForm.options[key]}
                    onChange={(e) => setQForm({ ...qForm, options: { ...qForm.options, [key]: e.target.value } })}
                    className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]"
                  />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold">الإجابة الصحيحة:</label>
                <select value={qForm.correct_option} onChange={(e) => setQForm({ ...qForm, correct_option: e.target.value })} className="rounded-lg border px-3 py-1.5 text-xs font-mono font-bold bg-white dark:bg-[#14171A]">
                  {OPTIONS_KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowQModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إلغاء</button>
                <button type="submit" disabled={savingQ} className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">حفظ السؤال</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Create Exam */}
      {showExamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto print:hidden">
          <div className="w-full max-w-2xl rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden my-6">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC]">
              <h3 className="text-sm font-bold">إنشاء اختبار جديد من بنك الأسئلة</h3>
              <button type="button" onClick={() => setShowExamModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <form onSubmit={handleSaveExam} className="p-5 space-y-3 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" required placeholder="عنوان الاختبار *" value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} className="sm:col-span-2 rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
                <input
                  type="text"
                  required
                  list="smart-exam-subjects-list"
                  placeholder="المادة *"
                  value={examForm.subject_name}
                  onChange={(e) => {
                    setExamForm({ ...examForm, subject_name: e.target.value });
                    if (allSubjectBags.some((b) => b.name === e.target.value)) {
                      setExamQuestionSubjectFilter(e.target.value);
                    }
                  }}
                  className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]"
                />
                <input type="text" required placeholder="الصف *" value={examForm.grade_name} onChange={(e) => setExamForm({ ...examForm, grade_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#1B5E4B]">اختر الأسئلة ({examForm.question_ids.length} مختارة):</div>
                <select
                  value={examQuestionSubjectFilter}
                  onChange={(e) => setExamQuestionSubjectFilter(e.target.value)}
                  className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold bg-white dark:bg-[#14171A]"
                >
                  <option value="">كل المواد ({questions.length})</option>
                  {allSubjectBags.map((bag) => (
                    <option key={bag.name} value={bag.name}>
                      حقيبة {bag.name} ({bag.questions_count})
                    </option>
                  ))}
                </select>
              </div>
              <div className="max-h-56 overflow-y-auto divide-y border rounded-lg">
                {examModalQuestions.length === 0 ? (
                  <div className="p-4 text-center text-xs text-[#5A6577]">
                    لا توجد أسئلة في هذه المادة بعد.
                  </div>
                ) : (
                  examModalQuestions.map((q) => (
                    <label key={q.id} className="flex items-start gap-2.5 p-2.5 text-xs cursor-pointer hover:bg-[#F9FAFB] dark:hover:bg-[#22272C]">
                      <input
                        type="checkbox"
                        checked={examForm.question_ids.includes(q.id)}
                        onChange={() => toggleExamQuestion(q.id)}
                        className="mt-0.5 rounded text-[#1B5E4B]"
                      />
                      <div className="flex-1">
                        <div className="font-semibold">{q.question_text}</div>
                        <div className="text-[11px] text-[#5A6577]">{q.subject_name} • {q.bloom_label} • {q.points} درجة</div>
                      </div>
                    </label>
                  ))
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setShowExamModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إلغاء</button>
                <button type="submit" disabled={savingExam} className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">اعتماد الاختبار</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Printable OMR / QR Bubble Sheet */}
      {showOmrModal && analytics && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-xl bg-white text-[#1A202C] shadow-2xl overflow-hidden my-6">
            <div className="flex items-center justify-between px-5 py-3 border-b print:hidden">
              <h3 className="text-sm font-bold">ورقة الإجابة الذكية (OMR / QR Bubble Sheet)</h3>
              <button type="button" onClick={() => setShowOmrModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#1B5E4B] pb-4">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#1B5E4B]">{schoolName}</div>
                  <h2 className="text-base font-extrabold">{analytics.exam.title}</h2>
                  <div className="text-xs text-[#5A6577]">
                    {analytics.exam.subject_name} • {analytics.exam.grade_name} • الدرجة: {analytics.exam.total_points}
                  </div>
                  <div className="text-xs pt-2">اسم الطالب: ____________________________ الفصل: _________</div>
                </div>
                <div className="text-center">
                  {omrQrUrl && <img src={omrQrUrl} alt={analytics.exam.exam_code} className="w-24 h-24 border rounded p-1" />}
                  <div className="font-mono text-[10px] font-bold mt-1">{analytics.exam.exam_code}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(analytics.questions || []).map((q) => (
                  <div key={q.id} className="flex items-center justify-between border border-[#D4DAE2] rounded-lg px-3 py-2">
                    <span className="font-mono text-xs font-bold">Q{q.order}</span>
                    <div className="flex items-center gap-1.5">
                      {OPTIONS_KEYS.map((k) => (
                        <span key={k} className="w-6 h-6 rounded-full border-2 border-[#1A202C] flex items-center justify-center text-[10px] font-mono font-bold">
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t print:hidden">
                <button type="button" onClick={() => setShowOmrModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إغلاق</button>
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                  <PrinterIcon className="w-4 h-4" />
                  <span>طباعة ورقة OMR A4</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
