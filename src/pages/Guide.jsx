import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  BookOpen,
  UserCheck,
  Compass,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Target,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { getCategoryIcon } from "../utils/categoryIcons";

const ZHR_AREAS = [
  {
    name: "Bóg, wiara i duchowość",
    icon: "Church",
    badge: "bg-purple-200 text-purple-900 dark:bg-purple-800 dark:text-purple-200",
    desc: "Pogłębianie relacji z Bogiem, regularna modlitwa, sakramenty, rekolekcje, lektura Pisma Świętego.",
  },
  {
    name: "Siła charakteru",
    icon: "Shield",
    badge: "bg-amber-200 text-amber-700 dark:bg-amber-700 dark:text-amber-100",
    desc: "Praca nad słabościami, systematyczność, punktualność, panowanie nad emocjami i nawykami.",
  },
  {
    name: "Rozum i intelekt",
    icon: "GraduationCap",
    badge: "bg-blue-200 text-blue-900 dark:bg-blue-800 dark:text-blue-200",
    desc: "Nauka, czytelnictwo, języki obce, rozwijanie krytycznego myślenia i kompetencji zawodowych.",
  },
  {
    name: "Zdrowie i sprawność fizyczna",
    icon: "Dumbbell",
    badge: "bg-gray-700 text-gray-200 dark:bg-black dark:text-gray-200",
    desc: "Regularny sport, kondycja, zdrowy tryb życia, sen, odżywianie i dbałość o ciało.",
  },
  {
    name: "Małe ojczyzny, Polska i świat",
    icon: "Flag",
    badge: "bg-rose-300 text-rose-800 dark:bg-rose-700 dark:text-rose-200",
    desc: "Historia, patriotyzm, poznawanie regionu i świata, świadomość obywatelska i społeczna.",
  },
  {
    name: "Rodzina i wybór drogi życiowej",
    icon: "Users",
    badge: "bg-pink-200 text-pink-900 dark:bg-pink-800 dark:text-pink-200",
    desc: "Relacje z bliskimi, odpowiedzialność w domu, rozeznawanie powołania, studiów i pracy.",
  },
  {
    name: "Służba",
    icon: "HeartHandshake",
    badge: "bg-lime-200 text-lime-900 dark:bg-lime-800 dark:text-lime-200",
    desc: "Konkretna, bezinteresowna pomoc innym w drużynie, hufcu, parafii lub lokalnej społeczności.",
  },
  {
    name: "Pasje i umiejętności",
    icon: "Wrench",
    badge: "bg-cyan-200 text-cyan-700 dark:bg-cyan-600 dark:text-cyan-100",
    desc: "Praktyczne zdolności, rzemiosło, muzyka, programowanie, fotografia, kursy i własne projekty.",
  },
  {
    name: "Kultura i komunikacja",
    icon: "Drama",
    badge: "bg-yellow-200 text-yellow-700 dark:bg-yellow-600 dark:text-yellow-100",
    desc: "Sztuka, teatr, literatura, kultura słowa, wystąpienia publiczne, budowanie relacji.",
  },
  {
    name: "Przyroda i puszczaństwo",
    icon: "Trees",
    badge: "bg-green-200 text-green-900 dark:bg-green-800 dark:text-green-200",
    desc: "Wędrówki, biwaki, techniki puszczańskie, znajomość przyrody i troska o środowisko.",
  },
];

const EXAMPLES = [
  {
    area: "Siła charakteru / Zdrowie",
    bad: "Będę regularnie biegał i zdrowo się odżywiał.",
    good: "Przez 4 miesiące (III-VI) przebiegnę min. 3 razy w tygodniu po 5 km (z marginesem 15% na chorobę lub wyjazdy) i ukończę oficjalny bieg na 10 km poniżej 50 min. Dokumentacja: zapisy z aplikacji Strava i dyplom.",
  },
  {
    area: "Rozum i intelekt / Pasje",
    bad: "Nauczę się lepiej angielskiego i przeczytam kilka książek.",
    good: "Przerobię kurs B2 (min. 4 lekcje tygodniowo przez 5 miesięcy) i zdam próbny egzamin FCE na min. 75%. Dodatkowo przeczytam 3 książki o II WŚ i przygotuję 15-minutową gawędę dla zastępu na podstawie jednej z nich.",
  },
  {
    area: "Służba",
    bad: "Będę pomagał w drużynie i w domu.",
    good: "Przez cały semestr (5 miesięcy) będę prowadził cotygodniowe bezpłatne korepetycje z matematyki dla 2 uczniów ze świetlicy środowiskowej (min. 16 spotkań) oraz przygotuję i poprowadzę grę miejską dla gromady zuchowej.",
  },
  {
    area: "Wyczyn (obowiązkowy w HO)",
    bad: "Pojadę w góry na jakiś dłuższy wyjazd.",
    good: "Samodzielnie zaplanuję (trasa, budżet, bezpieczeństwo, zgoda hufcowego) i przejdę z kolegą 3-dniową wędrówkę zimową przez Beskid Niski (ok. 60 km, 2 noclegi w terenie). Efekt: dokumentacja trasy i fotorelacja dla drużyny.",
  },
];

const Guide = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") === "opiekun" ? "mentor" : "candidate";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showAreas, setShowAreas] = useState(false);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === "mentor" ? { tab: "opiekun" } : {});
  };

  return (
    <div className="space-y-6 mb-8">
      {/* Nagłówek + przełącznik zakładek */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <BookOpen className="text-blue-600 dark:text-blue-400" />
              <h2>Poradnik tworzenia prób</h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs">
              Krótka ściągawka oparta na Regulaminie stopni harcerzy ZHR. Pomoże
              ułożyć konkretną i realną próbę HO lub HR bez konieczności wielu
              poprawek przy otwarciu.
            </p>
          </div>

          <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-1 self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={() => switchTab("candidate")}
              className={`px-4 py-2 rounded-md sm:text-sm text-xs font-medium flex items-center space-x-1.5 transition-colors ${
                activeTab === "candidate"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              <Compass className="size-4!" />
              <span>Dla kandydata</span>
            </button>
            <button
              type="button"
              onClick={() => switchTab("mentor")}
              className={`px-4 py-2 rounded-md sm:text-sm text-xs font-medium flex items-center space-x-1.5 transition-colors ${
                activeTab === "mentor"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              <UserCheck className="size-4!" />
              <span>Dla opiekuna</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ramy regulaminowe HO vs HR */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-5 p-4 border-l-4 border-blue-600">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-base sm:text-lg">
              Harcerz Orli (HO)
            </h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200 font-medium">
              15-18 lat
            </span>
          </div>
          <ul className="space-y-1.5 sm:text-sm text-xs text-gray-700 dark:text-gray-300">
            <li>
              <strong>Czas trwania:</strong> do <strong>10 miesięcy</strong> (zazwyczaj 4-10 miesięcy)
            </li>
            <li>
              <strong>Liczba zadań:</strong> <strong>4-6 zadań</strong> indywidualnych
            </li>
            <li>
              <strong>Obowiązkowo w próbie:</strong> zadanie ze{" "}
              <strong>Służby</strong> oraz <strong>Wyczyn</strong>
            </li>
            <li>
              <strong>Wymagania jednolite:</strong> min. 2 z 3 grup (<em>Wędrowanie</em>,{" "}
              <em>Praca nad sobą</em>, <em>Miejsce w społeczeństwie</em>), można je łączyć z zadaniami
            </li>
            <li>
              <strong>Opiekun:</strong> musi posiadać min. stopień <strong>HO</strong>
            </li>
          </ul>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-5 p-4 border-l-4 border-amber-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-base sm:text-lg">
              Harcerz Rzeczypospolitej (HR)
            </h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200 font-medium">
              powyżej 17 lat
            </span>
          </div>
          <ul className="space-y-1.5 sm:text-sm text-xs text-gray-700 dark:text-gray-300">
            <li>
              <strong>Czas trwania:</strong> do <strong>12 miesięcy</strong> (zazwyczaj 6-12 miesięcy)
            </li>
            <li>
              <strong>Liczba zadań:</strong> <strong>5-8 zadań</strong> indywidualnych
            </li>
            <li>
              <strong>Charakter próby:</strong> w całości oparta o zadania indywidualne i sylwetkę HR (brak wymagań jednolitych)
            </li>
            <li>
              <strong>Opiekun:</strong> musi posiadać stopień <strong>HR</strong>
            </li>
          </ul>
        </div>
      </div>

      {activeTab === "candidate" ? (
        <>
          {/* 4 cechy dobrego zadania */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4">
            <h3 className="font-semibold text-base sm:text-lg mb-4">
              4 zasady dobrego zadania
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/70 flex items-start space-x-3">
                <Target className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold sm:text-sm text-xs mb-1">
                    1. Konkretne i mierzalne
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs">
                    Każdy po przeczytaniu treści zadania powinien wiedzieć,
                    kiedy można uznać je za zaliczone. Podaj konkretne liczby,
                    częstotliwość, czas trwania i ewentualny margines błędu (np. 85-90%).
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/70 flex items-start space-x-3">
                <Sparkles className="text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold sm:text-sm text-xs mb-1">
                    2. Namacalny efekt końcowy
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs">
                    Zadanie powinno kończyć się konkretnym wynikiem: wydarzeniem,
                    projektem, zdanym egzaminem, relacją albo udokumentowanym
                    nawykiem, a nie ogólną deklaracją.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/70 flex items-start space-x-3">
                <Clock className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold sm:text-sm text-xs mb-1">
                    3. Sprawdzone i rozłożone w czasie
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs">
                    Wykorzystaj ok. 3-tygodniowy <strong>okres przygotowawczy</strong>{" "}
                    przed otwarciem próby. Sprawdź koszty, terminy i upewnij
                    się, że zadania nie nakładają się w jednym miesiącu (np. przed maturą lub sesją).
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/70 flex items-start space-x-3">
                <ShieldCheck className="text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold sm:text-sm text-xs mb-1">
                    4. Dopasowane do Ciebie
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs">
                    Zacznij od szczerej rozmowy z opiekunem o swoich mocnych
                    stronach, pasjach i brakach. Zadania nie powinny być
                    przepisane z cudzej próby, tylko realnie odpowiadać na Twoje potrzeby.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Przykłady Źle vs Dobrze */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4">
            <h3 className="font-semibold text-base sm:text-lg mb-4">
              Przykłady: Zbyt ogólne vs. Konkretne i mierzalne
            </h3>
            <div className="space-y-4">
              {EXAMPLES.map((ex) => (
                <div
                  key={ex.area}
                  className="rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                  <div className="px-4 py-2 bg-gray-100 dark:bg-gray-800 font-medium sm:text-sm text-xs">
                    {ex.area}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200 dark:divide-gray-700">
                    <div className="p-3.5 bg-red-50/50 dark:bg-red-950/20 flex items-start space-x-2">
                      <XCircle className="text-red-500 shrink-0 mt-0.5 size-4!" />
                      <p className="sm:text-sm text-xs text-gray-700 dark:text-gray-300">
                        <span className="font-semibold text-red-700 dark:text-red-400">
                          Zbyt ogólne:{" "}
                        </span>
                        {ex.bad}
                      </p>
                    </div>
                    <div className="p-3.5 bg-green-50/50 dark:bg-green-950/20 flex items-start space-x-2">
                      <CheckCircle2 className="text-green-600 shrink-0 mt-0.5 size-4!" />
                      <p className="sm:text-sm text-xs text-gray-700 dark:text-gray-300">
                        <span className="font-semibold text-green-700 dark:text-green-400">
                          Konkretnie:{" "}
                        </span>
                        {ex.good}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Checklista kandydata */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4">
            <h3 className="font-semibold text-base sm:text-lg mb-3">
              Checklista kandydata przed wysłaniem próby
            </h3>
            <ul className="space-y-2 sm:text-sm text-xs text-gray-700 dark:text-gray-300">
              {[
                "Każde zadanie ma jasno określony efekt końcowy i sposób weryfikacji (wiem, co pokażę na zamknięciu).",
                "Terminy zadań są rozłożone sensownie i nie kumulują się w jednym miesiącu.",
                "Zadania wynikają z mojej własnej sytuacji, mocnych stron i braków (nie są przepisane od kolegów).",
                "W próbie HO mam ujęte zarówno Służbę, jak i bezpiecznie zaplanowany Wyczyn.",
                "W trakcie próby zadanie można zmienić (w porozumieniu z opiekunem i kapitułą), jeśli zmienią się okoliczności.",
              ].map((item) => (
                <li key={item} className="flex items-start space-x-2">
                  <CheckCircle2 className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5 size-4!" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <>
          {/* 3 role opiekuna */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4">
            <h3 className="font-semibold text-base sm:text-lg mb-4">
              3 główne zadania opiekuna próby (wg Vademecum ZHR)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/70">
                <h4 className="font-semibold sm:text-sm text-xs mb-1.5 text-blue-700 dark:text-blue-400">
                  1. Pomoc w autorefleksji
                </h4>
                <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs">
                  Na pierwszym spotkaniu pomóż kandydatowi szczerze nazwać jego
                  mocne strony, pasje i realne braki. Koryguj zarówno zbytnią
                  łagodność wobec siebie, jak i nierealistyczne wymagania.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/70">
                <h4 className="font-semibold sm:text-sm text-xs mb-1.5 text-blue-700 dark:text-blue-400">
                  2. Doradztwo przy układaniu zadań
                </h4>
                <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs">
                  Nie układaj zadań za kandydata, ale dopytuj: „Po czym poznamy,
                  że to zaliczyłeś?”, „Kiedy dokładnie to zrobisz?”. Dopilnuj
                  bezpieczeństwa Wyczynu i bądź obecny przy otwarciu próby.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/70">
                <h4 className="font-semibold sm:text-sm text-xs mb-1.5 text-blue-700 dark:text-blue-400">
                  3. Wsparcie w trakcie realizacji
                </h4>
                <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs">
                  Umawiaj regularne spotkania (np. raz w miesiącu). Jeśli
                  zadanie straciło sens lub zmieniły się realia, pomóż je
                  zmodyfikować w porozumieniu z kapitułą, zanim próba utknie.
                </p>
              </div>
            </div>
          </div>

          {/* Checklista opiekuna przed akceptacją */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4">
            <h3 className="font-semibold text-base sm:text-lg mb-3">
              6 pytań kontrolnych zanim klikniesz „Zaakceptuj próbę”
            </h3>
            <ul className="space-y-2 sm:text-sm text-xs text-gray-700 dark:text-gray-300">
              {[
                "Czy osoba z kapituły po samym przeczytaniu treści zadania będzie wiedziała, co dokładnie i w jakiej skali trzeba zrobić?",
                "Czy każde zadanie kończy się namacalnym efektem lub dowodem realizacji (nie jest ogólnym życzeniem)?",
                "Czy zadania są dopasowane do tego konkretnego harcerza, rozwijają jego pasje i celują w realne braki?",
                "Czy obciążenie w poszczególnych miesiącach jest realne (szkoła, egzaminy, służba w drużynie) i sprawdzone w okresie przygotowawczym?",
                "Dla HO: czy próba zawiera Służbę i bezpieczny, dobrowolny Wyczyn (z uwzględnieniem zgody hufcowego lub komendanta)?",
                "Czy kandydat wie, że na zamknięciu próby liczy się nie tylko wykonanie zadań, ale też własna refleksja, co mu ta próba dała?",
              ].map((item) => (
                <li key={item} className="flex items-start space-x-2">
                  <CheckCircle2 className="text-green-600 dark:text-green-400 shrink-0 mt-0.5 size-4!" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Najczęstsze powody poprawek na kapitule */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4">
            <div className="flex items-center space-x-2 mb-3">
              <AlertTriangle className="text-amber-500" />
              <h3 className="font-semibold text-base sm:text-lg">
                Najczęstsze powody odsyłania prób do poprawy
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:text-sm text-xs">
              {[
                {
                  title: "Brak mierzalności",
                  text: "Sformułowania typu „będę regularnie…”, „poprawię…”, „poczytam…” bez konkretnej liczby, terminu ani efektu.",
                },
                {
                  title: "Zadania nieadekwatne do kandydata",
                  text: "Zbyt łatwe (coś, co harcerz i tak już robi na co dzień) albo nierealistyczne (wiele trudnych nawyków naraz).",
                },
                {
                  title: "Brak różnorodności obszarów",
                  text: "Np. cała próba sprowadzona tylko do sportu albo wyłącznie do zadań w drużynie bez rozwoju osobistego.",
                },
                {
                  title: "Zbyt długi czas trwania",
                  text: "Sztucznie rozciągnięta próba osłabia motywację. Lepiej zaplanować konkretną próbę na 6-10 miesięcy (HO) lub 8-12 miesięcy (HR).",
                },
              ].map((w) => (
                <div
                  key={w.title}
                  className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60"
                >
                  <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">
                    {w.title}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">{w.text}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 10 Obszarów życia wg Regulaminu ZHR */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4">
        <button
          type="button"
          onClick={() => setShowAreas(!showAreas)}
          className="w-full flex items-center justify-between text-left"
        >
          <div>
            <h3 className="font-semibold text-base sm:text-lg">
              10 Obszarów życia wg Regulaminu ZHR
            </h3>
            <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs mt-0.5">
              Jedno zadanie może łączyć kilka obszarów. Nie musisz pokrywać
              wszystkich 10 w jednej próbie.
            </p>
          </div>
          <span className="text-gray-500 dark:text-gray-400 ml-3 shrink-0">
            {showAreas ? <ChevronUp /> : <ChevronDown />}
          </span>
        </button>

        {showAreas && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            {ZHR_AREAS.map((area) => {
              const IconComp = getCategoryIcon(area.icon);
              return (
                <div
                  key={area.name}
                  className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/60 space-y-1.5"
                >
                  <span
                    className={`${area.badge} px-3 py-1 rounded-full sm:text-sm text-xs w-fit inline-flex items-center space-x-1.5 font-medium`}
                  >
                    <IconComp className="size-4!" />
                    <span>{area.name}</span>
                  </span>
                  <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs">
                    {area.desc}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Oficjalne dokumenty ZHR */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-5 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="sm:text-sm text-xs text-gray-600 dark:text-gray-400">
          Chcesz doczytać szczegóły? Zajrzyj do oficjalnych dokumentów ZHR:
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="https://harcerze.zhr.pl/wp-content/uploads/Regulamin-stopni-harcerzy.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="button-blue sm:text-sm text-xs space-x-1.5"
          >
            <span>Regulamin stopni (PDF)</span>
            <ExternalLink className="size-4!" />
          </a>
          <a
            href="https://harcerze.zhr.pl/wp-content/uploads/Wymagania-na-stopnie.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="button-orange sm:text-sm text-xs space-x-1.5"
          >
            <span>Wymagania na stopnie (PDF)</span>
            <ExternalLink className="size-4!" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default Guide;
