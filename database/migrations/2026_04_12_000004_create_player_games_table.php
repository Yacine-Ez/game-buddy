<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('player_games', function (Blueprint $table) {
            $table->id();
            $table->foreignId('player_profile_id')->constrained('player_profiles')->cascadeOnDelete();
            $table->foreignId('game_id')->constrained()->cascadeOnDelete();
            $table->string('skill_level')->nullable();
            $table->timestamps();

            $table->unique(['player_profile_id', 'game_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('player_games');
    }
};
