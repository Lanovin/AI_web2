# Lanovín – web rodinného vinařství

Web + e-shop + administrace v čistém PHP (8.1+), bez databáze a bez závislostí.
Data se ukládají do JSON souborů ve složce `data/`, fotky do `uploads/`.

## Spuštění na počítači

1. Poklepejte na `dev/start.bat` (používá PHP nainstalované přes winget).
2. Otevřete <http://localhost:8000>.
3. Administrace: <http://localhost:8000/admin> – jméno `admin`, heslo `admin`.
   **Heslo hned změňte** (Administrace → Změna hesla).

Bez nastavených klíčů se e-maily neposílají, ale zapisují se do `data/mail.log`,
takže si můžete celý proces objednávky vyzkoušet nanečisto (platba převodem).

## Nasazení na hosting

1. Nahrajte celý obsah složky na hosting (Apache s `mod_rewrite`, PHP 8.1+).
   Složka `_originaly/` (velké původní fotky) na server nepatří.
2. Zajistěte, aby PHP mohlo zapisovat do `data/` a `uploads/` (práva 775 nebo 777 podle hostingu).
3. Do `config.php` doplňte klíče – buď přímo do souboru, nebo jako proměnné prostředí:
   - `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY` – z <https://dashboard.stripe.com/apikeys>
   - `STRIPE_WEBHOOK_SECRET` – ve Stripe vytvořte webhook na adresu
     `https://vasedomena.cz/stripe/webhook` s událostí `checkout.session.completed`
   - `RESEND_API_KEY` – z <https://resend.com/api-keys>, ověřte si u Resend doménu
   - `LANOVIN_MAIL_FROM` – např. `Lanovín <objednavky@lanovin.cz>` (musí být na ověřené doméně)
   - `LANOVIN_BASE_URL` – např. `https://lanovin.cz`
4. V administraci (`/admin`) vyplňte kontakty, účet pro převod a termín expedice.

Web funguje i bez Stripe (nabídne jen platbu převodem) a bez Resend (e-maily se logují).

## Jak funguje expedice „jednou za 14 dní“

V Administrace → Nastavení → Expedice zadáte **datum jedné expedice** (kotva) a **interval**
(výchozí 14 dní). Z toho web dopočítá všechny další termíny. Zákazník vidí na stránce vína,
v košíku, v pokladně, na poděkování i v e-mailu:

- do kdy má objednat (uzávěrka = X dní před expedicí),
- kdy zásilku odešlete,
- kdy mu dorazí (expedice + nastavený počet dní).

Termín se do objednávky uloží, takže pozdější změna nastavení staré objednávky neovlivní.
Na přehledu administrace vidíte, kolik objednávek čeká na nejbližší expedici.

## Struktura

```
index.php            vstupní bod (router)
config.php           tajné klíče a cesty
src/                 logika (úložiště, košík, expedice, Stripe, e-maily, administrace)
templates/           šablony webu, administrace a e-mailů
assets/              CSS, JS, ikony
uploads/             fotky (photos, thumbs, products, site)
data/                JSON data + objednávky (zálohujte!)
dev/                 lokální vývojový server
```

## Administrace umí

- **Vína** – přidat, upravit, smazat, fotka láhve, sklad, štítek, pořadí, zobrazení na úvodu
- **Texty** – přepsat každý text na webu
- **Objednávky** – přehled, stavy (čeká na platbu / zaplaceno / expedováno / vyřízeno / zrušeno),
  sledovací číslo, interní poznámka. Přepnutí převodu na „Zaplaceno“ pošle zákazníkovi potvrzení.
- **Galerie** – nahrávání fotek (automatické zmenšení), popisky, pořadí
- **Nastavení** – kontakty, expedice, doprava, platby, ubytování, obrázky (logo, hlavní fotka…)

## Záloha

Stačí zkopírovat složky `data/` a `uploads/`.
