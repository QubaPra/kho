// NewTrial.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import TrialForm from "../components/TrialForm";
import { confirm } from "../components/ConfirmationModal";
import axios from "../api/axios";

const NewTrial = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [externalErrors, setExternalErrors] = useState({});

  const handleSubmit = async (formData) => {
    try {
      await axios.post("/trials/me/", formData);
      setUser((prevUser) => ({ ...prevUser, has_trial: true }));
      navigate("/");
    } catch (error) {
      if (error?.response?.status === 400) {
        const data = error.response.data || {};
        if (data.mentor_mail) {
          setExternalErrors({
            mentor_mail: Array.isArray(data.mentor_mail)
              ? data.mentor_mail[0]
              : data.mentor_mail,
          });
        } else {
          const fieldErrors = {};
          for (const [k, v] of Object.entries(data)) {
            if (k !== "detail" && k !== "error") {
              fieldErrors[k] = Array.isArray(v) ? v[0] : String(v);
            }
          }
          if (Object.keys(fieldErrors).length > 0) {
            setExternalErrors(fieldErrors);
          }
          const msg =
            data.detail ||
            data.error ||
            Object.values(fieldErrors)[0] ||
            "Nie udało się utworzyć próby. Sprawdź poprawność danych.";
          confirm({ title: "Błąd formularza", message: msg, isAlert: true });
        }
      } else {
        console.error("Error creating trial:", error);
      }
    }
  };

  return (
    <TrialForm
      initialData={{ email: user?.login || "" }}
      onSubmit={handleSubmit}
      title="Tworzenie nowej próby HO"
      submitButtonLabel="Utwórz nową próbę"
      loginEmail={user?.login || ""}
      externalErrors={externalErrors}
      clearExternalError={(field) =>
        setExternalErrors((prev) => (field in prev ? { ...prev, [field]: "" } : prev))
      }
    />
  );
};

export default NewTrial;
