
<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
  <div style="margin:50px auto;width:70%;padding:20px 0">
    <div style="border-bottom:1px solid #eee">
      <a href="" style="font-size:1.4em;color: #2038E2;text-decoration:none;font-weight:600"><span>{{ $app_name }}</span></a>
    </div>
    <p style="font-size:1.1em"><b>New Contact Form Submission</b></p>

    <p><b>Contact Details Below 👇🏿👇🏿👇🏿</b></p>
    <table style="border-collapse: collapse; width: 50%;">
    <tr>
    <td style="border: 1px solid #dddddd; padding: 8px;"><b>Name</b></td>
    <td style="border: 1px solid #dddddd; padding: 8px;">{{ $contact_name }}</td>
  </tr>
  <tr>
    <td style="border: 1px solid #dddddd; padding: 8px;"><b>Email</b></td>
    <td style="border: 1px solid #dddddd; padding: 8px;">{{ $contact_email }}</td>
  </tr>
  <tr>
    <td style="border: 1px solid #dddddd; padding: 8px;"><b>Phone</b></td>
    <td style="border: 1px solid #dddddd; padding: 8px;">{{ $contact_phone }}</td>
  </tr>
  <tr>
    <td style="border: 1px solid #dddddd; padding: 8px;"><b>Date</b></td>
    <td style="border: 1px solid #dddddd; padding: 8px;">{{ $date }}</td>
  </tr>
</table>
    <p><b>Message:</b></p>
    <p style="background-color: #f4f4f7; padding: 15px; border-left: 4px solid #2038E2;">{{ $contact_message }}</p>
    <br>
    <br>
    <p> For more information contact us on whatsapp {{ $app_phone }} </p>
    <p style="font-size:0.9em;">Regards,<br /><span>{{ $app_name }}</span></p>
    <hr style="border:none;border-top:1px solid #eee" />
    <div style="float:right;padding:8px 0;color:#aaa;font-size:0.8em;line-height:1;font-weight:300">
      <p><span>{{ $app_name }}</span> Inc</p>
    </div>
  </div>
</div>

