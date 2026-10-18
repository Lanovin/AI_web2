<?php
declare(strict_types=1);

/**
 * Definice všech upravitelných textů webu.
 * Klíč => [skupina, popisek, výchozí hodnota, typ (text|textarea)]
 * Hodnoty přepsané v administraci jsou v data/texts.json.
 */
function text_definitions(): array
{
    return [
        // Úvodní stránka
        'home.hero.kicker'     => ['Úvodní stránka', 'Malý nadpis nad hlavním titulkem', 'Rodinné vinařství · jižní Morava', 'text'],
        'home.hero.title'      => ['Úvodní stránka', 'Hlavní titulek', 'Vinařství Lanovín', 'text'],
        'home.hero.hint'       => ['Úvodní stránka', 'Nápověda ke scrollování', 'Posuňte dolů a nahlédněte do sklepa', 'text'],
        'home.hero.button'     => ['Úvodní stránka', 'Tlačítko pod fotkou', 'Přejít do e-shopu', 'text'],
        'home.featured.title'  => ['Úvodní stránka', 'Titulek nad výběrem vín', 'Právě teď nejvíc v kurzu', 'text'],
        'home.cellar.kicker'   => ['Úvodní stránka', 'Sekce sklep – malý nadpis', 'Náš sklep', 'text'],
        'home.cellar.title'    => ['Úvodní stránka', 'Sekce sklep – titulek', 'Sklep založen v roce 1926', 'text'],
        'home.cellar.text'     => ['Úvodní stránka', 'Sekce sklep – text', "Ve sklepě z pálených cihel zrají naše vína tak, jak zrála za našich prapradědů. Nikam nespěcháme – víno má čas a my taky.\n\nObhospodařujeme necelé dva hektary vinic, všechno sbíráme ručně a do sklepa nosíme jen to, co by nám chutnalo na vlastním stole.", 'textarea'],
        'home.cellar.link1'    => ['Úvodní stránka', 'Sekce sklep – odkaz 1', 'Podívejte se na naše vína', 'text'],
        'home.cellar.link2'    => ['Úvodní stránka', 'Sekce sklep – odkaz 2', 'Fotky z vinařství', 'text'],
        'home.stay.kicker'     => ['Úvodní stránka', 'Ubytování – malý nadpis', 'Ubytování nad sklepem', 'text'],
        'home.stay.title'      => ['Úvodní stránka', 'Ubytování – titulek', 'Zažijte víno přímo na místě', 'text'],
        'home.stay.text'       => ['Úvodní stránka', 'Ubytování – text', 'Nad sklepem jsme zrekonstruovali útulné ubytování pro čtyři hosty. Ráno káva na dvoře, odpoledne procházka vinicí a večer degustace u nás ve sklepě.', 'textarea'],
        'home.stay.button'     => ['Úvodní stránka', 'Ubytování – tlačítko', 'Zarezervujte si ubytování', 'text'],

        // Vína / obchod
        'shop.title'           => ['Vína a e-shop', 'Titulek stránky Vína', 'Naše vína', 'text'],
        'shop.intro'           => ['Vína a e-shop', 'Úvodní text stránky Vína', 'Sedm odrůd z jedné vesnice. Vybírejte podle chuti, my se postaráme o zbytek.', 'textarea'],
        'shop.dispatch_note'   => ['Vína a e-shop', 'Vysvětlení expedice (zobrazuje se u vín, v košíku i v pokladně)', 'Jsme malé vinařství, a tak objednávky balíme a posíláme jednou za dva týdny. Díky tomu máme čas na vinici i na každou láhev.', 'textarea'],
        'shop.age_note'        => ['Vína a e-shop', 'Poznámka k věku', 'Víno prodáváme pouze osobám starším 18 let.', 'text'],

        // O nás
        'about.title'          => ['O nás', 'Titulek', 'O nás', 'text'],
        'about.lead'           => ['O nás', 'Úvodní odstavec', 'Jsme rodina, která dělá víno tak, jak ho dělali naši rodiče a prarodiče – rukama, ve vlastní vinici a ve vlastním sklepě.', 'textarea'],
        'about.text'           => ['O nás', 'Hlavní text', "Vinařství vzniklo na malém kousku vinice za domem. Postupně jsme přidali další řádky, opravili starý sklep a začali naše víno nabízet i lidem mimo rodinu a sousedy.\n\nDnes obhospodařujeme necelé dva hektary vinic v okolí obce. Sázíme na tradiční moravské odrůdy – Ryzlink vlašský, Veltlínské zelené, Rulandské šedé, Frankovku, Zweigeltrebe a André.\n\nVšechno sbíráme ručně, hrozny zpracováváme šetrně a víno necháváme zrát pomalu. Neděláme velké objemy – děláme víno, které nám chutná a které s radostí podáváme přátelům.", 'textarea'],
        'about.stat1_value'    => ['O nás', 'Číslo 1', '1926', 'text'],
        'about.stat1_label'    => ['O nás', 'Popisek k číslu 1', 'založení sklepa', 'text'],
        'about.stat2_value'    => ['O nás', 'Číslo 2', '1,8 ha', 'text'],
        'about.stat2_label'    => ['O nás', 'Popisek k číslu 2', 'vlastních vinic', 'text'],
        'about.stat3_value'    => ['O nás', 'Číslo 3', '7', 'text'],
        'about.stat3_label'    => ['O nás', 'Popisek k číslu 3', 'odrůd', 'text'],

        // Galerie
        'gallery.title'        => ['Galerie', 'Titulek', 'Fotky z vinařství', 'text'],
        'gallery.intro'        => ['Galerie', 'Úvodní text', 'Rok ve vinici – od zimního řezu přes první listy až po vinobraní.', 'textarea'],

        // Ubytování
        'stay.title'           => ['Ubytování', 'Titulek', 'Ubytování nad sklepem', 'text'],
        'stay.lead'            => ['Ubytování', 'Úvodní odstavec', 'Nad naším sklepem jsme zrekonstruovali ubytování pro čtyři hosty. Klid, vinice za oknem a víno pod podlahou.', 'textarea'],
        'stay.text'            => ['Ubytování', 'Popis', "Apartmán má ložnici s manželskou postelí, obývací pokoj s rozkládací pohovkou, plně vybavenou kuchyňku a koupelnu. K dispozici je posezení na dvoře a na přání i degustace přímo ve sklepě.\n\nRezervace řešíme osobně – napište nám nebo zavolejte a domluvíme termín.", 'textarea'],
        'stay.features'        => ['Ubytování', 'Vybavení (každý řádek jedna položka)', "Až 4 hosté\nVlastní kuchyňka a koupelna\nPosezení na dvoře\nDegustace ve sklepě na přání\nParkování u domu\nWi-Fi", 'textarea'],

        // Kontakt
        'contact.title'        => ['Kontakt', 'Titulek', 'Ozvěte se nám', 'text'],
        'contact.intro'        => ['Kontakt', 'Úvodní text', 'Chcete si víno vyzvednout osobně, domluvit degustaci nebo se jen zeptat? Napište nám.', 'textarea'],
        'contact.hours'        => ['Kontakt', 'Kdy nás zastihnete', "Sklep otevíráme po domluvě.\nTelefon zvedáme každý den 9–19 h.", 'textarea'],

        // Patička
        'footer.claim'         => ['Patička', 'Krátký slogan v patičce', 'Rodinné vinařství z jižní Moravy. Ručně sbíráme, pomalu zrajeme, posíláme jednou za dva týdny.', 'textarea'],
    ];
}

/** Text podle klíče (přepsaná hodnota z administrace, jinak výchozí) */
function t(string $key): string
{
    $overrides = Store::read('texts', []);
    if (isset($overrides[$key]) && $overrides[$key] !== '') return (string) $overrides[$key];
    return text_definitions()[$key][2] ?? $key;
}
