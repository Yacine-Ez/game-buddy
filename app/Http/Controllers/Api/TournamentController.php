<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\JoinTournamentRequest;
use App\Http\Requests\Api\StoreTournamentRequest;
use App\Models\Tournament;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TournamentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $tournaments = Tournament::query()
            ->with(['organizer.profile', 'game', 'players.profile'])
            ->withCount('players')
            ->latest()
            ->get();

        return response()->json([
            'tournaments' => $tournaments,
        ]);
    }

    public function store(StoreTournamentRequest $request): JsonResponse
    {
        $tournament = Tournament::create([
            'organizer_id' => $request->user()->id,
            'game_id' => $request->input('game_id'),
            'title' => $request->input('title'),
            'description' => $request->input('description'),
            'location' => $request->input('location'),
            'max_players' => $request->integer('max_players'),
            'starts_at' => $request->input('starts_at'),
            'status' => $request->input('status', 'open'),
        ]);

        return response()->json([
            'tournament' => $tournament->load(['organizer.profile', 'game', 'players.profile']),
        ], 201);
    }

    public function join(JoinTournamentRequest $request): JsonResponse
    {
        $tournament = Tournament::query()->withCount('players')->findOrFail($request->integer('tournament_id'));

        if ($tournament->players_count >= $tournament->max_players) {
            return response()->json([
                'message' => 'This tournament is already full.',
            ], 422);
        }

        $attached = $tournament->players()->syncWithoutDetaching([
            $request->user()->id => ['joined_at' => now()],
        ]);

        return response()->json([
            'message' => isset($attached[$request->user()->id]) ? 'Joined tournament successfully.' : 'You are already in this tournament.',
            'tournament' => $tournament->fresh(['organizer.profile', 'game', 'players.profile']),
        ]);
    }
}
