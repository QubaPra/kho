// EditTrial.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import TrialForm from "../components/TrialForm";
import { confirm } from "../components/ConfirmationModal";
import axios from "../api/axios";
// usunięto confirm — edycja zawsze dozwolona niezależnie od statusu

const EditTrial = ({ user }) => {
  const [initialData, setInitialData] = useState(() => {
    const savedTrial = localStorage.getItem("trial");
    return savedTrial ? JSON.parse(savedTrial) : null;
  });
  const [externalErrors, setExternalErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTrialData = async () => {
      try {
        const response = await axios.get("/trials/me/");
        setInitialData(response.data);
      } catch (error) {
        console.error("Error fetching trial data:", error);
      }
    };
    fetchTrialData();
  }, []);

  const handleSubmit = async (formData) => {
    try {
      await axios.patch("/trials/me/", formData);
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
            "Nie udało się zapisać zmian. Sprawdź poprawność danych.";
          confirm({ title: "Błąd formularza", message: msg, isAlert: true });
        }
      } else {
        console.error("Błąd podczas aktualizacji próby:", error);
      }
    }
  };

  return (
    <TrialForm
      initialData={initialData}
      onSubmit={handleSubmit}
      title="Edycja twojej próby HO"
      submitButtonLabel="Zapisz zmiany"
      loginEmail={user?.login || ""}
      externalErrors={externalErrors}
      isEditing={true}
      clearExternalError={(field) =>
        setExternalErrors((prev) => (field in prev ? { ...prev, [field]: "" } : prev))
      }
    />
  );
};

export default EditTrial;
