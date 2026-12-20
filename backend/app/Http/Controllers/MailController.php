<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Mail;
use Exception;
use Swift_TransportException;

class MailController extends Controller
{
    public static function send_mail($user_data, $template)
    {
        try {
            // Validate email address before attempting to send
            if (empty($user_data['email']) || !filter_var($user_data['email'], FILTER_VALIDATE_EMAIL)) {
                return false;
            }

            Mail::send($template, $user_data, function ($message) use ($user_data) {
                $message
                    ->to($user_data['email'], $user_data['username'] ?? 'User')
                    ->subject($user_data['title'] ?? 'Notification');
                $message->from(env('MAIL_FROM_ADDRESS'), $user_data['app_name'] ?? env('APP_NAME'));
         });

            // Check for failures
            if (Mail::failures()) {
        return false;
            }

        return true;
        } catch (Swift_TransportException $e) {
            // Handle SMTP transport errors (like 503 errors)
            return false;
        } catch (Exception $e) {
            // Handle any other mail-related exceptions
            return false;
     }
     }
}
