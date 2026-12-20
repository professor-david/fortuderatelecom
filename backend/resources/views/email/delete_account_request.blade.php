
<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
  <div style="margin:50px auto;width:70%;padding:20px 0">
    <div style="border-bottom:1px solid #eee">
      <a href="{{ $app_url ?? env('APP_URL') }}" style="font-size:1.4em;color: #2038E2;text-decoration:none;font-weight:600"><span>{{ $app_name ?? env('APP_NAME') }}</span></a>
    </div>
    <p style="font-size:1.1em;color:#c0392b;"><b>Account deletion request</b></p>

    <p>A user has submitted a request to delete their account. Review the details below and process according to your policy.</p>

    <p><b>Request details</b></p>
    <table style="border-collapse: collapse; width: 100%; max-width: 560px;">
      <tr>
        <td style="border: 1px solid #dddddd; padding: 8px;"><b>Account username</b></td>
        <td style="border: 1px solid #dddddd; padding: 8px;">{{ $account_username }}</td>
      </tr>
      @isset($account_name)
      <tr>
        <td style="border: 1px solid #dddddd; padding: 8px;"><b>Name</b></td>
        <td style="border: 1px solid #dddddd; padding: 8px;">{{ $account_name }}</td>
      </tr>
      @endisset
      <tr>
        <td style="border: 1px solid #dddddd; padding: 8px;"><b>Account email</b></td>
        <td style="border: 1px solid #dddddd; padding: 8px;">{{ $account_email }}</td>
      </tr>
      @isset($phone)
      <tr>
        <td style="border: 1px solid #dddddd; padding: 8px;"><b>Phone</b></td>
        <td style="border: 1px solid #dddddd; padding: 8px;">{{ $phone }}</td>
      </tr>
      @endisset
      @isset($account_balance)
      <tr>
        <td style="border: 1px solid #dddddd; padding: 8px;"><b>Wallet balance</b></td>
        <td style="border: 1px solid #dddddd; padding: 8px;">₦{{ $account_balance }}</td>
      </tr>
      @endisset
      @isset($account_type)
      <tr>
        <td style="border: 1px solid #dddddd; padding: 8px;"><b>Account type</b></td>
        <td style="border: 1px solid #dddddd; padding: 8px;">{{ $account_type }}</td>
      </tr>
      @endisset
      @isset($request_ref)
      <tr>
        <td style="border: 1px solid #dddddd; padding: 8px;"><b>Reference</b></td>
        <td style="border: 1px solid #dddddd; padding: 8px;">{{ $request_ref }}</td>
      </tr>
      @endisset
      <tr>
        <td style="border: 1px solid #dddddd; padding: 8px;"><b>Date</b></td>
        <td style="border: 1px solid #dddddd; padding: 8px;">{{ $date }}</td>
      </tr>
    </table>

    @isset($reason)
    <p><b>Reason / message from user:</b></p>
    <p style="background-color: #f4f4f7; padding: 15px; border-left: 4px solid #c0392b;">{{ $reason }}</p>
    @endisset

    <p style="font-size:0.95em;color:#666;">Do not share this email. Verify the user identity before completing deletion.</p>

    <br>
    @isset($app_phone)
    <p>For internal use — contact support WhatsApp {{ $app_phone }}</p>
    @else
    <p>For internal use only.</p>
    @endisset
    <p style="font-size:0.9em;">Regards,<br /><span>{{ $app_name ?? env('APP_NAME') }}</span></p>
    <hr style="border:none;border-top:1px solid #eee" />
    <div style="float:right;padding:8px 0;color:#aaa;font-size:0.8em;line-height:1;font-weight:300">
      <p><span>{{ $app_name ?? env('APP_NAME') }}</span></p>
      <p><span>{{ $app_url ?? env('APP_URL') }}</span></p>
    </div>
  </div>
</div>
