<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class PlayerProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'bio',
        'avatar_url',
        'location',
        'level',
        'rating',
        'wins',
        'losses',
        'preferred_role',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'wins' => 'integer',
            'losses' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function games(): BelongsToMany
    {
        return $this->belongsToMany(Game::class, 'player_games')
            ->withPivot('skill_level')
            ->withTimestamps();
    }
}
