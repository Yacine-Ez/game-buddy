<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;

class StoreInvitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'receiver_id' => ['required', 'integer', 'exists:users,id'],
            'game_id' => ['nullable', 'integer', 'exists:games,id'],
            'message' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
