<?php

namespace Database\Seeders;

use App\Models\Game;
use App\Models\Invitation;
use App\Models\Message;
use App\Models\Tournament;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $games = collect([
            ['name' => 'FIFA', 'slug' => 'fifa', 'image' => '/images/EA_FC25_Standard_KeyArt_16-9_3840x2160_Hypermotion.png'],
            ['name' => 'PUBG', 'slug' => 'pubg', 'image' => '/images/pubg-battlegrounds.png'],
            ['name' => 'Apex Legends', 'slug' => 'apex-legends', 'image' => '/images/landscape_comp-4157.jpeg'],
            ['name' => 'Rocket League', 'slug' => 'rocket-league', 'image' => '/images/rocket-league-steam.webp'],
            ['name' => 'Call of Duty: Warzone', 'slug' => 'call-of-duty-warzone', 'image' => '/images/callofduty.png'],
            ['name' => 'Fortnite', 'slug' => 'fortnite', 'image' => '/images/landscape_comp-4157.jpeg'],
        ])->map(function (array $game): Game {
            return Game::firstOrCreate(
                ['slug' => $game['slug']],
                [
                    'name' => $game['name'],
                    'image_url' => $game['image'],
                ]
            );
        });

        $mainUser = User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        $mainProfile = $mainUser->profile()->create([
            'bio' => 'Casual player who likes friendly competition.',
            'location' => 'Casablanca',
            'level' => 'Intermediate',
            'rating' => 1320,
            'wins' => 18,
            'losses' => 7,
            'preferred_role' => 'Mid',
        ]);

        $mainProfile->games()->sync([
            $games[0]->id => ['skill_level' => 'Advanced'],
            $games[1]->id => ['skill_level' => 'Intermediate'],
        ]);

        $players = collect([
            [
                'name' => 'Amina El Idrissi',
                'email' => 'amina@example.com',
                'bio' => 'Strategic player and tournament organizer.',
                'location' => 'Rabat',
                'level' => 'Pro',
                'rating' => 1580,
                'wins' => 42,
                'losses' => 11,
                'preferred_role' => 'Captain',
                'games' => [$games[0]->id, $games[2]->id],
            ],
            [
                'name' => 'Yassine Benali',
                'email' => 'yassine@example.com',
                'bio' => 'Enjoys team games and chatting before matches.',
                'location' => 'Tanger',
                'level' => 'Beginner',
                'rating' => 980,
                'wins' => 5,
                'losses' => 8,
                'preferred_role' => 'Support',
                'games' => [$games[1]->id, $games[5]->id],
            ],
            [
                'name' => 'Sara Karam',
                'email' => 'sara@example.com',
                'bio' => 'Always ready for Rocket League and Apex.',
                'location' => 'Marrakech',
                'level' => 'Advanced',
                'rating' => 1410,
                'wins' => 23,
                'losses' => 9,
                'preferred_role' => 'Striker',
                'games' => [$games[3]->id, $games[4]->id],
            ],
        ])->map(function (array $data): User {
            $user = User::factory()->create([
                'name' => $data['name'],
                'email' => $data['email'],
            ]);

            $profile = $user->profile()->create([
                'bio' => $data['bio'],
                'location' => $data['location'],
                'level' => $data['level'],
                'rating' => $data['rating'],
                'wins' => $data['wins'],
                'losses' => $data['losses'],
                'preferred_role' => $data['preferred_role'],
            ]);

            $profile->games()->sync($data['games']);

            return $user;
        });

        Invitation::create([
            'sender_id' => $mainUser->id,
            'receiver_id' => $players[0]->id,
            'game_id' => $games[0]->id,
            'message' => 'Ready for a quick FIFA challenge?',
            'status' => 'pending',
        ]);

        Message::create([
            'sender_id' => $players[0]->id,
            'receiver_id' => $mainUser->id,
            'content' => 'Hey, let us set up a match tonight.',
        ]);

        $tournaments = [
            [
                'game' => $games[0],
                'organizer' => $players[0],
                'title' => 'Weekend FIFA Showdown',
                'description' => 'Competitive bracket for FIFA players.',
                'location' => 'Casablanca',
                'max_players' => 16,
                'starts_at' => now()->addDays(2),
            ],
            [
                'game' => $games[1],
                'organizer' => $players[1],
                'title' => 'Weekend PUBG Cup',
                'description' => 'Friendly bracket for local players.',
                'location' => 'Online',
                'max_players' => 8,
                'starts_at' => now()->addDays(3),
            ],
            [
                'game' => $games[2],
                'organizer' => $players[0],
                'title' => 'Apex Legends Clash',
                'description' => 'Squad battles for Apex fans.',
                'location' => 'Rabat',
                'max_players' => 20,
                'starts_at' => now()->addDays(4),
            ],
            [
                'game' => $games[3],
                'organizer' => $players[2],
                'title' => 'Rocket League Finals',
                'description' => 'Fast-paced Rocket League tournament.',
                'location' => 'Marrakech',
                'max_players' => 12,
                'starts_at' => now()->addDays(5),
            ],
            [
                'game' => $games[4],
                'organizer' => $players[2],
                'title' => 'Warzone Weekly Cup',
                'description' => 'Battle royale survival challenge.',
                'location' => 'Online',
                'max_players' => 24,
                'starts_at' => now()->addDays(6),
            ],
            [
                'game' => $games[5],
                'organizer' => $players[1],
                'title' => 'Fortnite Duo Arena',
                'description' => 'Duo competition for Fortnite players.',
                'location' => 'Tangier',
                'max_players' => 32,
                'starts_at' => now()->addDays(7),
            ],
        ];

        foreach ($tournaments as $entry) {
            $tournament = Tournament::create([
                'organizer_id' => $entry['organizer']->id,
                'game_id' => $entry['game']->id,
                'title' => $entry['title'],
                'description' => $entry['description'],
                'location' => $entry['location'],
                'max_players' => $entry['max_players'],
                'starts_at' => $entry['starts_at'],
                'status' => 'open',
            ]);

            $tournament->players()->syncWithoutDetaching([
                $entry['organizer']->id => ['joined_at' => now()],
                $mainUser->id => ['joined_at' => now()],
            ]);
        }
    }
}
