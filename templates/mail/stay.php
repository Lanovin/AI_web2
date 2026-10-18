<?php /** @var string $name @var string $email @var string $phone @var string $from @var string $to @var int $guests @var string $note */ ?>
<p><strong>Poptávka ubytování</strong></p>
<p>
    Jméno: <?= e($name) ?><br>
    E-mail: <a href="mailto:<?= e($email) ?>"><?= e($email) ?></a><br>
    Telefon: <?= e($phone ?: '–') ?><br>
    Termín: <strong><?= e($from) ?></strong><?= $to ? ' – <strong>' . e($to) . '</strong>' : '' ?><br>
    Počet hostů: <?= (int) $guests ?>
</p>
<?php if ($note !== ''): ?><p style="background:#FBF1E7;padding:14px 16px;border-radius:10px;white-space:pre-wrap;"><?= e($note) ?></p><?php endif; ?>
<p>Odpovězte přímo na tento e-mail.</p>
