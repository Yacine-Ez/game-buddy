<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreMessageRequest;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $conversationUserId = $request->integer('user_id');

        $query = Message::query()->with(['sender.profile', 'receiver.profile', 'invitation']);

        if ($conversationUserId) {
            $query->where(function ($builder) use ($userId, $conversationUserId): void {
                $builder->where(function ($subQuery) use ($userId, $conversationUserId): void {
                    $subQuery->where('sender_id', $userId)->where('receiver_id', $conversationUserId);
                })->orWhere(function ($subQuery) use ($userId, $conversationUserId): void {
                    $subQuery->where('sender_id', $conversationUserId)->where('receiver_id', $userId);
                });
            });
        } else {
            $query->where(function ($builder) use ($userId): void {
                $builder->where('sender_id', $userId)->orWhere('receiver_id', $userId);
            });
        }

        return response()->json([
            'messages' => $query->latest()->get(),
        ]);
    }

    public function store(StoreMessageRequest $request): JsonResponse
    {
        if ($request->integer('receiver_id') === $request->user()->id) {
            return response()->json([
                'message' => 'You cannot message yourself.',
            ], 422);
        }

        $message = Message::create([
            'sender_id' => $request->user()->id,
            'receiver_id' => $request->integer('receiver_id'),
            'invitation_id' => $request->input('invitation_id'),
            'content' => $request->string('content'),
        ]);

        return response()->json([
            'message' => $message->load(['sender.profile', 'receiver.profile', 'invitation']),
        ], 201);
    }
}
