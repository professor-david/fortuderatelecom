<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WhatsappMessage extends Model
{
    use HasFactory;

    protected $fillable = [
        'message_id',
        'from_phone',
        'from_name',
        'message_type',
        'message_content',
        'media_url',
        'media_mime_type',
        'raw_payload',
        'direction',
        'status',
        'whatsapp_timestamp'
    ];

    protected $casts = [
        'raw_payload' => 'array',
        'whatsapp_timestamp' => 'datetime'
    ];
}
