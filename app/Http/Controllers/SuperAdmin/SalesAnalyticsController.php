<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use App\Models\PlatformInvoice;
use App\Models\PlatformOwnerExpense;
use App\Models\SchoolContract;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SalesAnalyticsController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('SuperAdmin/SalesAnalytics');
    }

    public function data(Request $request): JsonResponse
    {
        $period = in_array($request->input('period'), ['weekly', 'monthly', 'annual'], true)
            ? $request->input('period')
            : 'monthly';

        $invoices = PlatformInvoice::where('status', InvoiceStatus::PAID->value)->get();
        $expenses = PlatformOwnerExpense::all();
        $signedContracts = SchoolContract::where('status', 'signed')->count();

        $series = [];
        $now = now();

        if ($period === 'weekly') {
            for ($i = 7; $i >= 0; $i--) {
                $start = $now->copy()->subWeeks($i)->startOfWeek();
                $end = $now->copy()->subWeeks($i)->endOfWeek();
                $rev = (float) $invoices->filter(fn ($inv) => $this->inRange($inv->issued_at ?? $inv->created_at, $start, $end))->sum('total_amount');
                $cnt = $invoices->filter(fn ($inv) => $this->inRange($inv->issued_at ?? $inv->created_at, $start, $end))->count();
                $exp = (float) $expenses->filter(fn ($e) => $this->inRange($e->expense_date ?? $e->created_at, $start, $end))->sum('amount');

                $series[] = [
                    'label' => $start->format('m/d'),
                    'sales_count' => $cnt,
                    'revenue' => round($rev, 2),
                    'expenses' => round($exp, 2),
                    'profit' => round($rev - $exp, 2),
                ];
            }
        } elseif ($period === 'annual') {
            for ($i = 4; $i >= 0; $i--) {
                $year = $now->year - $i;
                $rev = (float) $invoices->filter(fn ($inv) => ($inv->issued_at ?? $inv->created_at)?->year === $year)->sum('total_amount');
                $cnt = $invoices->filter(fn ($inv) => ($inv->issued_at ?? $inv->created_at)?->year === $year)->count();
                $exp = (float) $expenses->filter(fn ($e) => ($e->expense_date ?? $e->created_at)?->year === $year)->sum('amount');

                $series[] = [
                    'label' => (string) $year,
                    'sales_count' => $cnt,
                    'revenue' => round($rev, 2),
                    'expenses' => round($exp, 2),
                    'profit' => round($rev - $exp, 2),
                ];
            }
        } else {
            for ($i = 11; $i >= 0; $i--) {
                $m = $now->copy()->subMonths($i);
                $start = $m->copy()->startOfMonth();
                $end = $m->copy()->endOfMonth();
                $rev = (float) $invoices->filter(fn ($inv) => $this->inRange($inv->issued_at ?? $inv->created_at, $start, $end))->sum('total_amount');
                $cnt = $invoices->filter(fn ($inv) => $this->inRange($inv->issued_at ?? $inv->created_at, $start, $end))->count();
                $exp = (float) $expenses->filter(fn ($e) => $this->inRange($e->expense_date ?? $e->created_at, $start, $end))->sum('amount');

                $series[] = [
                    'label' => $m->format('Y-m'),
                    'sales_count' => $cnt,
                    'revenue' => round($rev, 2),
                    'expenses' => round($exp, 2),
                    'profit' => round($rev - $exp, 2),
                ];
            }
        }

        $totalRevenue = (float) $invoices->sum('total_amount');
        $totalExpenses = (float) $expenses->sum('amount');

        return response()->json([
            'period' => $period,
            'summary' => [
                'sales_count' => $invoices->count(),
                'signed_contracts' => $signedContracts,
                'total_revenue' => round($totalRevenue, 2),
                'total_expenses' => round($totalExpenses, 2),
                'net_profit' => round($totalRevenue - $totalExpenses, 2),
            ],
            'series' => $series,
        ]);
    }

    private function inRange($date, Carbon $start, Carbon $end): bool
    {
        if (! $date) {
            return false;
        }
        $c = $date instanceof Carbon ? $date : Carbon::parse($date);

        return $c->betweenIncluded($start, $end);
    }
}
