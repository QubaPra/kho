import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../api/axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      navigate("/");
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmed = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmed) {
      setError("Podaj adres email.");
      return;
    }
    if (!emailRegex.test(trimmed)) {
      setError("Adres email jest nieprawidłowy.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post("/password-reset/request/", {
        email: trimmed,
      });
      setSuccessMessage(
        response.data?.message ||
          "Jeśli podany adres email istnieje w systemie, wysłaliśmy na niego link do ustawienia nowego hasła."
      );
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Nie udało się wysłać prośby. Spróbuj ponownie później."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4 mb-6 w-full flex flex-col items-center">
      <h2 className="mb-4 mt-1">Resetowanie hasła</h2>
      <p className="text-gray-600 dark:text-gray-400 sm:text-sm text-xs text-center max-w-sm mb-8">
        Podaj adres email używany do logowania. Wyślemy jednorazowy link (ważny
        20 minut), który pozwoli Ci ustawić nowe hasło.
      </p>

      {successMessage ? (
        <div className="sm:px-6 px-0 w-sm max-w-full text-center">
          <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6">
            <p className="text-green-800 dark:text-green-200 sm:text-sm text-xs">
              {successMessage}
            </p>
          </div>
          <Link
            to="/logowanie"
            className="w-full button-blue justify-center inline-flex"
          >
            Wróć do logowania
          </Link>
        </div>
      ) : (
        <form className="sm:px-6 px-0 w-sm max-w-full" onSubmit={handleSubmit}>
          <div className="mb-4">
            <label
              htmlFor="reset-email"
              className="block sm:text-sm text-xs font-medium text-gray-700 dark:text-gray-200"
            >
              Email
            </label>
            <input
              type="email"
              id="reset-email"
              name="email"
              autoComplete="username email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value.replace(/\s/g, ""));
                setError("");
              }}
            />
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
            {isSubmitting ? "Wysyłanie..." : "Wyślij link do resetu"}
          </button>

          <div className="mt-4 text-center">
            <Link
              to="/logowanie"
              className="text-blue-600 dark:text-blue-400 hover:underline sm:text-sm text-xs"
            >
              Wróć do logowania
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword;
