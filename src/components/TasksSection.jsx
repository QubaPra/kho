import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import CategoryDropdown from "./CategoryDropdown";
import MonthDropdown from "./MonthDropdown";
import axios from "../api/axios";
import resizeTextareas from "../utils/resizeTextareas";
import { confirm } from "../components/ConfirmationModal";
import { monthMap } from "../utils/formatters";
import { ListTodo, Check, X, Edit, Trash2, Plus, CalendarDays, CircleCheck, BookOpen } from "lucide-react";
import { getCategoryIcon } from "../utils/categoryIcons";

const TasksSection = ({ trial, tasks, setTasks, setTrial, isView = false }) => {
  const [editTaskId, setEditTaskId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [editCategories, setEditCategories] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get("/categories/");
        setCategories(response.data);
      } catch (error) {
        console.error("Błąd podczas pobierania kategorii:", error);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    resizeTextareas();
    window.addEventListener("resize", resizeTextareas);
    return () => window.removeEventListener("resize", resizeTextareas);
  }, [editContent, editTaskId, tasks]);

  const handleEditClick = (task) => {
    setEditTaskId(task.id);
    setEditContent(task.content);
    setEditEndDate(task.end_date);
    setEditCategories(task.categories);
  };

  const handleApproveClick = async () => {
    if (
      editContent.trim() === "" &&
      editEndDate.trim() === "" &&
      editCategories.length === 0
    ) {
      await handleDeleteTask(editTaskId);
    } else if (await confirmEditApprovedTrial(trial)) {
      try {
        let formattedEndDate = "";
        if (editEndDate.trim() !== "") {
          const [monthName, year] = editEndDate.split(" ");
          if (monthName && year && monthMap[monthName.toLowerCase()]) {
            formattedEndDate = `${monthMap[monthName.toLowerCase()]}-${year}`;
          }
        }
        const payload = {
          content: editContent,
          end_date: formattedEndDate,
          categories: editCategories,
        };

        const response = await axios.patch(`/tasks/${editTaskId}/`, payload);
        setTasks(
          tasks.map((task) =>
            task.id === editTaskId
              ? {
                  ...task,
                  content: editContent,
                  end_date: editEndDate,
                  categories: editCategories,
                }
              : task
          )
        );

        localStorage.setItem("tasks", JSON.stringify(tasks));
      } catch (error) {
        console.error("Błąd podczas aktualizacji zadania:", error);
      }
      setEditTaskId(null);
    }
  };

  const handleCancelClick = async () => {
    const originalTask = tasks.find((task) => task.id === editTaskId);

    if (
      originalTask.content.trim() === "" &&
      originalTask.end_date.trim() === "" &&
      originalTask.categories.length === 0
    ) {
      try {
        await axios.delete(`/tasks/${editTaskId}/`);
        const updatedTasks = tasks.filter((task) => task.id !== editTaskId);
        setTasks(updatedTasks);
        localStorage.setItem("tasks", JSON.stringify(updatedTasks));
      } catch (error) {
        console.error("Błąd podczas usuwania zadania:", error);
      }
    }
    setEditTaskId(null);
  };

  const handleSelectCategory = (category) => {
    setEditCategories([...new Set([...editCategories, category.id])]);
  };

  const handleRemoveCategory = (categoryId) => {
    setEditCategories(editCategories.filter((id) => id !== categoryId));
  };

  const getCategoriesByIds = useCallback(
    (ids) => categories.filter((category) => ids.includes(category.id)),
    [categories]
  );

  const handleAddTaskClick = async () => {
    if (!(await confirmEditApprovedTrial(trial))) {
      return;
    }
    try {
      const payload = {
        content: "",
        categories: [],
        end_date: "",
        trial: trial.id,
      };
      const response = await axios.post("/tasks/me/", payload);
      const newTask = response.data;
      setTasks([...tasks, newTask]);
      setEditTaskId(newTask.id);
      setEditContent(newTask.content);
      setEditEndDate(newTask.end_date);
      setEditCategories(newTask.categories);
      localStorage.setItem("tasks", JSON.stringify([...tasks, newTask]));
    } catch (error) {
      console.error("Błąd podczas dodawania zadania:", error);
    }
  };

  const confirmEditApprovedTrial = async (trial) => {
    if (
      trial.status != "do akceptacji przez opiekuna" &&
      trial.status != "odrzucona przez kapitułę (do poprawy)" &&
      trial.status &&
      !trial.status.includes("(edytowano)")
    ) {
      if (
        !(await confirm({
          message: "Edytujesz zatwierdzoną próbę. Czy chcesz kontynuować?",
          isDanger: true,
        }))
      ) {
        return false;
      }
    }

    if (
      (trial.status && trial.status.includes("zaakceptowana przez opiekuna")) ||
      trial.status === "odrzucona przez kapitułę (do poprawy)"
    ) {
      try {
        await axios.patch("/trials/me/", {
          status: "do akceptacji przez opiekuna",
        });
        setTrial((prevTrial) => ({
          ...prevTrial,
          status: "do akceptacji przez opiekuna",
        }));
        localStorage.setItem(
          "trial",
          JSON.stringify({ ...trial, status: "do akceptacji przez opiekuna" })
        );
      } catch (error) {
        console.error("Błąd podczas aktualizacji statusu próby:", error);
        return false;
      }
    } else if (
      trial.status &&
      !trial.status.includes("(edytowano)") &&
      trial.status != "do akceptacji przez opiekuna" &&
      trial.status != "odrzucona przez kapitułę (do poprawy)"
    ) {
      try {
        await axios.patch("/trials/me/", {
          status: `${trial.status} (edytowano)`,
        });
        setTrial((prevTrial) => ({
          ...prevTrial,
          status: `${prevTrial.status} (edytowano)`,
        }));
        localStorage.setItem(
          "trial",
          JSON.stringify({ ...trial, status: `${trial.status} (edytowano)` })
        );
      } catch (error) {
        console.error("Błąd podczas aktualizacji statusu próby:", error);
        return false;
      }
    }

    return true;
  };

  const handleDeleteTask = async (taskId) => {
    if (!(await confirmEditApprovedTrial(trial))) {
      return;
    }
    try {
      await axios.delete(`/tasks/${taskId}/`);
      const updatedTasks = tasks.filter((task) => task.id !== taskId);
      setTasks(updatedTasks);
      localStorage.setItem("tasks", JSON.stringify(updatedTasks));
    } catch (error) {
      console.error("Błąd podczas usuwania zadania:", error);
    }
  };

  const toggleTaskDone = async (task) => {
  if (isView) return; // Nie pozwalaj na zmianę w trybie podglądu
  const newValue = !task.is_done;
  try {
    await axios.patch(`/tasks/${task.id}/`, { is_done: newValue });
    const updated = tasks.map(t => t.id === task.id ? { ...t, is_done: newValue } : t);
    setTasks(updated);
    localStorage.setItem("tasks", JSON.stringify(updated));
  } catch (err) {
    console.error("Błąd podczas zmiany statusu zadania:", err);
  }
  };

  return (
    <div className="sm:mt-12 mt-8 print:mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center space-x-1.5 sm:text-xl text-lg">
          <ListTodo/>
          <span className="sm:text-xl text-lg font-medium">Zadania</span>
        </div>
        {!isView && (
          <Link
            to="/poradnik"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1 text-blue-600 dark:text-blue-400 hover:underline sm:text-sm text-xs print:hidden"
          >
            <BookOpen className="size-4!" />
            <span>Jak napisać dobre zadanie? → Poradnik</span>
          </Link>
        )}
      </div>
      <div className="space-y-4">
        {tasks.map((task, index) => {
          const taskCategories = getCategoriesByIds(
            editTaskId === task.id ? editCategories : task.categories
          );
          return (
            <div
              key={task.id}
              className="task flex sm:flex-row flex-col sm:space-x-2 sm:space-y-0 space-y-2"
            >
              <div className={`bg-white sm:block hidden content-center sm:w-10 w-full text-center dark:bg-gray-800 rounded-lg sm:p-4 p-2 shadow-[0_0_15px_rgba(0,0,0,0.1)] dark:shadow-[0_0_15px_rgba(0,0,0,0.5)] ${task.is_done ? "bg-white/20 dark:bg-gray-800/20 shadow-[0_0_15px_rgba(0,0,0,0.1)]/5! !dark:shadow-[0_0_15px_rgba(0,0,0,0.5)]/20" : "bg-white dark:bg-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.1)] dark:shadow-[0_0_15px_rgba(0,0,0,0.5)]"}`}>
                <span className={`${task.is_done ? "opacity-20" : ""}`}>{index + 1}</span>
              </div>
              <div className={`w-full rounded-lg sm:p-4 p-2  ${task.is_done ? "bg-white/20 dark:bg-gray-800/20 shadow-[0_0_15px_rgba(0,0,0,0.1)]/5! !dark:shadow-[0_0_15px_rgba(0,0,0,0.5)]/20" : "bg-white dark:bg-gray-800 shadow-[0_0_15px_rgba(0,0,0,0.1)] dark:shadow-[0_0_15px_rgba(0,0,0,0.5)]"}`}>
                <div className="flex justify-between items-center mb-2">
                  <span>
                    {editTaskId === task.id ? (
                      <MonthDropdown
                        selectedDate={editEndDate}
                        onSelectDate={(date) => setEditEndDate(date)}
                      />
                    ) : (
                      <div className={`w-full rounded-lg border border-white dark:border-gray-800 p-2 flex items-center space-x-2 justify-between ${task.is_done ? "opacity-20 border-white/0 dark:border-gray-800/0" : "border-white dark:border-gray-800"}`}>
                        <CalendarDays/>
                        <p className={!task.end_date ? "opacity-50" : ""}>
                          {task.end_date || "Data zakończenia"}
                        </p>
                      </div>
                    )}
                  </span>
                  {!isView && task.is_done === false ? (
                    <div className="flex space-x-2 mr-2">
                      {editTaskId === task.id ? (
                        <>
                          <button
                            className="text-green-600 hover:text-green-800"
                            onClick={handleApproveClick}
                            title="Zatwierdź"
                          >
                            <Check/>
                          </button>
                          <button
                            className="text-red-600 hover:text-red-800"
                            onClick={handleCancelClick}
                            title="Anuluj"
                          >
                            <X/>
                          </button>
                        </>
                      ) : task.is_done === false ? (
                        <>
                          <button
                            className="text-gray-400 hover:text-gray-600"
                            onClick={() => handleEditClick(task)}
                            title="Edytuj"
                          >
                            <Edit/>
                          </button>
                          <button
                            className="text-gray-400 hover:text-red-600"
                            onClick={async () => {
                              if (
                                await confirm({
                                  message:
                                    "Czy na pewno chcesz usunąć to zadanie?",
                                  isDanger: true,
                                })
                              ) {
                                handleDeleteTask(task.id);
                              }
                            }}
                            title="Usuń"
                          >
                            <Trash2/>
                          </button>
                        </>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                <div>
                  {editTaskId === task.id ? (
                    <textarea
                      maxLength="1000"
                      className="auto-resize-textarea border-gray-200 dark:border-gray-700 w-full"
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      placeholder="Opisz konkretne, mierzalne zadanie: co dokładnie zrobisz, w jakiej skali/częstotliwości i jaki będzie namacalny efekt..."
                      rows={1}
                    />
                  ) : (
                    <textarea
                      maxLength="1000"
                      className={`auto-resize-textarea  w-full ${task.is_done ? "opacity-20 border-white/0 dark:border-gray-800/0" : "border-white dark:border-gray-800"}`}
                      value={task.content}
                      rows={1}
                      placeholder="Opisz konkretne, mierzalne zadanie: co dokładnie zrobisz, w jakiej skali/częstotliwości i jaki będzie namacalny efekt..."
                      readOnly
                    />
                  )}
                </div>
                <div className="flex justify-between items-center px-2">
                  <div className={`flex flex-wrap space-x-2 ${task.is_done ? "opacity-20" : ""}`}>
                    {taskCategories.map((category) => {
                      const IconComponent = getCategoryIcon(category.icon);
                      return editTaskId === task.id ? (
                        <button
                          key={category.id}
                          className={`category-button ${category.bg_color} ${category.font_color} ${category.dark_bg_color} ${category.dark_font_color} px-3 py-1 my-1 rounded-full sm:text-sm text-xs w-fit flex items-center space-x-1`}
                          onClick={() => handleRemoveCategory(category.id)}
                        >
                          <IconComponent className="category-icon" />
                          <span className="category-name">{category.name}</span>
                        </button>
                      ) : (
                        <div
                          key={category.id}
                          className={`${category.bg_color} ${category.font_color} ${category.dark_bg_color} ${category.dark_font_color} text-center px-3 py-1 my-1 rounded-full sm:text-sm text-xs w-fit flex items-center space-x-1`}
                        >
                          <IconComponent />
                          <span>{category.name}</span>
                        </div>
                      );
                    })}
                    {editTaskId === task.id && (
                      <CategoryDropdown
                        selectedCategories={editCategories}
                        onSelectCategory={handleSelectCategory}
                        categories={categories}
                      />
                    )}
                  </div>
                  {["do akceptacji przez opiekuna", "zaakceptowana przez opiekuna", "odrzucona przez kapitułę (do poprawy)"].includes(trial.status) ? null : isView ? (
                    <span
                      className={`flex items-center space-x-2 self-end mb-2 ${
                        task.is_done
                          ? "text-green-600"
                          : "text-gray-400"
                      }`}                      
                    >
                      <CircleCheck/>
                    </span>
                  ) : (
                    editTaskId !== task.id && (
                      <span className="flex items-center space-x-2 self-end mb-2">
                        {/* ...Twoja data... */}
                        <div
                          className={`cursor-pointer ${
                            task.is_done
                              ? "text-green-600"
                              : "text-gray-400 hover:text-gray-600"
                          }`}
                          onClick={() => toggleTaskDone(task)}
                          title={
                            task.is_done
                              ? "Oznacz jako niewykonane"
                              : "Oznacz jako wykonane"
                          }
                          disabled={isView}
                        >
                          <CircleCheck/>
                        </div>
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {isView ? null : (
          <button
            className="mt-4 flex items-center text-blue-600 hover:text-blue-800"
            onClick={handleAddTaskClick}
          >
            <Plus className="mr-1" />
            Nowe zadanie
          </button>
        )}
      </div>
    </div>
  );
};

export default TasksSection;
