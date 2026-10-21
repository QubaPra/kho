# eKapituła HKK

## Opis projektu

eKapituła HKK to strona internetowa służąca do przechowywania i zarządzania próbami na stopnie harcerskie. Umożliwia użytkownikom tworzenie, edytowanie oraz zarządzanie próbami, a także komunikację z opiekunami i kapitułą.

## Funkcjonalności

- **Rejestracja i logowanie**: Użytkownicy mogą się zarejestrować i zalogować, aby uzyskać dostęp do systemu.
- **Tworzenie nowej próby**: Użytkownicy, którzy nie mają jeszcze próby, mogą stworzyć nową, podając swoje dane osobowe oraz dane opiekuna.
- **Zarządzanie zadaniami**: Użytkownicy mogą dodawać zadania do swojej próby, edytować je oraz przesyłać do akceptacji przez opiekuna.
- **Komentarze i akceptacja**: Opiekunowie mogą przeglądać próby, dodawać komentarze oraz akceptować lub odrzucać zadania.
- **Proces zatwierdzania**: Po akceptacji przez opiekuna, kandydat może poprosić o spotkanie z kapitułą. Proces obejmuje zatwierdzenie próby przez kapitułę, otwarcie jej, zamknięcie oraz przyznanie stopnia.
- **Różne poziomy dostępu**: System obsługuje różne poziomy dostępu, w tym administratora, członków kapituły oraz kandydatów.

## Technologie

Projekt wykorzystuje następujące technologie:

### Frontend

- **React**: Biblioteka do budowy interfejsu użytkownika.
- **Tailwind CSS**: Narzędzie do stylizacji komponentów.
- **Vite**: Narzędzie do budowania aplikacji frontendowych.
- **React Router**: Biblioteka do zarządzania routingiem w aplikacji.

### Backend

- **Django**: Framework do budowy aplikacji webowych w Pythonie.
- **Django REST Framework**: Narzędzie do budowy API.
- **SQLite**: Lekka baza danych do przechowywania danych aplikacji.

## Uruchomienie projektu

### Frontend

1. Zainstaluj zależności:
   ```sh
   npm install
3. Uruchom aplikację:
   ```sh
   npm run dev
## Build do motywu WordPress

Aplikacja jest przygotowana pod adres `https://krowodrza.zhr.pl/kapitula/`.
`npm run build` wczytuje `.env.production` z publicznym adresem backendu:
`https://ekapitula.pythonanywhere.com/api/`. Plik ten można commitować — nie zawiera
sekretów. Lokalne `npm run dev` zachowuje zapasowy adres `http://localhost:8000/api/`.
Istniejące zmienne środowiska oraz `.env.production.local` mogą nadpisać ustawienia produkcyjne.

```powershell
cd E:\Documents\GitHub\KHO\frontend
npm run build
```

Wynikiem jest `dist/index.html` z wbudowanym JavaScriptem, CSS i zasobami aplikacji.
Podmień nim HTML zwracany przez dotychczasowy motyw WordPress. Nie trzeba kopiować
plików `.env`, katalogu `src` ani `node_modules` na WordPress. Font Rubik jest
pobierany z Google Fonts, a dane aplikacji z backendu PythonAnywhere.

Motyw musi zwracać ten sam HTML dla `/kapitula/` oraz wszystkich ścieżek poniżej,
np. `/kapitula/profil` i `/kapitula/logowanie`, także przy bezpośrednim wejściu
lub odświeżeniu. To wymaganie istniejącego `BrowserRouter`; sam build nie dodaje
reguł routingu do WordPressa. Motyw powinien zwracać surową zawartość HTML bez
otaczających nagłówków, skryptów i stopki WordPressa. Po podmianie wyczyść cache
strony/CDN, jeśli jest używany.

Backend ma już dozwolony origin CORS `https://krowodrza.zhr.pl`. Jeśli domena strony
jest inna (również z prefiksem `www`), trzeba dopuścić jej dokładny origin w Django.
Adres callbacku OAuth pozostaje adresem backendu PythonAnywhere opisanym w instrukcji
`backend/ADMIN_INTEGRATIONS.md` w repozytorium backendu.

## Autorzy
Projekt został stworzony przez zespół z HKKrowodrza dla ZHR.
