<div style="font-family: Helvetica,Arial,sans-serif;max-width:640px;margin:0 auto;line-height:1.6">
  <div style="padding:24px 0">
    <p style="font-size:1.2em;font-weight:600;color:#2038E2">{{ $app_name ?? config('app.name') }}</p>
    <p><strong>New WhatsApp support request</strong></p>

    @if(!empty($admin_notice))
      <p style="background:#fff8e6;border-left:4px solid #FF5A00;padding:12px 16px;margin:16px 0">
        {{ $admin_notice }}
      </p>
    @endif

    <table style="border-collapse:collapse;width:100%;max-width:480px">
      <tr>
        <td style="border:1px solid #ddd;padding:8px"><strong>Ticket ID</strong></td>
        <td style="border:1px solid #ddd;padding:8px">{{ $support_request_id ?? '—' }}</td>
      </tr>
      <tr>
        <td style="border:1px solid #ddd;padding:8px"><strong>WhatsApp</strong></td>
        <td style="border:1px solid #ddd;padding:8px">{{ $phone ?? '—' }}</td>
      </tr>
      <tr>
        <td style="border:1px solid #ddd;padding:8px"><strong>Name</strong></td>
        <td style="border:1px solid #ddd;padding:8px">{{ $user_name ?? '—' }}</td>
      </tr>
      <tr>
        <td style="border:1px solid #ddd;padding:8px"><strong>Username</strong></td>
        <td style="border:1px solid #ddd;padding:8px">{{ $username ?? 'N/A' }}</td>
      </tr>
      <tr>
        <td style="border:1px solid #ddd;padding:8px"><strong>Email</strong></td>
        <td style="border:1px solid #ddd;padding:8px">{{ $user_email ?? 'N/A' }}</td>
      </tr>
    </table>

    <p><strong>Message / summary</strong></p>
    <p style="background:#f4f4f7;padding:12px 16px;border-left:4px solid #2038E2">{{ $support_message ?? '—' }}</p>

    <p style="font-size:0.9em;color:#666;margin-top:24px">Please review this ticket in your admin panel and assist the customer.</p>
  </div>
</div>
