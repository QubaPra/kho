import { useCallback, useEffect, useRef, useState } from "react";
import { Cloud, Mail, RefreshCw, ExternalLink, ShieldCheck } from "lucide-react";
import axios from "../api/axios";

const ROOT = "/admin/integrations";
const requestOptions = { skipLoader: true, timeout: 65000 };

function formatDate(value) {
  if (!value) return "Brak danych";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Brak danych" : date.toLocaleString("pl-PL");
}

function withCheckTime(data) {
  return { ...data, checked_at: data.checked_at || new Date().toISOString() };
}

export default function AdminIntegrations() {
  const [drive, setDrive] = useState(null);
  const [gmail, setGmail] = useState(null);
  const [busy, setBusy] = useState("checking");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const active = useRef(true);
  const oauth = useRef(null);

  const checkConnections = useCallback(async (signal) => {
    setBusy("checking");
    setError("");
    setNotice("");
    try {
      const { data } = await axios.get(`${ROOT}/status/`, { ...requestOptions, signal });
      if (!active.current || signal?.aborted) return;
      setDrive(withCheckTime({ ...data.drive, checked_at: data.checked_at }));
      setGmail(withCheckTime({ ...data.gmail, checked_at: data.checked_at }));
    } catch (err) {
      if (!active.current || signal?.aborted) return;
      setDrive(null);
      setGmail(null);
      setError(err.response?.data?.detail || "Nie udało się sprawdzić połączeń. Spróbuj ponownie.");
    } finally {
      if (active.current && !signal?.aborted) setBusy("");
    }
  }, []);

  useEffect(() => {
    active.current = true;
    const controller = new AbortController();
    checkConnections(controller.signal);
    return () => {
      active.current = false;
      controller.abort();
      if (oauth.current) {
        clearTimeout(oauth.current.timer);
        oauth.current.controller.abort();
        oauth.current.popup.close();
        oauth.current = null;
      }
    };
  }, [checkConnections]);

  const refreshToken = async () => {
    setBusy("refreshing");
    setError("");
    setNotice("");
    try {
      const { data } = await axios.post(`${ROOT}/drive/refresh/`, {}, requestOptions);
      if (active.current) setDrive(withCheckTime({ ...data.drive, checked_at: data.checked_at }));
    } catch (err) {
      if (!active.current) return;
      if (err.response?.data?.drive) {
        setDrive(withCheckTime(err.response.data.drive));
      } else {
        setDrive(null);
        setError(err.response?.data?.detail || "Nie udało się odświeżyć tokena.");
      }
    } finally {
      if (active.current) setBusy("");
    }
  };

  const stopAuthorization = () => {
    const current = oauth.current;
    oauth.current = null;
    if (current) {
      clearTimeout(current.timer);
      current.controller.abort();
      current.popup.close();
    }
    setBusy("");
    setNotice("Przerwano oczekiwanie na autoryzację. Możesz rozpocząć ponownie.");
  };

  const authorize = async () => {
    // Open synchronously from the click so browsers do not block the popup.
    const popup = window.open("about:blank", "_blank", "popup,width=600,height=760");
    if (!popup) {
      setError("Przeglądarka zablokowała okno. Zezwól na wyskakujące okna dla tej strony i spróbuj ponownie.");
      return;
    }
    popup.opener = null;
    popup.document.title = "Łączenie z Google Drive…";
    popup.document.body.textContent = "Przygotowywanie autoryzacji Google…";
    const current = { popup, controller: new AbortController(), timer: null };
    oauth.current = current;
    setBusy("authorizing");
    setError("");
    setNotice("");
    const options = { ...requestOptions, signal: current.controller.signal };
    const isCurrent = () => active.current && oauth.current === current;
    const fail = (err) => {
      if (!isCurrent()) return;
      popup.close();
      oauth.current = null;
      setBusy("");
      setError(err.response?.data?.detail || err.message || "Nie udało się zakończyć autoryzacji Google.");
    };
    try {
      const { data } = await axios.post(`${ROOT}/drive/oauth/start/`, {}, options);
      if (!isCurrent()) return;
      const url = new URL(data.authorization_url);
      if (url.origin !== "https://accounts.google.com") throw new Error("Nieprawidłowy adres autoryzacji Google.");
      popup.location.replace(url.href);
      const deadline = new Date(data.expires_at).getTime();
      const poll = async () => {
        if (!isCurrent()) return;
        if (Date.now() >= deadline) {
          fail(new Error("Czas autoryzacji minął. Rozpocznij ponownie."));
          return;
        }
        try {
          const response = await axios.post(`${ROOT}/drive/oauth/${data.attempt_id}/complete/`, {}, options);
          if (!isCurrent()) return;
          if (response.status === 202) {
            current.timer = setTimeout(poll, 2000);
            return;
          }
          setDrive(withCheckTime({ ...response.data.drive, checked_at: response.data.checked_at }));
          setNotice("Autoryzacja Google Drive zakończona pomyślnie. Token został zapisany na serwerze.");
          setBusy("");
          oauth.current = null;
          popup.close();
        } catch (err) {
          fail(err);
        }
      };
      current.timer = setTimeout(poll, 2000);
    } catch (err) {
      fail(err);
    }
  };

  const badge = (connection) => {
    const pending = busy === "checking";
    const color = pending || !connection ? "bg-gray-400" : connection.ok ? "bg-green-500" : "bg-red-500";
    const label = pending ? "Sprawdzanie…" : !connection ? "Nie sprawdzono" : connection.ok ? "Połączono" : "Problem z połączeniem";
    return <span className="inline-flex items-center gap-2 text-sm font-medium"><span aria-hidden="true" className={`h-3 w-3 shrink-0 rounded-full ${color}`} />{label}</span>;
  };

  return (
    <section className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4 mb-6 w-full" aria-labelledby="admin-integrations-title">
      <h2 id="admin-integrations-title" className="flex items-center gap-2 mb-3"><ShieldCheck aria-hidden="true" />Panel administratora</h2>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">Połączenia są sprawdzane przy wejściu w profil. Test nie tworzy plików na Dysku i nie wysyła maili.</p>
      <div className="grid gap-4 lg:grid-cols-2" aria-live="polite" aria-busy={busy === "checking"}>
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3"><h3 className="flex items-center gap-2 font-semibold"><Cloud aria-hidden="true" />Google Drive</h3>{badge(drive)}</div>
          <p className="text-sm mb-4">{drive?.message || "Oczekiwanie na sprawdzenie połączenia."}</p>
          {drive?.account && <p className="text-sm mb-3 break-all">Konto: {drive.account}</p>}
          {drive?.mode === "service_account" ? (
            <p className="text-sm text-gray-600 dark:text-gray-400">Backend korzysta z konta usługi. Autoryzacja konta osobistego wymaga zmiany konfiguracji serwera.</p>
          ) : (
            <>
              <dl className="text-sm space-y-2 mb-4">
                <div><dt className="text-gray-500 dark:text-gray-400">Import / ponowna autoryzacja</dt><dd>{formatDate(drive?.authorized_at)}</dd></div>
                <div><dt className="text-gray-500 dark:text-gray-400">Ostatni zapis tokena na serwerze</dt><dd>{formatDate(drive?.token_updated_at)}</dd></div>
                <div><dt className="text-gray-500 dark:text-gray-400">Ostatnie automatyczne / ręczne odświeżenie</dt><dd>{formatDate(drive?.refreshed_at)}</dd></div>
                <div><dt className="text-gray-500 dark:text-gray-400">Token dostępu wygasa</dt><dd>{formatDate(drive?.access_token_expires_at)}</dd></div>
                <div><dt className="text-gray-500 dark:text-gray-400">Refresh token wygasa</dt><dd>{drive?.refresh_token_expires_at ? formatDate(drive.refresh_token_expires_at) : "Google nie podał daty wygaśnięcia"}</dd></div>
              </dl>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Token dostępu odnawia się automatycznie, jeśli refresh token jest ważny. Dla starszego tokena data importu może być nieznana. Brak daty wygaśnięcia nie gwarantuje bezterminowego dostępu.</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="button-orange gap-2 disabled:opacity-50 disabled:cursor-not-allowed" disabled={!!busy} onClick={refreshToken}><RefreshCw aria-hidden="true" /><span>{busy === "refreshing" ? "Odświeżanie…" : "Odśwież token"}</span></button>
                <button type="button" className="button-blue gap-2 disabled:opacity-50 disabled:cursor-not-allowed" disabled={!!busy} onClick={authorize}><ExternalLink aria-hidden="true" /><span>Autoryzuj ponownie</span></button>
              </div>
            </>
          )}
          {drive?.checked_at && <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">Ostatni test: {formatDate(drive.checked_at)}</p>}
        </div>
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3"><h3 className="flex items-center gap-2 font-semibold"><Mail aria-hidden="true" />Gmail (SMTP)</h3>{badge(gmail)}</div>
          <p className="text-sm mb-4">{gmail?.message || "Oczekiwanie na sprawdzenie połączenia."}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">Test obejmuje połączenie i logowanie do serwera poczty skonfigurowanego w Django. Hasło aplikacji Gmail pozostaje na backendzie.</p>
          {gmail?.checked_at && <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">Ostatni test: {formatDate(gmail.checked_at)}</p>}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="button-approve gap-2 disabled:opacity-50 disabled:cursor-not-allowed" disabled={!!busy} onClick={() => checkConnections()}><RefreshCw aria-hidden="true" /><span>{busy === "checking" ? "Sprawdzanie…" : "Sprawdź połączenia ponownie"}</span></button>
        {busy === "authorizing" && <button type="button" className="button-reject" onClick={stopAuthorization}>Przerwij oczekiwanie</button>}
      </div>
      {busy === "authorizing" && <p role="status" className="text-sm mt-4">Dokończ logowanie i zgodę w oknie Google. Wybierz konto mające dostęp do folderu Raporty. Oczekiwanie trwa maksymalnie 10 minut.</p>}
      {notice && <p role="status" className="text-sm text-green-700 dark:text-green-400 mt-4">{notice}</p>}
      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400 mt-4">{error}</p>}
    </section>
  );
}
