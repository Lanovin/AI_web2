<?php
declare(strict_types=1);

/**
 * Nahrání obrázku z formuláře. Zmenší (pokud je dostupné GD) a uloží do uploads/$folder.
 * Vrací relativní cestu (uploads/...), nebo null.
 */
function upload_image(string $field, string $folder, int $max_side = 2000, ?string &$error = null): ?string
{
    if (empty($_FILES[$field]['tmp_name']) || ($_FILES[$field]['error'] ?? 1) !== UPLOAD_ERR_OK) return null;
    $tmp = $_FILES[$field]['tmp_name'];
    $info = @getimagesize($tmp);
    if (!$info) { $error = 'Soubor není obrázek.'; return null; }
    $mime = $info['mime'];
    $ext = match ($mime) {
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
        default      => null,
    };
    if (!$ext) { $error = 'Podporujeme JPG, PNG a WEBP.'; return null; }

    $dir = rtrim((string) config('uploads_dir'), '/\\') . '/' . $folder;
    if (!is_dir($dir)) mkdir($dir, 0775, true);
    $base = slugify(pathinfo((string) $_FILES[$field]['name'], PATHINFO_FILENAME));
    $name = $base . '-' . substr(bin2hex(random_bytes(3)), 0, 6) . '.' . $ext;
    $dest = $dir . '/' . $name;

    $resized = false;
    if (function_exists('imagecreatefromstring')) {
        $src = @imagecreatefromstring((string) file_get_contents($tmp));
        if ($src) {
            if ($mime === 'image/jpeg' && function_exists('exif_read_data')) {
                $exif = @exif_read_data($tmp);
                $o = (int) ($exif['Orientation'] ?? 1);
                if ($o === 3) $src = imagerotate($src, 180, 0);
                elseif ($o === 6) $src = imagerotate($src, -90, 0);
                elseif ($o === 8) $src = imagerotate($src, 90, 0);
            }
            $w = imagesx($src); $h = imagesy($src);
            $scale = min(1, $max_side / max($w, $h));
            $nw = (int) round($w * $scale); $nh = (int) round($h * $scale);
            $dst = imagecreatetruecolor($nw, $nh);
            if ($mime !== 'image/jpeg') {
                imagealphablending($dst, false);
                imagesavealpha($dst, true);
                imagefill($dst, 0, 0, imagecolorallocatealpha($dst, 0, 0, 0, 127));
            }
            imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);
            $resized = match ($ext) {
                'jpg'  => imagejpeg($dst, $dest, 84),
                'png'  => imagepng($dst, $dest, 6),
                'webp' => imagewebp($dst, $dest, 84),
            };
        }
    }
    if (!$resized) move_uploaded_file($tmp, $dest);

    return 'uploads/' . $folder . '/' . $name;
}

/** Vytvoří náhled (thumbnail) k obrázku; vrací cestu, nebo původní obrázek */
function make_thumb(string $relative, int $max_side = 800): string
{
    $root = dirname((string) config('uploads_dir'));
    $src_path = $root . '/' . $relative;
    if (!function_exists('imagecreatefromstring') || !is_file($src_path)) return $relative;
    $src = @imagecreatefromstring((string) file_get_contents($src_path));
    if (!$src) return $relative;
    $w = imagesx($src); $h = imagesy($src);
    $scale = min(1, $max_side / max($w, $h));
    $nw = (int) round($w * $scale); $nh = (int) round($h * $scale);
    $dst = imagecreatetruecolor($nw, $nh);
    imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);
    $dir = rtrim((string) config('uploads_dir'), '/\\') . '/thumbs';
    if (!is_dir($dir)) mkdir($dir, 0775, true);
    $name = pathinfo($relative, PATHINFO_FILENAME) . '.jpg';
    imagejpeg($dst, $dir . '/' . $name, 80);
    return 'uploads/thumbs/' . $name;
}
