# Lanovín – web rodinného vinařství

Web + e-shop + administrace v **Next.js 16** (App Router, TypeScript), bez databáze.
Data se ukládají do JSON souborů ve složce `data/`, fotky do `uploads/`.
Vzhled i chování jsou totožné s původní PHP verzí (stejné CSS, stejné adresy, stejné formuláře).

## Spuštění na počítači

```bash
npm install
npm run dev          # vývoj na http://localhost:3000
# nebo produkčně:
npm run build && npm start
```

Administrace: <http://localhost:3000/admin> – jméno `admin`, heslo `admin`.
**Heslo hned změňte** (Administrace → Změna hesla).

Bez nastavených klíčů se e-maily neposílají, ale zapisují se do `data/mail.log`,
takže si můžete celý proces objednávky vyzkoušet nanečisto (platba převodem).

> Build je nastavený šetrně k paměti (`--max-old-space-size=2048`, 1 worker) – projde i na stroji se 4 GB RAM.

## Nasazení

1. Server s Node.js 20+ (VPS, Docker, …). Aplikace potřebuje zapisovat do `data/` a `uploads/`
   (případně jiné cesty přes `LANOVIN_DATA_DIR` / `LANOVIN_UPLOADS_DIR`).
   Serverless hosting (Vercel apod.) **není vhodný** – nemá trvalý disk.
2. Zkopírujte `.env.example` do `.env.local` a doplňte klíče:
   - `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY` – z <https://dashboard.stripe.com/apikeys>
   - `STRIPE_WEBHOOK_SECRET` – ve Stripe vytvořte webhook na adresu
     `https://vasedomena.cz/stripe/webhook` s událostí `checkout.session.completed`
   - `RESEND_API_KEY` – z <https://resend.com/api-keys>, ověřte si u Resend doménu
   - `LANOVIN_MAIL_FROM` – např. `Lanovín <objednavky@lanovin.cz>` (musí být na ověřené doméně)
   - `LANOVIN_BASE_URL` – např. `https://lanovin.cz`
3. `npm ci && npm run build && npm start` (port změníte `-p`, např. `npm start -- -p 8080`).
   Složka `_originaly/` (velké původní fotky) na server nepatří.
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
app/                 stránky webu a administrace (App Router)
app/form-post/       obsluha všech POST formulářů (proxy.ts sem přesměruje POST na původní adresy)
app/uploads/         servírování nahraných fotek
app/stripe/webhook/  Stripe webhook
components/          layout webu a administrace, klientské skripty (menu, hero, lightbox…)
lib/                 logika (úložiště, session, košík, expedice, Stripe, e-maily, obrázky)
proxy.ts             session cookie + směrování formulářů
public/assets/       CSS, ikony
uploads/             fotky (photos, thumbs, products, site)
data/                JSON data + objednávky + session (zálohujte!)
```

## Administrace umí

- **Vína** – přidat, upravit, smazat, fotka láhve, sklad, štítek, pořadí, zobrazení na úvodu
- **Texty** – přepsat každý text na webu
- **Objednávky** – přehled, stavy (čeká na platbu / zaplaceno / expedováno / vyřízeno / zrušeno),
  sledovací číslo, interní poznámka. Přepnutí převodu na „Zaplaceno“ pošle zákazníkovi potvrzení.
- **Galerie** – nahrávání fotek (automatické zmenšení přes sharp), popisky, pořadí
- **Nastavení** – kontakty, expedice, doprava, platby, ubytování, obrázky (logo, hlavní fotka…)

## Záloha

Stačí zkopírovat složky `data/` a `uploads/`.
Hesla z původní PHP verze (`data/users.json`) fungují i tady.
