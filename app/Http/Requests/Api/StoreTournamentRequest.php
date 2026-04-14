<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;

class StoreTournamentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'game_id' => ['nullable', 'integer', 'exists:games,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'location' => ['nullable', 'string', 'max:255'],
            'max_players' => ['required', 'integer', 'min:2', 'max:512'],
            'starts_at' => ['nullable', 'date'],
            'status' => ['nullable', 'in:open,ongoing,closed'],
        ];
    }
}
