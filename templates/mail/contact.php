<?php /** @var string $name @var string $email @var string $message */ ?>
<p><strong>Od:</strong> <?= e($name) ?> (<a href="mailto:<?= e($email) ?>"><?= e($email) ?></a>)</p>
<p style="background:#FBF1E7;padding:14px 16px;border-radius:10px;white-space:pre-wrap;"><?= e($message) ?></p>
<p>Odpovězte přímo na tento e-mail – odpověď půjde zákazníkovi.</p>
