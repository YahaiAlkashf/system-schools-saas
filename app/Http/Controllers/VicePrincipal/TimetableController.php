<?php

namespace App\Http\Controllers\VicePrincipal;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Principal\TimetableController as PrincipalTimetableController;
use App\Http\Controllers\Principal\WaitingAssignmentController;
use App\Http\Requests\Principal\StoreWaitingAssignmentRequest;
use App\Models\WaitingAssignment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TimetableController extends Controller
{
    public function __construct(
        private readonly WaitingAssignmentController $waitingController
    ) {}

    public function index(Request $request): Response|JsonResponse
    {
        $school = $request->user()->school;
        $data = PrincipalTimetableController::buildPayload($school->id, $request->input('waiting_date'));

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($data);
        }

        return Inertia::render('VicePrincipal/Timetable', [
            'initialData' => $data,
            'schoolName' => $school->name,
        ]);
    }

    public function waitingSuggestions(Request $request): JsonResponse
    {
        return $this->waitingController->suggestions($request);
    }

    public function storeWaiting(StoreWaitingAssignmentRequest $request): JsonResponse
    {
        return $this->waitingController->store($request);
    }

    public function destroyWaiting(Request $request, WaitingAssignment $waiting): JsonResponse
    {
        return $this->waitingController->destroy($request, $waiting);
    }
}
