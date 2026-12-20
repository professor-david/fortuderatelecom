<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WhatsappSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'phone',
        'customer_name',
        'username',
        'state',
        'data',
        'user_id',
        'token',
        'pending_action',
        'is_authenticated',
        'pin_attempts',
        'blocked_until',
        'last_activity'
    ];

    protected $casts = [
        'data' => 'array',
        'is_authenticated' => 'boolean',
    ];
}
