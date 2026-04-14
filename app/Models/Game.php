<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Game extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'image_url',
    ];

    public function players(): BelongsToMany
    {
        return $this->belongsToMany(PlayerProfile::class, 'player_games')
            ->withPivot('skill_level')
            ->withTimestamps();
    }
}
