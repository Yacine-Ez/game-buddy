<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StatsController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user()->load(['profile', 'tournaments']);
        $profile = $user->profile;

        return response()->json([
            'stats' => [
                'rating' => $profile?->rating ?? 0,
                'wins' => $profile?->wins ?? 0,
                'losses' => $profile?->losses ?? 0,
                'games_played' => ($profile?->wins ?? 0) + ($profile?->losses ?? 0),
                'invitations_sent' => $user->sentInvitations()->count(),
                'invitations_received' => $user->receivedInvitations()->count(),
                'accepted_invitations' => $user->receivedInvitations()->where('status', 'accepted')->count(),
                'messages_sent' => $user->sentMessages()->count(),
                'tournaments_joined' => $user->tournaments()->count(),
                'badges' => $this->badgesFor($profile?->rating ?? 0, $profile?->wins ?? 0),
            ],
        ]);
    }

    private function badgesFor(int $rating, int $wins): array
    {
        $badges = [];

        if ($rating >= 1200) {
            $badges[] = 'Competitor';
        }

        if ($rating >= 1500) {
            $badges[] = 'Elite';
        }

        if ($wins >= 10) {
            $badges[] = 'Winner';
        }

        if (empty($badges)) {
            $badges[] = 'Rookie';
        }

        return $badges;
    }
}
