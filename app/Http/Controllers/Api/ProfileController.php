<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\UpdateProfileRequest;
use Illuminate\Http\JsonResponse;

class ProfileController extends Controller
{
    public function show(): JsonResponse
    {
        $profile = request()->user()
            ->profile()
            ->with('games')
            ->first();

        return response()->json([
            'profile' => $profile,
        ]);
    }

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $profile = $user->profile ?? $user->profile()->create([
            'level' => 'Beginner',
            'rating' => 1000,
            'wins' => 0,
            'losses' => 0,
        ]);

        $profile->update($request->only([
            'bio',
            'avatar_url',
            'location',
            'level',
            'preferred_role',
            'rating',
            'wins',
            'losses',
        ]));

        if ($request->has('games')) {
            $profile->games()->sync($request->input('games'));
        }

        return response()->json([
            'profile' => $profile->fresh(['games', 'user']),
        ]);
    }
}
