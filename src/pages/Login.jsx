import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../api/axios";
import GoogleSignInButton from "../components/GoogleSignInButton";

const Login = ({ setIsAuthenticated }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      navigate("/"); // Przekierowanie na stronę główną, jeśli użytkownik jest zalogowany
    }
  }, [navigate]);

  useEffect(() => {
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");

    const handleKeyDown = (e) => {
      if (e.key === " ") {
        e.preventDefault();
      }
    };

    emailInput.addEventListener("keydown", handleKeyDown);
    passwordInput.addEventListener("keydown", handleKeyDown);

    return () => {
      emailInput.removeEventListener("keydown", handleKeyDown);
      passwordInput.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("/login/", {
        login: email,
        password: password,
      });

      const data = response.data;

      // Zapisujemy token w localStorage
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);

      // Ustawiamy stan logowania w App.jsx
      setIsAuthenticated(true);

      // Przekierowujemy na Dashboard
      navigate("/");
    } catch (error) {
      console.error("Błąd logowania:", error);
      setError(error.response?.data?.error || "Nieprawidłowe dane logowania");
    }
  };

  const handlePasswordFocus = () => {
    setIsPasswordFocused(true);
  };

  const handlePasswordBlur = () => {
    setIsPasswordFocused(false);
    setIsCapsLockOn(false);
  };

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

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setError("");
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    setError("");
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow sm:p-6 p-4 mb-6 w-full flex flex-col items-center">
      <h2 className="mb-8 mt-1">Zaloguj się</h2>

      <GoogleSignInButton
        setIsAuthenticated={setIsAuthenticated}
        onError={(msg) => setError(msg)}
        mode="signin"
      />

      <form className="sm:px-6 px-0 w-sm max-w-full" onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block sm:text-sm text-xs font-medium text-gray-700 dark:text-gray-200">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="username email"
            value={email}
            onChange={handleEmailChange}
          />
        </div>
        <div className="mb-4">
          <label className="block sm:text-sm text-xs font-medium text-gray-700 dark:text-gray-200">
            Hasło
          </label>
          <input
            type="password"
            id="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={handlePasswordChange}
            onFocus={handlePasswordFocus}
            onBlur={handlePasswordBlur}
          />
          {isCapsLockOn && (
            <p className="text-yellow-500 dark:text-yellow-600 sm:text-sm text-xs">
              CapsLock jest włączony
            </p>
          )}
        </div>
        {error && <p className="text-red-500">{error}</p>}

        <button
          type="submit"
          className="w-full mt-2 button-blue justify-center"
        >
          Zaloguj się
        </button>

        <div className="mt-4 text-center">
          <Link
            to="/reset-hasla"
            className="text-blue-600 dark:text-blue-400 hover:underline sm:text-sm text-xs"
          >
            Nie pamiętasz hasła?
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Login;
