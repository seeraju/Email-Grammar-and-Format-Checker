import React, { useState, useEffect } from "react";
import Login from "./components/Login";
import DashboardHeader from "./components/DashboardHeader";
import EmailForm from "./components/EmailForm";
import TaskBoard from "./components/TaskBoard";
import { User, EmailTask } from "./types";
import { INITIAL_TASKS } from "./data";
import { auth, db, handleFirestoreError, OperationType } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, onSnapshot, setDoc, deleteDoc } from "firebase/firestore";

export default function App() {
  // Authentication State
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("verbalist_user");
    return saved ? JSON.parse(saved) : null;
  });

  // Dark/Light Theme state
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // Synced theme with browser and user preference settings document
  useEffect(() => {
    if (!user) {
      const savedTheme = localStorage.getItem("verbalist_theme") as "light" | "dark" | null;
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      } else {
        setTheme("light");
      }
      return;
    }

    if (user.isFirebase) {
      const prefDocRef = doc(db, "users", user.id, "preferences", "settings");
      const unsubscribe = onSnapshot(
        prefDocRef,
        (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.themePreference === "dark" || data.themePreference === "light") {
              setTheme(data.themePreference);
            }
          }
        },
        (error) => {
          console.error("Firestore loading preference failed:", error);
        }
      );
      return () => unsubscribe();
    } else {
      const savedTheme = localStorage.getItem("verbalist_theme") as "light" | "dark" | null;
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      }
    }
  }, [user]);

  // Handle setting document Element Class
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  // Theme Toggle Callback Handler
  const handleToggleTheme = async () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);

    // Save choice
    if (user) {
      if (user.isFirebase) {
        const prefDocRef = doc(db, "users", user.id, "preferences", "settings");
        try {
          await setDoc(prefDocRef, {
            userId: user.id,
            themePreference: nextTheme
          }, { merge: true });
        } catch (error) {
          console.error("Firestore saving theme preference failed:", error);
          try {
            handleFirestoreError(error, OperationType.WRITE, `users/${user.id}/preferences/settings`);
          } catch (wrapped) {
            // Ignored, handled by framework console
          }
        }
      } else {
        localStorage.setItem("verbalist_theme", nextTheme);
      }
    } else {
      localStorage.setItem("verbalist_theme", nextTheme);
    }
  };

  // Task list states loaded from localStorage or standard INITIAL_TASKS
  const [tasks, setTasks] = useState<EmailTask[]>(INITIAL_TASKS);

  // Navigation tab "checker" or "board"
  const [activeTab, setActiveTab] = useState<"checker" | "board">("checker");

  // Selection to edit in English Grammar Form
  const [taskToEdit, setTaskToEdit] = useState<EmailTask | null>(null);

  // Health diagnosis of Gemini API Key
  const [keyConfigured, setKeyConfigured] = useState(true);

  // Read Firebase Auth State Changes on load
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const u: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Authorized User",
          email: firebaseUser.email || "",
          avatarUrl: firebaseUser.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(firebaseUser.displayName || "FU")}`,
          role: "Executive Manager",
          isFirebase: true,
        };
        setUser(u);
        localStorage.setItem("verbalist_user", JSON.stringify(u));
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync / load tasks after authentication status resolved
  useEffect(() => {
    if (!user) {
      setTasks(INITIAL_TASKS);
      return;
    }

    if (user.isFirebase) {
      const q = collection(db, "users", user.id, "tasks");
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const loadedTasks: EmailTask[] = [];
          snapshot.forEach((doc) => {
            const data = doc.data();
            loadedTasks.push({
              id: doc.id,
              userId: data.userId || user.id,
              title: data.title || "Untitled Task",
              recipient: data.recipient || "",
              originalText: data.originalText || "",
              status: data.status || "Draft",
              priority: data.priority || "Medium",
              lastModified: data.lastModified || new Date().toISOString(),
              targetTone: data.targetTone || "professional",
              correctedText: data.correctedText || "",
              correctionsCount: data.correctionsCount || 0,
            } as EmailTask);
          });
          // Sort tasks: lastModified descending
          loadedTasks.sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime());
          setTasks(loadedTasks);
        },
        (error) => {
          console.error("Firestore loading task failed:", error);
          try {
            handleFirestoreError(error, OperationType.GET, `users/${user.id}/tasks`);
          } catch (wrapped) {
            // Logged inside error handler
          }
        }
      );
      return () => unsubscribe();
    } else {
      // Demo load from local storage
      const savedTasks = localStorage.getItem("verbalist_tasks");
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      } else {
        setTasks(INITIAL_TASKS);
      }
    }
  }, [user]);

  // Save Sandbox custom tasks to LocalStorage for Demo users
  useEffect(() => {
    if (user && !user.isFirebase) {
      localStorage.setItem("verbalist_tasks", JSON.stringify(tasks));
    }
  }, [tasks, user]);

  // Read Backend Health Status on initial load
  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data.keyConfigured === "boolean") {
          setKeyConfigured(data.keyConfigured);
        }
      })
      .catch((err) => {
        console.warn("Backend API not reachable or starting up:", err);
      });
  }, []);

  // Handler: login successful
  const handleLogin = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem("verbalist_user", JSON.stringify(newUser));
  };

  // Handler: logout
  const handleLogout = async () => {
    try {
      if (user?.isFirebase) {
        await signOut(auth);
      }
    } catch (e) {
      console.error("Firebase logout error", e);
    }
    setUser(null);
    localStorage.removeItem("verbalist_user");
    localStorage.removeItem("verbalist_tasks");
    setTasks(INITIAL_TASKS);
  };

  // Handler: Select a task to edit in proofreader
  const handleSelectTaskToEdit = (task: EmailTask) => {
    setTaskToEdit(task);
    setActiveTab("checker"); // Switch view!
  };

  // Handler: Clear current editing task reference
  const handleClearEdit = () => {
    setTaskToEdit(null);
  };

  // Handler: Save from Proofreader Draft directly to TaskBoard list
  const handleSaveToBoard = async (taskData: Omit<EmailTask, "id" | "lastModified" | "userId">) => {
    const now = new Date().toISOString();
    
    if (user?.isFirebase) {
      const activeId = taskToEdit ? taskToEdit.id : "task-" + Math.random().toString(36).substring(2, 11);
      const docRef = doc(db, "users", user.id, "tasks", activeId);
      
      const payload: EmailTask = {
        id: activeId,
        userId: user.id,
        title: taskData.title || "Untitled Audit",
        recipient: taskData.recipient || "No Recipient",
        originalText: taskData.originalText || "",
        status: taskData.status || "Draft",
        priority: taskData.priority || "Medium",
        targetTone: taskData.targetTone || "professional",
        correctedText: taskData.correctedText || "",
        correctionsCount: taskData.correctionsCount || 0,
        lastModified: now,
      };

      try {
        await setDoc(docRef, payload);
        if (taskToEdit) {
          setTaskToEdit(null);
        }
      } catch (error) {
        console.error("Firestore write failed:", error);
        handleFirestoreError(error, OperationType.WRITE, `users/${user.id}/tasks/${activeId}`);
      }
    } else {
      // Demo sandbox fallback
      if (taskToEdit) {
        const updatedTasks = tasks.map((t) => {
          if (t.id === taskToEdit.id) {
            return {
              ...t,
              ...taskData,
              lastModified: now,
            } as EmailTask;
          }
          return t;
        });
        setTasks(updatedTasks);
        setTaskToEdit(null);
      } else {
        const newId = "task-" + Math.random().toString(36).substring(2, 11);
        const newTask: EmailTask = {
          ...taskData,
          id: newId,
          userId: user?.id || "demo-user-123",
          lastModified: now,
        } as EmailTask;
        setTasks([newTask, ...tasks]);
      }
    }
    setActiveTab("board");
  };

  // Handler: TaskBoard generic task updates (priority tags or status transitions)
  const handleUpdateTask = async (updatedTask: EmailTask) => {
    if (user?.isFirebase) {
      const docRef = doc(db, "users", user.id, "tasks", updatedTask.id);
      
      const payload: EmailTask = {
        id: updatedTask.id,
        userId: user.id,
        title: updatedTask.title || "Untitled Audit",
        recipient: updatedTask.recipient || "No Recipient",
        originalText: updatedTask.originalText || "",
        status: updatedTask.status || "Draft",
        priority: updatedTask.priority || "Medium",
        targetTone: updatedTask.targetTone || "professional",
        correctedText: updatedTask.correctedText || "",
        correctionsCount: updatedTask.correctionsCount || 0,
        lastModified: new Date().toISOString(),
      };

      try {
        await setDoc(docRef, payload);
      } catch (error) {
        console.error("Firestore update failed:", error);
        handleFirestoreError(error, OperationType.WRITE, `users/${user.id}/tasks/${updatedTask.id}`);
      }
    } else {
      const updated = tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t));
      setTasks(updated);
    }
  };

  // Handler: Delete task
  const handleDeleteTask = async (taskId: string) => {
    if (user?.isFirebase) {
      const docRef = doc(db, "users", user.id, "tasks", taskId);
      try {
        await deleteDoc(docRef);
      } catch (error) {
        console.error("Firestore delete failed:", error);
        handleFirestoreError(error, OperationType.DELETE, `users/${user.id}/tasks/${taskId}`);
      }
    } else {
      const remaining = tasks.filter((t) => t.id !== taskId);
      setTasks(remaining);
    }
    if (taskToEdit?.id === taskId) {
      setTaskToEdit(null);
    }
  };

  // Handler: Direct "New Audit" fast action from Task Board
  const handleAddNewTaskClick = () => {
    setTaskToEdit(null); // Clear form state
    setActiveTab("checker"); // Switch back
  };

  // Unauthenticated: Render Login Portal
  if (!user) {
    return <Login onLoginSuccess={handleLogin} />;
  }

  // Authenticated State Layout with Geometric Balance theme
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col font-sans text-slate-800 dark:text-slate-100 antialiased transition-colors duration-150" id="verbalist-app-root">
      {/* App Top navigation bar */}
      <DashboardHeader
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        keyConfigured={keyConfigured}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Container Section */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 lg:p-8" id="verbalist-main">
        {activeTab === "checker" ? (
          <EmailForm
            onSaveToBoard={handleSaveToBoard}
            initialTaskToEdit={taskToEdit}
            onClearEditTask={handleClearEdit}
          />
        ) : (
          <TaskBoard
            tasks={tasks}
            onSelectTaskToEdit={handleSelectTaskToEdit}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onAddTask={handleAddNewTaskClick}
          />
        )}
      </main>

      {/* Metric/Copyright indicator bar */}
      <footer className="py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-center text-[10px] uppercase font-mono tracking-wider text-slate-450 dark:text-slate-500 z-20">
        GrammarFlow Suite • secured cloud persistence and verified layout
      </footer>
    </div>
  );
}
