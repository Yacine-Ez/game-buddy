<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\LoginRequest;
use App\Http\Requests\Api\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            'name' => $request->input('name'),
            'email' => $request->input('email'),
            'password' => Hash::make($request->input('password')),
        ]);

        $user->profile()->create([
            'level' => 'Beginner',
            'rating' => 1000,
            'wins' => 0,
            'losses' => 0,
        ]);

        $token = $user->createToken('gamebuddy')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user->load(['profile', 'profile.games']),
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->input('email'))->first();

        if (! $user || ! Hash::check($request->input('password'), $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $user->createToken('gamebuddy')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user->load(['profile', 'profile.games']),
        ]);
    }

    public function me(): JsonResponse
    {
        return response()->json([
            'user' => request()->user()->load(['profile', 'profile.games']),
        ]);
    }

    public function logout(): JsonResponse
    {
        request()->user()?->currentAccessToken()?->delete();

        return response()->json(['message' => 'Logged out successfully.']);
    }
}
