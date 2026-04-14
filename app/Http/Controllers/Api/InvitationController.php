<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\RespondInvitationRequest;
use App\Http\Requests\Api\StoreInvitationRequest;
use App\Models\Invitation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InvitationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        $invitations = Invitation::query()
            ->with(['sender.profile', 'receiver.profile', 'game'])
            ->where(function ($query) use ($userId): void {
                $query->where('sender_id', $userId)
                    ->orWhere('receiver_id', $userId);
            })
            ->latest()
            ->get();

        return response()->json([
            'invitations' => $invitations,
        ]);
    }

    public function store(StoreInvitationRequest $request): JsonResponse
    {
        if ($request->integer('receiver_id') === $request->user()->id) {
            return response()->json([
                'message' => 'You cannot invite yourself.',
            ], 422);
        }

        $invitation = Invitation::create([
            'sender_id' => $request->user()->id,
            'receiver_id' => $request->integer('receiver_id'),
            'game_id' => $request->input('game_id'),
            'message' => $request->input('message'),
            'status' => 'pending',
        ]);

        return response()->json([
            'invitation' => $invitation->load(['sender.profile', 'receiver.profile', 'game']),
        ], 201);
    }

    public function respond(RespondInvitationRequest $request): JsonResponse
    {
        $invitation = Invitation::query()
            ->where('id', $request->integer('invitation_id'))
            ->where('receiver_id', $request->user()->id)
            ->firstOrFail();

        $invitation->update([
            'status' => $request->string('status'),
            'responded_at' => now(),
        ]);

        return response()->json([
            'invitation' => $invitation->fresh(['sender.profile', 'receiver.profile', 'game']),
        ]);
    }
}
