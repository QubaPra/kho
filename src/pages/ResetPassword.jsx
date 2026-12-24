import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "../api/axios";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [checkingToken, setCheckingToken] = useState(true);
  const [tokenError, setTokenError] = useState("");
  const [accountEmail, setAccountEmail] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  useEffect(() => {
    let active = true;
    const validateToken = async () => {
      try {
        const res = await axios.post("/password-reset/validate/", { token });
        if (active && res.data?.valid) {
          setAccountEmail(res.data.email || "");
        }
      } catch (err) {
        if (active) {
          setTokenError(
            err.response?.data?.error ||
              "Link do resetu hasła jest nieprawidłowy lub wygasł."
          );
        }
      } finally {
        if (active) setCheckingToken(false);
      }
    };
    validateToken();
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    const handleCapsLock = (e) => {
      if (isPasswordFocused) {
        setIsCapsLockOn(e.getModifierState("CapsLock"));
      }
    };
    window.addEventListener("keydown", handleCapsLock);
    window.addEventListener("keyup", handleCapsLock);
    return () => {
      window.removeEventListener("keydown", handleCapsLock);
      window.removeEventListener("keyup", handleCapsLock);
    };
  }, [isPasswordFocused]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!newPassword) {
      setError("Podaj nowe hasło.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Hasło musi mieć minimum 8 znaków.");
      return;
    }
    if (/\s/.test(newPassword)) {
      setError("Hasło nie może zawierać spacji.");
      return;
    }
    if (newPassword.length > 100) {
      setError("Hasło nie może być dłuższe niż 100 znaków.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Hasła muszą być takie same.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post("/password-reset/confirm/", {
        token,
        new_password: newPassword,
      });
      setSuccessMessage(
        response.data?.message ||
          "Hasło zostało zmienione. Możesz się teraz zalogować."
      );
      setTimeout(() => {
        navigate("/logowanie");
      }, 2500);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        "Link do resetu hasła jest nieprawidłowy lub wygasł.";
      if (msg.toLowerCase().includes("wygas") || msg.toLowerCase().includes("nieprawidłowy")) {
        setTokenError(msg);
      } else {
        setError(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4 mb-6 w-full flex flex-col items-center">
      <h2 className="mb-4 mt-1">Ustaw nowe hasło</h2>

      {checkingToken ? (
        <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs my-8">
          Sprawdzanie linku resetującego...
        </p>
      ) : tokenError ? (
        <div className="sm:px-6 px-0 w-sm max-w-full text-center mt-2">
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
            <p className="text-red-700 dark:text-red-300 sm:text-sm text-xs">
              {tokenError}
            </p>
          </div>
          <Link
            to="/reset-hasla"
            className="w-full button-blue justify-center inline-flex"
          >
            Wyślij nowy link resetujący
          </Link>
        </div>
      ) : successMessage ? (
        <div className="sm:px-6 px-0 w-sm max-w-full text-center mt-2">
          <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6">
            <p className="text-green-800 dark:text-green-200 sm:text-sm text-xs">
              {successMessage}
            </p>
          </div>
          <Link
            to="/logowanie"
            className="w-full button-blue justify-center inline-flex"
          >
            Przejdź do logowania
          </Link>
        </div>
      ) : (
        <>
          <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs text-center max-w-sm mb-8">
            {accountEmail && (
              <>
                Konto: <strong className="text-gray-800 dark:text-gray-200">{accountEmail}</strong>
                <br />
              </>
            )}
            Wpisz nowe hasło (minimum 8 znaków). Hasło zmieni się dopiero po
            zatwierdzeniu formularza.
          </p>

          <form className="sm:px-6 px-0 w-sm max-w-full" onSubmit={handleSubmit}>
            {/* Ukryte pole username pomaga menedżerom haseł (Chrome/Firefox/Safari)
                poprawnie zaproponować aktualizację hasła dla właściwego adresu email */}
            <input
              type="email"
              name="username"
              autoComplete="username"
              value={accountEmail}
              readOnly
              tabIndex={-1}
              aria-hidden="true"
              className="sr-only"
            />

            <div className="mb-4">
              <label
                htmlFor="new-password"
                className="block sm:text-sm text-xs font-medium text-gray-700 dark:text-gray-200"
              >
                Nowe hasło
              </label>
              <input
                type="password"
                id="new-password"
                name="new-password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value.replace(/\s/g, ""));
                  setError("");
                }}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={() => {
                  setIsPasswordFocused(false);
                  setIsCapsLockOn(false);
                }}
              />
            </div>

            <div className="mb-4">
              <label
                htmlFor="confirm-password"
                className="block sm:text-sm text-xs font-medium text-gray-700 dark:text-gray-200"
              >
                Powtórz nowe hasło
              </label>
              <input
                type="password"
                id="confirm-password"
                name="confirm-password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value.replace(/\s/g, ""));
                  setError("");
                }}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={() => {
                  setIsPasswordFocused(false);
                  setIsCapsLockOn(false);
                }}
              />
              {isCapsLockOn && (
                <p className="text-yellow-500 dark:text-yellow-600 sm:text-sm text-xs">
                  CapsLock jest włączony
                </p>
              )}
            </div>

            {error && (
              <p className="text-red-500 dark:text-red-600 sm:text-sm text-xs mb-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 button-blue justify-center disabled:opacity-60"
            >
              {isSubmitting ? "Zapisywanie..." : "Zapisz nowe hasło"}
            </button>
          </form>
        </>
      )}
    </div>
  );
};

export default ResetPassword;
