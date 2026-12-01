<?php

namespace App\Http\Controllers\Principal;

use App\Enums\IhsanCampaignStatus;
use App\Enums\IhsanPaymentMethod;
use App\Http\Controllers\Controller;
use App\Http\Requests\Principal\SaveIhsanCampaignRequest;
use App\Http\Requests\Principal\StoreIhsanDonationRequest;
use App\Models\IhsanCampaign;
use App\Models\IhsanDonation;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class IhsanController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $school = $request->user()->school;
        $schoolId = $school->id;

        $campaigns = IhsanCampaign::query()
            ->where('school_id', $schoolId)
            ->latest()
            ->get();

        // Ensure school has a ready default campaign on first visit
        if ($campaigns->isEmpty()) {
            $defaultCampaign = IhsanCampaign::create([
                'school_id' => $schoolId,
                'created_by' => $request->user()->id,
                'title' => 'حملة إحسان المدرسية للتكافل',
                'description' => 'مبادرة التكافل الاجتماعي والعطاء المدرسي لتعزيز قيم البذل بين الطلاب.',
                'target_amount' => 5000,
                'status' => IhsanCampaignStatus::ACTIVE,
                'starts_at' => now()->toDateString(),
            ]);
            $campaigns = collect([$defaultCampaign]);
        }

        $requestedCampaignId = (int) $request->input('campaign_id', 0);
        $activeCampaign = $campaigns->firstWhere('id', $requestedCampaignId)
            ?? $campaigns->firstWhere('status', IhsanCampaignStatus::ACTIVE)
            ?? $campaigns->first();

        $students = Student::query()
            ->select(['id', 'name', 'classroom', 'parent_phone'])
            ->where('school_id', $schoolId)
            ->orderBy('classroom')
            ->orderBy('name')
            ->get()
            ->map(fn (Student $s) => [
                'id' => $s->id,
                'code' => 'IHS-' . str_pad((string) $s->id, 4, '0', STR_PAD_LEFT),
                'name' => $s->name,
                'classroom' => $s->classroom ?: 'غير محدد',
                'parent_phone' => $s->parent_phone ?? '',
            ])
            ->values();

        $boardData = $this->buildCampaignBoardData($activeCampaign, $students->count(), false);

        $serializedCampaigns = $campaigns->map(fn (IhsanCampaign $c) => [
            'id' => $c->id,
            'title' => $c->title,
            'description' => $c->description ?? '',
            'target_amount' => (float) $c->target_amount,
            'status' => $c->status->value,
            'status_label' => $c->status->label(),
            'public_token' => $c->public_token,
            'public_url' => route('ihsan.public-board', ['publicToken' => $c->public_token]),
            'starts_at' => $c->starts_at?->toDateString() ?? '',
            'ends_at' => $c->ends_at?->toDateString() ?? '',
        ])->values();

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'campaigns' => $serializedCampaigns,
                'activeCampaignId' => $activeCampaign->id,
                'board' => $boardData,
            ]);
        }

        return Inertia::render('Principal/Ihsan', [
            'initialCampaigns' => $serializedCampaigns,
            'initialActiveCampaignId' => $activeCampaign->id,
            'initialBoard' => $boardData,
            'students' => $students,
            'schoolName' => $school->name,
        ]);
    }

    public function storeCampaign(SaveIhsanCampaignRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $campaign = IhsanCampaign::create([
            'school_id' => $request->user()->school_id,
            'created_by' => $request->user()->id,
            'title' => trim($validated['title']),
            'description' => isset($validated['description']) ? trim((string) $validated['description']) : null,
            'target_amount' => $validated['target_amount'],
            'status' => IhsanCampaignStatus::tryFrom($validated['status'] ?? '') ?? IhsanCampaignStatus::ACTIVE,
            'starts_at' => $validated['starts_at'] ?? now()->toDateString(),
            'ends_at' => $validated['ends_at'] ?? null,
        ]);

        return response()->json([
            'message' => 'تم إنشاء الحملة بنجاح.',
            'campaign' => [
                'id' => $campaign->id,
                'title' => $campaign->title,
                'description' => $campaign->description ?? '',
                'target_amount' => (float) $campaign->target_amount,
                'status' => $campaign->status->value,
                'status_label' => $campaign->status->label(),
                'public_token' => $campaign->public_token,
                'public_url' => route('ihsan.public-board', ['publicToken' => $campaign->public_token]),
                'starts_at' => $campaign->starts_at?->toDateString() ?? '',
                'ends_at' => $campaign->ends_at?->toDateString() ?? '',
            ],
        ], 201);
    }

    public function updateCampaign(SaveIhsanCampaignRequest $request, IhsanCampaign $campaign): JsonResponse
    {
        $validated = $request->validated();

        $campaign->update([
            'title' => trim($validated['title']),
            'description' => isset($validated['description']) ? trim((string) $validated['description']) : null,
            'target_amount' => $validated['target_amount'],
            'status' => IhsanCampaignStatus::tryFrom($validated['status'] ?? '') ?? $campaign->status,
            'starts_at' => $validated['starts_at'] ?? $campaign->starts_at,
            'ends_at' => $validated['ends_at'] ?? null,
        ]);

        return response()->json([
            'message' => 'تم تحديث بيانات الحملة بنجاح.',
            'campaign' => [
                'id' => $campaign->id,
                'title' => $campaign->title,
                'description' => $campaign->description ?? '',
                'target_amount' => (float) $campaign->target_amount,
                'status' => $campaign->status->value,
                'status_label' => $campaign->status->label(),
                'public_token' => $campaign->public_token,
                'public_url' => route('ihsan.public-board', ['publicToken' => $campaign->public_token]),
                'starts_at' => $campaign->starts_at?->toDateString() ?? '',
                'ends_at' => $campaign->ends_at?->toDateString() ?? '',
            ],
        ]);
    }

    public function destroyCampaign(Request $request, IhsanCampaign $campaign): JsonResponse
    {
        if ($campaign->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه الحملة.');
        }

        $campaign->delete();

        return response()->json([
            'message' => 'تم حذف الحملة بنجاح.',
        ]);
    }

    public function storeDonation(StoreIhsanDonationRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $schoolId = $request->user()->school_id;

        $student = null;
        if (! empty($validated['student_id'])) {
            $student = Student::query()
                ->where('school_id', $schoolId)
                ->findOrFail($validated['student_id']);
        }

        $year = now()->format('Y');
        $seq = IhsanDonation::withTrashed()
            ->where('school_id', $schoolId)
            ->count() + 1;
        $receiptNumber = sprintf('REC-%s-%04d', $year, $seq);

        $donation = IhsanDonation::create([
            'school_id' => $schoolId,
            'campaign_id' => $validated['campaign_id'],
            'student_id' => $student?->id,
            'recorded_by' => $request->user()->id,
            'donor_name' => $student ? $student->name : trim((string) $validated['donor_name']),
            'classroom' => $student ? ($student->classroom ?: 'غير محدد') : (trim((string) ($validated['classroom'] ?? '')) ?: 'مساهم خارجي'),
            'receipt_number' => $receiptNumber,
            'amount' => $validated['amount'],
            'payment_method' => IhsanPaymentMethod::from($validated['payment_method']),
            'is_anonymous' => (bool) ($validated['is_anonymous'] ?? false),
            'notes' => isset($validated['notes']) ? trim((string) $validated['notes']) : null,
            'donated_at' => now(),
        ]);

        $campaign = IhsanCampaign::where('school_id', $schoolId)->findOrFail($validated['campaign_id']);
        $totalStudents = Student::where('school_id', $schoolId)->count();

        return response()->json([
            'message' => 'تم تسجيل المساهمة وإصدار الإيصال الرقمي بنجاح.',
            'receipt' => [
                'id' => $donation->id,
                'receipt_number' => $donation->receipt_number,
                'donor_name' => $donation->donor_name,
                'classroom' => $donation->classroom,
                'parent_phone' => $student?->parent_phone ?? '',
                'amount' => (float) $donation->amount,
                'payment_method' => $donation->payment_method->value,
                'payment_method_label' => $donation->payment_method->label(),
                'is_anonymous' => (bool) $donation->is_anonymous,
                'notes' => $donation->notes ?? '',
                'donated_at' => $donation->donated_at->format('Y-m-d H:i'),
                'campaign_title' => $campaign->title,
            ],
            'board' => $this->buildCampaignBoardData($campaign, $totalStudents, false),
        ], 201);
    }

    public function destroyDonation(Request $request, IhsanDonation $donation): JsonResponse
    {
        if ($donation->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بحذف هذه العملية.');
        }

        $campaign = $donation->campaign;
        $donation->delete();

        $totalStudents = Student::where('school_id', $request->user()->school_id)->count();

        return response()->json([
            'message' => 'تم حذف العملية من السجل المالي.',
            'board' => $campaign ? $this->buildCampaignBoardData($campaign, $totalStudents, false) : null,
        ]);
    }

    public function exportLedger(Request $request, IhsanCampaign $campaign): StreamedResponse
    {
        if ($campaign->school_id !== $request->user()->school_id) {
            abort(403, 'غير مصرح لك بتصدير سجل هذه الحملة.');
        }

        $donations = $campaign->donations()->latest('donated_at')->get();
        $filename = 'سجل_إحسان_' . $campaign->id . '_' . now()->format('Y-m-d') . '.csv';

        return response()->streamDownload(function () use ($donations) {
            $out = fopen('php://output', 'w');
            // UTF-8 BOM for Arabic Excel compatibility
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'رقم الإيصال',
                'اسم المساهم',
                'الفصل / الصفة',
                'المبلغ (ريال)',
                'طريقة الدفع',
                'إخفاء الاسم عاماً',
                'التاريخ والوقت',
                'ملاحظات',
            ]);

            foreach ($donations as $d) {
                fputcsv($out, [
                    $d->receipt_number,
                    $d->donor_name,
                    $d->classroom ?? '',
                    number_format((float) $d->amount, 2, '.', ''),
                    $d->payment_method->label(),
                    $d->is_anonymous ? 'نعم (فاعل خير)' : 'لا',
                    $d->donated_at?->format('Y-m-d H:i') ?? '',
                    $d->notes ?? '',
                ]);
            }

            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * Public read-only transparency board (no authentication required).
     */
    public function publicBoard(string $publicToken): Response
    {
        $campaign = IhsanCampaign::query()
            ->with('school:id,name,stage,city')
            ->where('public_token', $publicToken)
            ->firstOrFail();

        $totalStudents = Student::where('school_id', $campaign->school_id)->count();
        $board = $this->buildCampaignBoardData($campaign, $totalStudents, true);

        return Inertia::render('Public/IhsanBoard', [
            'school' => [
                'name' => $campaign->school?->name ?? 'المدرسة',
                'stage' => $campaign->school?->stage ?? '',
                'city' => $campaign->school?->city ?? '',
            ],
            'campaign' => [
                'title' => $campaign->title,
                'description' => $campaign->description ?? '',
                'target_amount' => (float) $campaign->target_amount,
                'status' => $campaign->status->value,
                'status_label' => $campaign->status->label(),
            ],
            'board' => $board,
        ]);
    }

    /**
     * Compute live KPIs, class leaderboard, and ledger for a campaign.
     *
     * @return array<string, mixed>
     */
    private function buildCampaignBoardData(IhsanCampaign $campaign, int $totalStudents, bool $maskAnonymous): array
    {
        $donations = $campaign->donations()
            ->with('student:id,parent_phone')
            ->latest('donated_at')
            ->get();

        $totalCollected = (float) $donations->sum('amount');
        $target = max((float) $campaign->target_amount, 1);
        $progressPct = min(100, round(($totalCollected / $target) * 100, 1));

        $cashTotal = (float) $donations->where('payment_method', IhsanPaymentMethod::CASH)->sum('amount');
        $transferTotal = (float) $donations->where('payment_method', IhsanPaymentMethod::TRANSFER)->sum('amount');
        $inKindTotal = (float) $donations->where('payment_method', IhsanPaymentMethod::IN_KIND)->sum('amount');

        $uniqueStudentCount = $donations->pluck('student_id')->filter()->unique()->count();
        $participationPct = $totalStudents > 0
            ? min(100, round(($uniqueStudentCount / $totalStudents) * 100, 1))
            : 0;

        $leaderboard = $donations
            ->groupBy(fn (IhsanDonation $d) => $d->classroom ?: 'غير محدد')
            ->map(fn ($group, $classroom) => [
                'classroom' => $classroom,
                'total' => (float) $group->sum('amount'),
                'count' => $group->count(),
            ])
            ->sortByDesc('total')
            ->values()
            ->take(10)
            ->all();

        $serializedDonations = $donations->map(function (IhsanDonation $d) use ($maskAnonymous) {
            $displayName = ($maskAnonymous && $d->is_anonymous) ? 'فاعل خير' : $d->donor_name;

            return [
                'id' => $d->id,
                'receipt_number' => $d->receipt_number,
                'donor_name' => $displayName,
                'classroom' => $d->classroom ?: 'غير محدد',
                'parent_phone' => $maskAnonymous ? '' : ($d->student?->parent_phone ?? ''),
                'amount' => (float) $d->amount,
                'payment_method' => $d->payment_method->value,
                'payment_method_label' => $d->payment_method->label(),
                'is_anonymous' => (bool) $d->is_anonymous,
                'notes' => $maskAnonymous ? '' : ($d->notes ?? ''),
                'donated_at' => $d->donated_at?->format('Y-m-d H:i') ?? '',
            ];
        })->values()->all();

        return [
            'stats' => [
                'total_collected' => $totalCollected,
                'target_amount' => (float) $campaign->target_amount,
                'progress_pct' => $progressPct,
                'receipts_count' => $donations->count(),
                'unique_students' => $uniqueStudentCount,
                'total_students' => $totalStudents,
                'participation_pct' => $participationPct,
                'cash_total' => $cashTotal,
                'transfer_total' => $transferTotal,
                'in_kind_total' => $inKindTotal,
            ],
            'leaderboard' => $leaderboard,
            'donations' => $serializedDonations,
        ];
    }
}
