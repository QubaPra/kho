import React, { useState, useEffect } from "react";
import { useParams, Navigate } from "react-router-dom";
import axios from "../api/axios";

const ProtectedTrialRoute = ({ user, children }) => {
  const { id } = useParams();
  const [allowed, setAllowed] = useState(null);
  const [trialData, setTrialData] = useState(null);

  useEffect(() => {
    let active = true;
    setAllowed(null);
    setTrialData(null);

    if (!user) {
      setAllowed(false);
      return;
    }

    // Administrator i superuser mają pełen dostęp
    if (user.role === "Administrator" || user.is_superuser) {
      setAllowed(true);
      return;
    }

    const checkAccess = async () => {
      try {
        const { data } = await axios.get(`/trials/${id}/`);
        if (!active) return;
        const login = (user.login || "").toLowerCase();

        // Sprawdź czy użytkownik jest właścicielem lub opiekunem
        const candidates = [data.user, data.email, data.mentor_mail].map((v) =>
          (v || "").toLowerCase()
        );
        const isOwnerOrMentor = candidates.includes(login);

        // Sprawdź uprawnienia według roli kapituły
        if (["Członek KHO", "Członek KHR", "Członek KHO i KHR"].includes(user.role)) {
          if (user.role === "Członek KHO" && data.trial_rank !== "HO") {
            setAllowed(false);
            return;
          }
          if (user.role === "Członek KHR" && data.trial_rank !== "HR") {
            setAllowed(false);
            return;
          }
          setTrialData(data);
          setAllowed(true);
          return;
        }

        // Kandydat/opiekun może widzieć swoją próbę
        if (isOwnerOrMentor) {
          setTrialData(data);
          setAllowed(true);
        } else {
          setAllowed(false);
        }
      } catch {
        if (active) setAllowed(false);
      }
    };

    checkAccess();
    return () => {
      active = false;
    };
  }, [user, id]);

  if (allowed === null) return null;
  if (!allowed) return <Navigate to="/" />;

  return React.isValidElement(children)
    ? React.cloneElement(children, { initialTrialData: trialData })
    : children;
};

export default ProtectedTrialRoute;
