<?php /** @var string $title @var string $body */ $s = settings(); ?>
<!DOCTYPE html>
<html lang="cs">
<head><meta charset="utf-8"><title><?= e($title) ?></title></head>
<body style="margin:0;padding:0;background:#EDE9E1;font-family:Georgia,'Times New Roman',serif;color:#1A1815;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#EDE9E1;padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:16px;overflow:hidden;">
    <tr><td style="padding:28px 36px 12px;font-size:28px;font-style:italic;letter-spacing:.5px;"><?= e(mb_strtolower($s['site_name'])) ?></td></tr>
    <tr><td style="padding:0 36px 8px;font-size:22px;font-weight:600;"><?= e($title) ?></td></tr>
    <tr><td style="padding:8px 36px 32px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;"><?= $body ?></td></tr>
    <tr><td style="padding:18px 36px;background:#E9B98F;font-family:Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;">
        <strong><?= e($s['site_name']) ?></strong> · <?= e($s['address']) ?><br>
        <?= e($s['email']) ?> · <?= e($s['phone']) ?>
    </td></tr>
</table>
</td></tr>
</table>
</body>
</html>
