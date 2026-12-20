<?php
declare(strict_types=1);

const DELETE_REQUEST_TO = 'delete@Fortuderatelecom.com';
const DELETE_REQUEST_FROM = 'noreply@Fortuderatelecom.com';

$sent = false;
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $honeypot = trim((string) ($_POST['company'] ?? ''));
    if ($honeypot !== '') {
        $sent = true;
    } else {
        $requestType = trim((string) ($_POST['request_type'] ?? ''));
        $username = trim((string) ($_POST['username'] ?? ''));
        $email = trim((string) ($_POST['email'] ?? ''));
        $transid = trim((string) ($_POST['transid'] ?? ''));
        $reason = trim((string) ($_POST['reason'] ?? ''));

        $validTypes = ['account', 'data'];
        if (! in_array($requestType, $validTypes, true)) {
            $error = 'Please select a valid request type.';
        } elseif ($username === '' || $email === '' || $transid === '') {
            $error = 'Username, email, and TransID are required.';
        } elseif (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $error = 'Please enter a valid email address.';
        } else {
            $typeLabel = $requestType === 'account' ? 'ACCOUNT DELETE' : 'DATA DELETE';
            $subject = "Fortuderatelecom {$typeLabel} — {$username}";
            $body = implode("\n", [
                'Fortuderatelecom deletion request',
                '========================',
                '',
                'Request type: ' . $typeLabel,
                'Username: ' . $username,
                'Registered email: ' . $email,
                'TransID: ' . $transid,
                'Reason:',
                $reason !== '' ? $reason : '(not provided)',
                '',
                'Submitted: ' . gmdate('Y-m-d H:i:s') . ' UTC',
                'IP: ' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'),
            ]);

            $headers = [
                'From: Fortuderatelecom Deletion <' . DELETE_REQUEST_FROM . '>',
                'Reply-To: ' . $email,
                'Content-Type: text/plain; charset=UTF-8',
                'X-Mailer: PHP/' . PHP_VERSION,
            ];

            if (@mail(DELETE_REQUEST_TO, $subject, $body, implode("\r\n", $headers))) {
                $sent = true;
            } else {
                $error = 'We could not send your request right now. Please email ' . DELETE_REQUEST_TO . ' directly.';
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Submit an Fortuderatelecom account or data deletion request.">
    <title>Delete my data — Fortuderatelecom</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --navy: #2C456D;
            --blue: #2C456D;
            --gold: #CDDC39;
            --bg: #F7F8F2;
            --card: #ffffff;
            --text: #1A1A1A;
            --muted: #637381;
            --line: #e2e8f0;
            --danger: #d32f2f;
            --success: #1b806a;
        }

        * { box-sizing: border-box; }

        body {
            margin: 0;
            min-height: 100vh;
            font-family: 'DM Sans', system-ui, sans-serif;
            background: var(--bg);
            color: var(--text);
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 24px 16px 48px;
        }

        .shell {
            width: 100%;
            max-width: 440px;
        }

        .logo {
            text-align: center;
            margin-bottom: 28px;
        }

        .logo span {
            display: inline-block;
            font-weight: 700;
            font-size: 1.25rem;
            color: var(--navy);
            letter-spacing: -0.03em;
        }

        .logo small {
            display: block;
            margin-top: 4px;
            font-size: 0.8125rem;
            color: var(--muted);
            font-weight: 500;
        }

        .card {
            background: var(--card);
            border-radius: 20px;
            padding: 28px 24px 32px;
            box-shadow: 0 4px 24px rgba(0, 48, 136, 0.06);
            border: 1px solid var(--line);
        }

        .progress-wrap {
            margin-bottom: 28px;
        }

        .progress-meta {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            margin-bottom: 10px;
            font-size: 0.8125rem;
            font-weight: 600;
            color: var(--muted);
        }

        .progress-meta .step-label {
            color: var(--blue);
        }

        .progress-track {
            height: 6px;
            background: var(--line);
            border-radius: 999px;
            overflow: hidden;
        }

        .progress-fill {
            height: 100%;
            width: 33%;
            background: linear-gradient(90deg, var(--blue), var(--gold));
            border-radius: 999px;
            transition: width 0.35s ease;
        }

        .steps-dots {
            display: flex;
            justify-content: space-between;
            margin-top: 12px;
            padding: 0 2px;
        }

        .dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--line);
            transition: background 0.3s ease, transform 0.3s ease;
        }

        .dot.active {
            background: var(--blue);
            transform: scale(1.15);
        }

        .dot.done {
            background: var(--gold);
        }

        .panel {
            display: none;
            animation: fadeIn 0.35s ease;
        }

        .panel.active {
            display: block;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }

        h1 {
            margin: 0 0 8px;
            font-size: 1.35rem;
            font-weight: 700;
            color: var(--navy);
            letter-spacing: -0.02em;
        }

        .sub {
            margin: 0 0 22px;
            font-size: 0.9375rem;
            color: var(--muted);
            line-height: 1.5;
        }

        .choice {
            display: block;
            width: 100%;
            text-align: left;
            padding: 16px 18px;
            margin-bottom: 12px;
            border: 2px solid var(--line);
            border-radius: 14px;
            background: #fff;
            cursor: pointer;
            transition: border-color 0.2s, background 0.2s;
            font-family: inherit;
        }

        .choice:hover {
            border-color: rgba(0, 88, 168, 0.35);
        }

        .choice.selected {
            border-color: var(--blue);
            background: rgba(0, 88, 168, 0.04);
        }

        .choice strong {
            display: block;
            font-size: 0.9375rem;
            color: var(--navy);
            margin-bottom: 4px;
        }

        .choice span {
            font-size: 0.8125rem;
            color: var(--muted);
            line-height: 1.45;
        }

        label.field {
            display: block;
            margin-bottom: 16px;
        }

        label.field span {
            display: block;
            font-size: 0.8125rem;
            font-weight: 600;
            color: var(--text);
            margin-bottom: 6px;
        }

        input[type="text"],
        input[type="email"],
        textarea {
            width: 100%;
            padding: 12px 14px;
            border: 1px solid var(--line);
            border-radius: 12px;
            font: inherit;
            font-size: 0.9375rem;
            color: var(--text);
            transition: border-color 0.2s, box-shadow 0.2s;
        }

        input:focus,
        textarea:focus {
            outline: none;
            border-color: var(--blue);
            box-shadow: 0 0 0 3px rgba(0, 88, 168, 0.12);
        }

        textarea {
            min-height: 88px;
            resize: vertical;
        }

        .hint {
            font-size: 0.75rem;
            color: var(--muted);
            margin-top: 4px;
        }

        .review-box {
            background: #f8fafc;
            border-radius: 14px;
            padding: 16px 18px;
            margin-bottom: 20px;
            font-size: 0.875rem;
            line-height: 1.55;
        }

        .review-box dt {
            font-weight: 600;
            color: var(--muted);
            font-size: 0.6875rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            margin-top: 12px;
        }

        .review-box dt:first-child {
            margin-top: 0;
        }

        .review-box dd {
            margin: 4px 0 0;
            color: var(--text);
            word-break: break-word;
        }

        .warn {
            font-size: 0.8125rem;
            color: #8a6d00;
            background: #fffbeb;
            border-radius: 10px;
            padding: 12px 14px;
            margin-bottom: 18px;
            line-height: 1.45;
        }

        .actions {
            display: flex;
            gap: 10px;
            margin-top: 8px;
        }

        .btn {
            flex: 1;
            padding: 14px 18px;
            border: none;
            border-radius: 12px;
            font: inherit;
            font-weight: 700;
            font-size: 0.9375rem;
            cursor: pointer;
            transition: transform 0.15s, opacity 0.15s;
        }

        .btn:active {
            transform: scale(0.98);
        }

        .btn:disabled {
            opacity: 0.45;
            cursor: not-allowed;
        }

        .btn-back {
            background: #fff;
            color: var(--muted);
            border: 1px solid var(--line);
        }

        .btn-next {
            background: var(--blue);
            color: #fff;
        }

        .btn-next:hover:not(:disabled) {
            background: var(--navy);
        }

        .btn-submit {
            background: var(--blue);
            color: #fff;
        }

        .btn-submit:hover:not(:disabled) {
            filter: brightness(0.96);
        }

        .err {
            background: #fdecea;
            color: var(--danger);
            padding: 12px 14px;
            border-radius: 10px;
            font-size: 0.875rem;
            margin-bottom: 16px;
        }

        .success-icon {
            width: 56px;
            height: 56px;
            margin: 0 auto 20px;
            border-radius: 50%;
            background: rgba(27, 128, 106, 0.12);
            color: var(--success);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
        }

        .success-panel {
            text-align: center;
        }

        .success-panel p {
            color: var(--muted);
            font-size: 0.9375rem;
            line-height: 1.55;
        }

        .hp {
            position: absolute;
            left: -9999px;
            opacity: 0;
            height: 0;
            overflow: hidden;
        }

        .foot {
            text-align: center;
            margin-top: 20px;
            font-size: 0.8125rem;
        }

        .foot a {
            color: var(--blue);
            font-weight: 600;
            text-decoration: none;
        }

        .foot a:hover {
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <div class="shell">
        <div class="logo">
            <span>Fortuderatelecom</span>
            <small>Account &amp; data deletion</small>
        </div>

        <div class="card">
            <?php if ($sent): ?>
                <div class="panel active success-panel">
                    <div class="success-icon" aria-hidden="true">✓</div>
                    <h1>Request sent</h1>
                    <p>
                        We emailed your deletion request to our team. You should hear back within
                        <strong>24 hours</strong> at the address you provided.
                    </p>
                    <p style="margin-top: 16px;">
                        <a href="?" class="btn btn-next" style="display:inline-block;text-decoration:none;max-width:200px;">Start over</a>
                    </p>
                </div>
            <?php else: ?>
                <?php if ($error !== ''): ?>
                    <div class="err" role="alert"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></div>
                <?php endif; ?>

                <div class="progress-wrap" id="progressWrap">
                    <div class="progress-meta">
                        <span class="step-label" id="stepLabel">Step 1 of 3</span>
                        <span id="stepPercent">33%</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" id="progressFill"></div>
                    </div>
                    <div class="steps-dots" aria-hidden="true">
                        <span class="dot active" data-dot="0"></span>
                        <span class="dot" data-dot="1"></span>
                        <span class="dot" data-dot="2"></span>
                    </div>
                </div>

                <form method="post" action="" id="wizardForm" novalidate>
                    <div class="hp" aria-hidden="true">
                        <label>Company<input type="text" name="company" tabindex="-1" autocomplete="off"></label>
                    </div>
                    <input type="hidden" name="request_type" id="requestType" value="">

                    <!-- Step 1 -->
                    <div class="panel active" data-step="0">
                        <h1>What do you need?</h1>
                        <p class="sub">Choose the type of request. You can change this on the next screen.</p>
                        <button type="button" class="choice" data-type="account">
                            <strong>Delete my account</strong>
                            <span>Permanently close your Fortuderatelecom account and remove access to the app and wallet.</span>
                        </button>
                        <button type="button" class="choice" data-type="data">
                            <strong>Delete my data only</strong>
                            <span>Remove personal data we store while keeping other records the law requires.</span>
                        </button>
                    </div>

                    <!-- Step 2 -->
                    <div class="panel" data-step="1">
                        <h1>Your details</h1>
                        <p class="sub">Use the same email registered on your Fortuderatelecom account.</p>
                        <label class="field">
                            <span>Username</span>
                            <input type="text" name="username" id="username" required autocomplete="username" maxlength="120"
                                   value="<?= htmlspecialchars($_POST['username'] ?? '', ENT_QUOTES, 'UTF-8') ?>">
                        </label>
                        <label class="field">
                            <span>Registered email</span>
                            <input type="email" name="email" id="email" required autocomplete="email" maxlength="180"
                                   value="<?= htmlspecialchars($_POST['email'] ?? '', ENT_QUOTES, 'UTF-8') ?>">
                        </label>
                        <label class="field">
                            <span>TransID</span>
                            <input type="text" name="transid" id="transid" required maxlength="64"
                                   value="<?= htmlspecialchars($_POST['transid'] ?? '', ENT_QUOTES, 'UTF-8') ?>">
                            <p class="hint">Found in your Fortuderatelecom profile or app settings.</p>
                        </label>
                        <label class="field">
                            <span>Reason (optional)</span>
                            <textarea name="reason" id="reason" maxlength="2000" placeholder="Tell us why you're leaving…"><?= htmlspecialchars($_POST['reason'] ?? '', ENT_QUOTES, 'UTF-8') ?></textarea>
                        </label>
                    </div>

                    <!-- Step 3 -->
                    <div class="panel" data-step="2">
                        <h1>Review &amp; send</h1>
                        <p class="sub">We will email your request to <strong><?= htmlspecialchars(DELETE_REQUEST_TO, ENT_QUOTES, 'UTF-8') ?></strong>.</p>
                        <div class="warn">
                            Account deletion is permanent. Wallet balance and referrals cannot be restored after approval.
                        </div>
                        <dl class="review-box" id="reviewBox"></dl>
                    </div>

                    <div class="actions" id="formActions">
                        <button type="button" class="btn btn-back" id="btnBack" style="display:none;">Back</button>
                        <button type="button" class="btn btn-next" id="btnNext" disabled>Continue</button>
                        <button type="submit" class="btn btn-submit" id="btnSubmit" style="display:none;">Send request</button>
                    </div>
                </form>
            <?php endif; ?>
        </div>

        <p class="foot">
            <a href="../index.php">Privacy policy</a>
            · <a href="mailto:support@Fortuderatelecom.com.ng">Support</a>
        </p>
    </div>

    <?php if (! $sent): ?>
    <script>
        (function () {
            const steps = document.querySelectorAll('.panel[data-step]');
            const total = steps.length;
            let current = 0;
            let selectedType = document.getElementById('requestType').value || '';

            const progressFill = document.getElementById('progressFill');
            const stepLabel = document.getElementById('stepLabel');
            const stepPercent = document.getElementById('stepPercent');
            const dots = document.querySelectorAll('.dot');
            const btnBack = document.getElementById('btnBack');
            const btnNext = document.getElementById('btnNext');
            const btnSubmit = document.getElementById('btnSubmit');
            const form = document.getElementById('wizardForm');
            const choices = document.querySelectorAll('.choice[data-type]');

            const typeLabels = {
                account: 'Delete my account',
                data: 'Delete my data only'
            };

            function updateProgress() {
                const pct = Math.round(((current + 1) / total) * 100);
                progressFill.style.width = pct + '%';
                stepLabel.textContent = 'Step ' + (current + 1) + ' of ' + total;
                stepPercent.textContent = pct + '%';
                dots.forEach(function (dot, i) {
                    dot.classList.remove('active', 'done');
                    if (i < current) dot.classList.add('done');
                    if (i === current) dot.classList.add('active');
                });
            }

            function showStep(index) {
                current = Math.max(0, Math.min(total - 1, index));
                steps.forEach(function (panel, i) {
                    panel.classList.toggle('active', i === current);
                });
                btnBack.style.display = current > 0 ? 'block' : 'none';
                btnNext.style.display = current < total - 1 ? 'block' : 'none';
                btnSubmit.style.display = current === total - 1 ? 'block' : 'none';

                if (current === 0) {
                    btnNext.disabled = !selectedType;
                } else if (current === 1) {
                    btnNext.disabled = !validateDetails(false);
                } else {
                    btnNext.disabled = false;
                }

                if (current === 2) {
                    fillReview('reviewBox');
                }

                updateProgress();
            }

            function validateDetails(showAlert) {
                const u = document.getElementById('username').value.trim();
                const e = document.getElementById('email').value.trim();
                const t = document.getElementById('transid').value.trim();
                if (!u || !e || !t) {
                    if (showAlert) alert('Please fill in username, email, and TransID.');
                    return false;
                }
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
                    if (showAlert) alert('Please enter a valid email address.');
                    return false;
                }
                return true;
            }

            function fillReview(id) {
                const box = document.getElementById(id);
                const reason = document.getElementById('reason').value.trim() || '—';
                box.innerHTML =
                    '<dt>Request</dt><dd>' + escapeHtml(typeLabels[selectedType] || selectedType) + '</dd>' +
                    '<dt>Username</dt><dd>' + escapeHtml(document.getElementById('username').value.trim()) + '</dd>' +
                    '<dt>Email</dt><dd>' + escapeHtml(document.getElementById('email').value.trim()) + '</dd>' +
                    '<dt>TransID</dt><dd>' + escapeHtml(document.getElementById('transid').value.trim()) + '</dd>' +
                    '<dt>Reason</dt><dd>' + escapeHtml(reason) + '</dd>';
            }

            function escapeHtml(s) {
                const d = document.createElement('div');
                d.textContent = s;
                return d.innerHTML;
            }

            choices.forEach(function (btn) {
                btn.addEventListener('click', function () {
                    selectedType = btn.getAttribute('data-type');
                    document.getElementById('requestType').value = selectedType;
                    choices.forEach(function (c) { c.classList.remove('selected'); });
                    btn.classList.add('selected');
                    btnNext.disabled = false;
                });
            });

            btnBack.addEventListener('click', function () {
                showStep(current - 1);
            });

            btnNext.addEventListener('click', function () {
                if (current === 1 && !validateDetails(true)) return;
                showStep(current + 1);
            });

            form.addEventListener('submit', function (e) {
                if (current !== total - 1) {
                    e.preventDefault();
                    return;
                }
                if (!selectedType || !validateDetails(true)) {
                    e.preventDefault();
                }
            });

            ['username', 'email', 'transid'].forEach(function (id) {
                document.getElementById(id).addEventListener('input', function () {
                    if (current === 1) btnNext.disabled = !validateDetails(false);
                });
            });

            <?php if ($error !== '' && ($_POST['request_type'] ?? '') !== ''): ?>
            selectedType = <?= json_encode($_POST['request_type'] ?? '', JSON_HEX_TAG | JSON_HEX_APOS) ?>;
            document.getElementById('requestType').value = selectedType;
            choices.forEach(function (c) {
                if (c.getAttribute('data-type') === selectedType) c.classList.add('selected');
            });
            showStep(2);
            <?php else: ?>
            showStep(0);
            <?php endif; ?>
        })();
    </script>
    <?php endif; ?>
</body>
</html>
