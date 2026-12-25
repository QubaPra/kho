import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axios";

let gsiScriptPromise = null;

function loadGoogleGsiScript() {
  if (typeof window === "undefined") return Promise.reject();
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject());
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Nie udało się załadować Google Sign-In"));
    document.head.appendChild(script);
  });
  return gsiScriptPromise;
}

const GoogleSignInButton = ({ setIsAuthenticated, onError, mode = "signin" }) => {
  const [clientId, setClientId] = useState("");
  const [isDark, setIsDark] = useState(() =>
    typeof document !== "undefined"
      ? document.documentElement.classList.contains("dark")
      : false
  );
  const buttonRef = useRef(null);
  const navigate = useNavigate();

  // Obserwuj przełączanie trybu jasny/ciemny w locie
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    const fetchConfig = async () => {
      try {
        const res = await axios.get("/auth/google/config/", { skipLoader: true });
        if (active && res.data?.enabled && res.data?.client_id) {
          setClientId(res.data.client_id);
        }
      } catch {
        // Jeśli backend nie ma skonfigurowanego Google OAuth, ukryj przycisk
      }
    };
    fetchConfig();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!clientId || !buttonRef.current) return;
    let cancelled = false;

    loadGoogleGsiScript()
      .then(() => {
        if (cancelled || !buttonRef.current || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response?.credential) return;
            try {
              const res = await axios.post("/auth/google/", {
                credential: response.credential,
              });
              localStorage.setItem("access_token", res.data.access);
              localStorage.setItem("refresh_token", res.data.refresh);
              setIsAuthenticated(true);
              navigate("/");
            } catch (err) {
              const msg =
                err.response?.data?.error ||
                "Nie udało się zalogować przez Google. Spróbuj ponownie.";
              if (onError) onError(msg);
            }
          },
        });

        buttonRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(buttonRef.current, {
          theme: isDark ? "filled_black" : "outline",
          size: "large",
          shape: "rectangular",
          text: mode === "signup" ? "signup_with" : "signin_with",
          locale: "pl",
          width: 336,
        });
      })
      .catch(() => {
        // Ciche pominięcie jeśli skrypt Google jest zablokowany
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, isDark, mode, navigate, onError, setIsAuthenticated]);

  if (!clientId) return null;

  return (
    <div className="sm:px-6 px-0 w-sm max-w-full mb-2">
      <div className="flex justify-center">
        <div ref={buttonRef} />
      </div>

      <p className="text-gray-500 dark:text-gray-400 text-xs text-center mt-2">
        Zalecane dla kont <strong>@zhr.pl</strong>
      </p>

      <div className="flex items-center my-5">
        <div className="flex-1 border-t border-gray-200 dark:border-gray-700" />
        <span className="px-3 text-xs text-gray-500 dark:text-gray-400">
          lub przez email i hasło
        </span>
        <div className="flex-1 border-t border-gray-200 dark:border-gray-700" />
      </div>
    </div>
  );
};

export default GoogleSignInButton;
