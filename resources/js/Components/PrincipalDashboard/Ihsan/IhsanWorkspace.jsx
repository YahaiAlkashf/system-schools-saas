import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState, useMemo } from 'react';
import { usePage } from '@inertiajs/react';
import axios from 'axios';
import {
  BanknotesIcon,
  ChartBarIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  ExclamationCircleIcon,
  PencilSquareIcon,
  PlusIcon,
  QrCodeIcon,
} from '@heroicons/react/24/outline';
import IhsanOverviewTab from './IhsanOverviewTab';
import IhsanCollectTab from './IhsanCollectTab';
import IhsanCardsTab from './IhsanCardsTab';
import IhsanLedgerTab from './IhsanLedgerTab';
import IhsanReceiptModal from './IhsanReceiptModal';
import IhsanCampaignModal from './IhsanCampaignModal';

const TABS = [
  { key: 'overview', label: 'لوحة المؤشرات والهدف', Icon: ChartBarIcon },
  { key: 'collect', label: 'نقطة التحصيل السريع (QR)', Icon: BanknotesIcon },
  { key: 'cards', label: 'بطاقات الطلاب الذكية', Icon: QrCodeIcon },
  { key: 'ledger', label: 'السجل المالي المدقق', Icon: DocumentTextIcon },
];

export default function IhsanWorkspace({
  initialCampaigns = [],
  initialActiveCampaignId,
  initialBoard,
  students = [],
  schoolName,
}) {
  const { props } = usePage();
  const branding = props.auth?.branding;
  const stampSrc = branding?.stamp_data_uri || branding?.stamp_url || null;

  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [activeCampaignId, setActiveCampaignId] = useState(initialActiveCampaignId);
  const [board, setBoard] = useState(initialBoard);
  const [activeTab, setActiveTab] = useState('overview');

  const [submittingDonation, setSubmittingDonation] = useState(false);
  const [deletingDonationId, setDeletingDonationId] = useState(null);
  const [activeReceipt, setActiveReceipt] = useState(null);

  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [campaignForm, setCampaignForm] = useState({
    title: '',
    description: '',
    target_amount: '5000',
    status: 'active',
  });
  const [savingCampaign, setSavingCampaign] = useState(false);

  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3800);
  };

  const activeCampaign = useMemo(
    () => campaigns.find((c) => c.id === activeCampaignId) || campaigns[0] || null,
    [campaigns, activeCampaignId]
  );

  const classrooms = useMemo(
    () => Array.from(new Set(students.map((s) => s.classroom).filter(Boolean))),
    [students]
  );

  const switchCampaign = async (nextId) => {
    setActiveCampaignId(nextId);
    try {
      const res = await axios.get('/principal/ihsan', {
        params: { campaign_id: nextId },
        headers: { Accept: 'application/json' },
      });
      setCampaigns(res.data.campaigns || []);
      setBoard(res.data.board);
    } catch {
      showToast('تعذر تحميل بيانات الحملة.', 'error');
    }
  };

  const handleSubmitDonation = async (payload) => {
    if (!activeCampaign) return false;
    setSubmittingDonation(true);
    try {
      const res = await axios.post('/principal/ihsan/donations', {
        ...payload,
        campaign_id: activeCampaign.id,
      });
      setBoard(res.data.board);
      setActiveReceipt(res.data.receipt);
      showToast(res.data.message || 'تم تسجيل المساهمة وإصدار الإيصال.');
      return true;
    } catch (error) {
      const msg =
        Object.values(error.response?.data?.errors || {}).flat()[0] ||
        error.response?.data?.message ||
        'تعذر تسجيل المساهمة.';
      showToast(msg, 'error');
      return false;
    } finally {
      setSubmittingDonation(false);
    }
  };

  const handleDeleteDonation = async (d) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف الإيصال (${d.receipt_number})؟`))) return;
    setDeletingDonationId(d.id);
    try {
      const res = await axios.delete(`/principal/ihsan/donations/${d.id}`);
      if (res.data.board) setBoard(res.data.board);
      showToast(res.data.message || 'تم حذف العملية.');
    } catch {
      showToast('تعذر حذف العملية.', 'error');
    } finally {
      setDeletingDonationId(null);
    }
  };

  const openCampaignModal = (camp = null) => {
    setEditingCampaign(camp);
    setCampaignForm(
      camp
        ? {
            title: camp.title,
            description: camp.description || '',
            target_amount: String(camp.target_amount),
            status: camp.status,
          }
        : { title: '', description: '', target_amount: '5000', status: 'active' }
    );
    setShowCampaignModal(true);
  };

  const handleSaveCampaign = async (e) => {
    e.preventDefault();
    setSavingCampaign(true);
    try {
      const payload = {
        title: campaignForm.title.trim(),
        description: campaignForm.description.trim() || null,
        target_amount: Number(campaignForm.target_amount),
        status: campaignForm.status,
      };
      const res = editingCampaign
        ? await axios.put(`/principal/ihsan/campaigns/${editingCampaign.id}`, payload)
        : await axios.post('/principal/ihsan/campaigns', payload);

      const saved = res.data.campaign;
      setCampaigns((prev) => {
        const exists = prev.some((c) => c.id === saved.id);
        return exists ? prev.map((c) => (c.id === saved.id ? saved : c)) : [saved, ...prev];
      });
      setShowCampaignModal(false);
      showToast(res.data.message || 'تم حفظ الحملة.');
      await switchCampaign(saved.id);
    } catch (error) {
      const msg =
        Object.values(error.response?.data?.errors || {}).flat()[0] ||
        error.response?.data?.message ||
        'تعذر حفظ الحملة.';
      showToast(msg, 'error');
    } finally {
      setSavingCampaign(false);
    }
  };

  const copyPublicLink = () => {
    if (!activeCampaign?.public_url) return;
    navigator.clipboard?.writeText(activeCampaign.public_url);
    showToast('تم نسخ رابط لوحة الشفافية العامة.');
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

      <div className="space-y-5">
        <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              منصة إحسان المدرسية للتكافل والعطاء
            </h1>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
              إدارة حملات التكافل، التحصيل السريع ببطاقات QR الذكية، الإيصالات الرقمية، ولوحة الشفافية العامة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeCampaignId || ''}
              onChange={(e) => switchCampaign(Number(e.target.value))}
              className="py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4]"
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.status_label})
                </option>
              ))}
            </select>

            {activeCampaign && (
              <button
                type="button"
                onClick={() => openCampaignModal(activeCampaign)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
              >
                <PencilSquareIcon className="w-4 h-4" />
                <span>تعديل الحملة</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => openCampaignModal(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
            >
              <PlusIcon className="w-4 h-4" />
              <span>حملة جديدة</span>
            </button>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          {TABS.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === key
                  ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                  : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <IhsanOverviewTab
            activeCampaign={activeCampaign}
            board={board}
            onCopyPublicLink={copyPublicLink}
          />
        )}

        {activeTab === 'collect' && (
          <IhsanCollectTab
            students={students}
            board={board}
            activeCampaign={activeCampaign}
            submitting={submittingDonation}
            onSubmitDonation={handleSubmitDonation}
            onOpenReceipt={setActiveReceipt}
          />
        )}

        {activeTab === 'cards' && (
          <IhsanCardsTab students={students} classrooms={classrooms} schoolName={schoolName} />
        )}

        {activeTab === 'ledger' && (
          <IhsanLedgerTab
            board={board}
            activeCampaign={activeCampaign}
            deletingDonationId={deletingDonationId}
            onOpenReceipt={setActiveReceipt}
            onDeleteDonation={handleDeleteDonation}
          />
        )}
      </div>

      <IhsanReceiptModal
        receipt={activeReceipt}
        schoolName={schoolName}
        stampSrc={stampSrc}
        onClose={() => setActiveReceipt(null)}
      />

      <IhsanCampaignModal
        open={showCampaignModal}
        editingCampaign={editingCampaign}
        campaignForm={campaignForm}
        setCampaignForm={setCampaignForm}
        savingCampaign={savingCampaign}
        onSubmit={handleSaveCampaign}
        onClose={() => setShowCampaignModal(false)}
      />
    </>
  );
}
