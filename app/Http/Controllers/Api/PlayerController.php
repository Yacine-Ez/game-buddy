<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Game;
use App\Models\PlayerProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PlayerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = PlayerProfile::query()->with(['user', 'games']);

        if ($search = $request->string('search')->toString()) {
            $query->where(function ($builder) use ($search): void {
                $builder->whereHas('user', function ($userQuery) use ($search): void {
                    $userQuery->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                })
                ->orWhere('bio', 'like', "%{$search}%")
                ->orWhere('location', 'like', "%{$search}%");
            });
        }

        if ($request->filled('game_id')) {
            $query->whereHas('games', function ($builder) use ($request): void {
                $builder->where('games.id', $request->integer('game_id'));
            });
        }

        if ($request->filled('level')) {
            $query->where('level', $request->input('level'));
        }

        return response()->json([
            'players' => $query->latest()->get(),
            'games' => Game::query()->orderBy('name')->get(),
        ]);
    }
}
