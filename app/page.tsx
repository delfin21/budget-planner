"use client";

import { useEffect, useRef, useState } from "react";
import { exportBudget } from "../lib/exportBudget";
import Link from "next/link";
import { createClient } from "../lib/supabase/client";
import { useRouter } from "next/navigation";

const budgetItems = [
  { category: "Food", amount: 4000, color: "bg-pink-100" },
  { category: "Transportation", amount: 2000, color: "bg-blue-100" },
  { category: "Savings", amount: 5000, color: "bg-green-100" },
  { category: "Entertainment", amount: 1000, color: "bg-yellow-100" },
];

export default function Home() {
  const router = useRouter();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [items, setItems] = useState(budgetItems);
  const [isIncomePopupOpen, setIsIncomePopupOpen] = useState(false);
  const [budgetUserId, setBudgetUserId] = useState<string | null>(null);
  const activeBudgetUserIdRef = useRef<string | null>(null);
  const previousBudgetUserIdRef = useRef<string | null>(null);
  const [budgetSaveStatus, setBudgetSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const hasUserEditedBudget = useRef(false);
  const budgetSaveQueue = useRef<Promise<void>>(Promise.resolve());
  const failedBudgetSave = useRef<{
    income: number;
    items: typeof items;
  } | null>(null);
  const budgetEditVersion = useRef(0);
  const lastSavedBudgetVersion = useRef(0);
  const [isLoaded, setIsLoaded] = useState(true);
  const [budgetSyncStatus, setBudgetSyncStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [isBudgetLoading, setIsBudgetLoading] = useState(false);
  const [newIncome, setNewIncome] = useState("25000");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [income, setIncome] = useState(25000);

  /*useEffect(() => {
  try {
    const savedItems = localStorage.getItem("budgetwise-items");
    const savedIncome = localStorage.getItem("budgetwise-income");

    if (savedItems !== null) {
      const parsedItems = JSON.parse(savedItems);

      if (
        Array.isArray(parsedItems) &&
        parsedItems.every(
          (item) =>
            typeof item.category === "string" &&
            typeof item.amount === "number" &&
            Number.isFinite(item.amount) &&
            typeof item.color === "string"
        )
      ) {
        setItems(parsedItems);
      }
    }

    if (savedIncome !== null) {
      const parsedIncome = Number(savedIncome);

      if (
        savedIncome.trim() !== "" &&
        Number.isFinite(parsedIncome) &&
        parsedIncome >= 0
      ) {
        setIncome(parsedIncome);
      }
    }
  } catch (error) {
    console.error("Could not load saved budget:", error);
  } finally {
    setIsLoaded(true);
  }
}, []);
*/
  const resetBudgetSaveState = () => {
    hasUserEditedBudget.current = false;
    failedBudgetSave.current = null;

    budgetEditVersion.current = 0;
    lastSavedBudgetVersion.current = 0;

    setHasUnsavedChanges(false);
    setBudgetSaveStatus("idle");
  };
  useEffect(() => {
    const checkSupabaseBudget = async () => {
      setIsBudgetLoading(true);
      setBudgetSyncStatus("loading");

      try {
        const supabase = createClient();

        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError || !authData.user) {
          console.error("BudgetWise: User not signed in.");

          setBudgetUserId(null);
          activeBudgetUserIdRef.current = null;

          setBudgetSyncStatus("error");
          return;
        }
        const previousUserId = previousBudgetUserIdRef.current;
        const currentUserId = authData.user.id;

        if (previousUserId !== null && previousUserId !== currentUserId) {
          console.warn(
            "BudgetWise: Account change detected. Save state needs review.",
          );
        }

        previousBudgetUserIdRef.current = currentUserId;
        // Remember which authenticated account is active
        setBudgetUserId(authData.user.id);
        activeBudgetUserIdRef.current = authData.user.id;

        const { data, error } = await supabase
          .from("user_budgets")
          .select("user_id, income, items")
          .eq("user_id", authData.user.id)
          .maybeSingle();

        if (error) {
          console.error("BudgetWise database error:", error.message);
          setBudgetSyncStatus("error");
          return;
        }

        if (data) {
          const validIncome =
            typeof data.income === "number" &&
            Number.isFinite(data.income) &&
            data.income >= 0;

          const validItems =
            Array.isArray(data.items) &&
            data.items.every((item: unknown) => {
              if (typeof item !== "object" || item === null) {
                return false;
              }

              const budgetItem = item as Record<string, unknown>;

              return (
                typeof budgetItem.category === "string" &&
                typeof budgetItem.amount === "number" &&
                Number.isFinite(budgetItem.amount) &&
                budgetItem.amount >= 0 &&
                typeof budgetItem.color === "string"
              );
            });

          if (validIncome && validItems) {
            console.log("BudgetWise: Supabase budget data is valid!");

            console.log("Database budget preview:", {
              income: data.income,
              categories: data.items.map(
                (item: { category: string }) => item.category,
              ),
            });
            setIncome(data.income);
            setItems(data.items);
          } else {
            console.log("Income validation:", {
              valid: validIncome,
              type: typeof data.income,
            });

            console.log("Items validation:", {
              valid: validItems,
              isArray: Array.isArray(data.items),
            });
            console.error("BudgetWise: Invalid Supabase budget data.");
            setBudgetSyncStatus("error");
            return;
          }
        } else {
          console.log("BudgetWise: No Supabase budget record yet.");

          // New accounts should start with an empty budget.
          setIncome(0);
          setItems([]);
        }

        setBudgetSyncStatus("ready");
      } catch (error) {
        console.error("BudgetWise connection error:", error);
        setBudgetSyncStatus("error");
      } finally {
        setIsBudgetLoading(false);
      }
    };

    checkSupabaseBudget();

    // Listen for sign-in and sign-out events.
    const supabase = createClient();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
          const newUserId = session?.user?.id ?? null;

          console.log("BudgetWise: Authentication event detected:", event);

          // Do not reset budget data yet.
          // We will handle account changes safely in the next steps.
          if (newUserId !== activeBudgetUserIdRef.current) {
            console.warn(
              "BudgetWise: Active account changed. Budget reload required.",
            );
          }
        }
      },
    );

    // Remove the listener when the component unmounts.
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const saveBudgetToSupabaseNow = async (
    newIncome: number,
    newItems: typeof items,
    saveVersion: number,
  ) => {
    if (budgetSyncStatus !== "ready" || !budgetUserId) {
      console.error("BudgetWise: Budget is not ready to save.");
      return;
    }

    if (
      !Number.isFinite(newIncome) ||
      newIncome < 0 ||
      !newItems.every(
        (item) =>
          typeof item.category === "string" &&
          typeof item.amount === "number" &&
          Number.isFinite(item.amount) &&
          item.amount >= 0 &&
          typeof item.color === "string",
      )
    ) {
      setBudgetSaveStatus("error");
      return;
    }

    setBudgetSaveStatus("saving");
    // Supabase confirmed this save succeeded.
    lastSavedBudgetVersion.current = Math.max(
      lastSavedBudgetVersion.current,
      saveVersion,
    );
    if (saveVersion === budgetEditVersion.current) {
      failedBudgetSave.current = {
        income: newIncome,
        items: newItems.map((item) => ({ ...item })),
      };
    }
    try {
      const supabase = createClient();

      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user || authData.user.id !== budgetUserId) {
        setBudgetSaveStatus("error");
        return;
      }

      const { error } = await supabase.from("user_budgets").upsert(
        {
          user_id: authData.user.id,
          income: newIncome,
          items: newItems,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );

      if (error) {
        console.error("BudgetWise save error:", error.message);

        // Only show an error if this is still the latest edit.
        if (saveVersion === budgetEditVersion.current) {
          setBudgetSaveStatus("error");
        }

        return;
      }

      if (saveVersion === budgetEditVersion.current) {
        failedBudgetSave.current = null;
        setBudgetSaveStatus("saved");
        setHasUnsavedChanges(false);
      }
    } catch (error) {
      console.error("BudgetWise save error:", error);

      // Only report failure for the latest budget version.
      if (saveVersion === budgetEditVersion.current) {
        setBudgetSaveStatus("error");
      }
    }
  };
  const saveBudgetToSupabase = (newIncome: number, newItems: typeof items) => {
    const saveVersion = budgetEditVersion.current;
    const saveUserId = budgetUserId;

    // Remember the newest budget before starting the save queue.
    failedBudgetSave.current = {
      income: newIncome,
      items: newItems.map((item) => ({ ...item })),
    };
    const retryFailedBudgetSave = async () => {
      if (
        !failedBudgetSave.current ||
        !hasUnsavedBudgetChanges() ||
        budgetSaveStatus !== "error" ||
        budgetSyncStatus !== "ready" ||
        !budgetUserId
      ) {
        return;
      }

      const pendingBudget = {
        income: failedBudgetSave.current.income,
        items: failedBudgetSave.current.items.map((item) => ({ ...item })),
      };

      setBudgetSaveStatus("saving");

      await saveBudgetToSupabase(pendingBudget.income, pendingBudget.items);
    };
    const hasUnsavedBudgetChanges = () => {
      return budgetEditVersion.current > lastSavedBudgetVersion.current;
    };
    // Process save requests in order.
    budgetSaveQueue.current = budgetSaveQueue.current
      .catch((error) => {
        console.error("Previous budget save failed:", error);
      })

      .then(async () => {
        // Check the currently authenticated Supabase account.
        const supabase = createClient();

        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (
          authError ||
          !authData.user ||
          !saveUserId ||
          authData.user.id !== saveUserId ||
          activeBudgetUserIdRef.current !== saveUserId
        ) {
          console.warn(
            "BudgetWise: Queued save cancelled due to account mismatch.",
          );

          // Do not clear unsaved data or change the save status here.
          // This queue might belong to an account that has signed out.
          return;
        }

        await saveBudgetToSupabaseNow(newIncome, newItems, saveVersion);
      });

    return budgetSaveQueue.current;
  };

  useEffect(() => {
    // Do not save until Supabase has loaded the user's budget.
    if (budgetSyncStatus !== "ready" || !budgetUserId) {
      return;
    }

    // Ignore initial loading and other non-user updates.
    if (!hasUserEditedBudget.current) {
      return;
    }

    // Mark the pending change as handled.
    hasUserEditedBudget.current = false;

    // Queue the updated budget for saving.
    void saveBudgetToSupabase(income, items);
  }, [income, items, budgetSyncStatus, budgetUserId]);
  const markBudgetEdited = () => {
    if (budgetSyncStatus !== "ready" || !budgetUserId) {
      return;
    }
    budgetEditVersion.current += 1;
    hasUserEditedBudget.current = true;
    setHasUnsavedChanges(true);
  };

  /* useEffect(() => {
  // Wait until saved data has finished loading
  if (!isLoaded) return;

  // Save budget items
  localStorage.setItem(
    "budgetwise-items",
    JSON.stringify(items)
  );

  // Save monthly income
  localStorage.setItem(
    "budgetwise-income",
    String(income)
  );
}, [items, income, isLoaded]); */

  // Calculate expenses automatically
  // Savings is excluded because it is not an expense
  const expenses = items
    .filter((item) => item.category.toLowerCase() !== "savings")
    .reduce((total, item) => total + item.amount, 0);

  // Calculate savings separately
  const savings = items
    .filter((item) => item.category.toLowerCase() === "savings")
    .reduce((total, item) => total + item.amount, 0);

  // Calculate remaining available money
  const balance = income - expenses - savings;

  const handleAddBudgetItem = () => {
    const newAmount = Number(amount);

    // Validate the input
    if (
      category.trim() === "" ||
      amount.trim() === "" ||
      !Number.isFinite(newAmount) ||
      newAmount <= 0
    ) {
      alert("Please enter a valid category and amount.");
      return;
    }
    markBudgetEdited();
    if (editingIndex !== null) {
      // EDIT MODE: Update the selected item
      setItems((previousItems) =>
        previousItems.map((item, index) =>
          index === editingIndex
            ? {
                ...item,
                category: category.trim(),
                amount: newAmount,
              }
            : item,
        ),
      );
    } else {
      // ADD MODE: Create a new item
      const newItem = {
        category: category.trim(),
        amount: newAmount,
        color: "bg-purple-100",
      };

      setItems((previousItems) => [...previousItems, newItem]);
    }

    // Reset the form
    setCategory("");
    setAmount("");
    setEditingIndex(null);
    setIsPopupOpen(false);
  };

  const handleDeleteBudgetItem = (indexToDelete: number) => {
    markBudgetEdited();

    setItems((previousItems) =>
      previousItems.filter((_, index) => index !== indexToDelete),
    );
  };
  const handleClosePopup = () => {
    setIsPopupOpen(false);
    setEditingIndex(null);
    setCategory("");
    setAmount("");
  };
  const handleLogout = async () => {
    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to sign out. Please try again.");
    }
  };
  if (
    !isLoaded ||
    budgetSyncStatus === "idle" ||
    budgetSyncStatus === "loading"
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffaf5]">
        <p className="text-lg font-medium text-orange-500">
          Loading your budget...
        </p>
      </div>
    );
  }
  if (budgetSyncStatus === "error") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-orange-50 p-6">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-orange-500">
            Unable to load your budget
          </h1>

          <p className="mt-4 text-gray-600">
            BudgetWise couldn't load your saved budget from Supabase. Your
            existing database information has not been changed.
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-full bg-orange-500 px-6 py-3 font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-screen bg-[#fffaf5] text-slate-800">
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-5 right-5 z-40 rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-700 shadow-lg"
      >
        {budgetSaveStatus === "saving" && (
          <span className="text-orange-500">⏳ Saving your budget...</span>
        )}

        {budgetSaveStatus === "saved" && (
          <span className="text-green-600">✓ Budget saved successfully!</span>
        )}

        {budgetSaveStatus === "error" && (
          <span className="text-red-600">⚠ Budget could not be saved.</span>
        )}

        {budgetSaveStatus === "idle" && (
          <span className="text-slate-500">Budget ready</span>
        )}
      </div>
      {hasUnsavedChanges && (
        <div
          role="alert"
          className="fixed bottom-20 right-5 z-40 max-w-xs rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm font-medium text-amber-800 shadow-lg"
        >
          ⚠ You have unsaved budget changes. Please keep this page open until
          saving finishes.
        </div>
      )}
      {/* Top Navigation */}
      <nav className="border-b border-orange-100 bg-white/80 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <h1 className="text-2xl font-bold text-orange-500">BudgetWise</h1>

          <div className="hidden gap-6 text-sm font-medium text-slate-600 md:flex">
            <Link href="/">Dashboard</Link>
            <span className="cursor-default">My Budgets</span>
            <span className="cursor-default">Templates</span>
            <Link href="/ai-assistant" className="hover:text-orange-500">
              AI Assistant
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="font-medium text-red-500 hover:text-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="rounded-3xl bg-gradient-to-r from-pink-200 via-orange-100 to-yellow-100 p-8 shadow-sm">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-orange-600">
            Welcome back
          </p>
          <h2 className="text-4xl font-bold text-slate-800">
            Plan your budget the easy way
          </h2>
          <p className="mt-3 max-w-2xl text-slate-600">
            Track your income, control your expenses, and organize your money
            with a friendly budget planner.
          </p>
        </div>
      </section>

      {/* Summary Cards */}
      <section className="mx-auto max-w-6xl px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Monthly Income
              </p>

              <button
                type="button"
                onClick={() => {
                  setNewIncome(String(income));
                  setIsIncomePopupOpen(true);
                }}
                className="text-sm font-semibold text-orange-500 hover:text-orange-600"
              >
                Edit Income
              </button>
            </div>

            <h3 className="mt-3 text-3xl font-bold text-green-600">
              ₱{income.toLocaleString()}
            </h3>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Monthly Expenses
            </p>
            <h3 className="mt-3 text-3xl font-bold text-rose-500">
              ₱{expenses.toLocaleString()}
            </h3>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Remaining Balance
            </p>
            <h3 className="mt-3 text-3xl font-bold text-blue-600">
              ₱{balance.toLocaleString()}
            </h3>
          </div>
        </div>
      </section>

      {/* Budget Breakdown */}
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-slate-800">
                Budget Breakdown
              </h3>
              <p className="text-sm text-slate-500">
                A quick look at where your money is going.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => exportBudget(income, items)}
                className="rounded-full bg-green-500 px-5 py-2 text-sm font-semibold text-white hover:bg-green-600"
              >
                Download Excel
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingIndex(null);
                  setCategory("");
                  setAmount("");
                  setIsPopupOpen(true);
                }}
                className="rounded-full bg-orange-400 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-500"
              >
                + Add Budget Item
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item, index) => (
              <div
                key={index}
                className={`flex items-center justify-between rounded-2xl p-4 ${item.color}`}
              >
                <span className="font-medium text-slate-700">
                  {item.category}
                </span>

                <div className="flex items-center gap-4">
                  <span className="font-bold text-slate-800">
                    ₱{item.amount.toLocaleString()}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingIndex(index);
                      setCategory(item.category);
                      setAmount(String(item.amount));
                      setIsPopupOpen(true);
                    }}
                    className="rounded-lg px-2 py-1 text-sm font-medium text-blue-600 hover:bg-blue-100"
                    aria-label={`Edit ${item.category}`}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteBudgetItem(index)}
                    className="rounded-lg px-2 py-1 text-sm font-medium text-red-500 hover:bg-red-100 hover:text-red-700"
                    aria-label={`Delete ${item.category}`}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Add Budget Item Popup */}
      {isPopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="budget-popup-title"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
          >
            {/* Popup Header */}
            <div className="mb-6 flex items-center justify-between">
              <h2
                id="budget-popup-title"
                className="text-2xl font-bold text-slate-800"
              >
                {editingIndex !== null ? "Edit Budget Item" : "Add Budget Item"}
              </h2>

              <button
                type="button"
                onClick={handleClosePopup}
                aria-label="Close popup"
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            {/* Category Field */}
            <div className="mb-4">
              <label
                htmlFor="budget-category"
                className="mb-2 block text-sm font-medium"
              >
                Category
              </label>
              <input
                id="budget-category"
                type="text"
                placeholder="e.g. Groceries"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>

            {/* Amount Field */}
            <div className="mb-6">
              <label
                htmlFor="budget-amount"
                className="mb-2 block text-sm font-medium"
              >
                Amount (₱)
              </label>
              <input
                id="budget-amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 1500"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            {/* Popup Buttons */}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleClosePopup}
                className="rounded-full bg-slate-100 px-5 py-2 font-medium text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleAddBudgetItem}
                className="rounded-full bg-orange-400 px-5 py-2 font-semibold text-white hover:bg-orange-500"
              >
                {editingIndex !== null ? "Save Changes" : "Save Budget Item"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Income Popup */}
      {isIncomePopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="income-popup-title"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
          >
            {/* Popup Header */}
            <div className="mb-6 flex items-center justify-between">
              <h2
                id="income-popup-title"
                className="text-2xl font-bold text-slate-800"
              >
                Edit Monthly Income
              </h2>

              <button
                type="button"
                onClick={() => setIsIncomePopupOpen(false)}
                aria-label="Close income popup"
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            {/* Income Field */}
            <div className="mb-6">
              <label
                htmlFor="monthly-income"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Monthly Income (₱)
              </label>

              <input
                id="monthly-income"
                type="number"
                min="0"
                step="0.01"
                value={newIncome}
                onChange={(e) => setNewIncome(e.target.value)}
                placeholder="Enter your monthly income"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-orange-400"
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsIncomePopupOpen(false)}
                className="rounded-full bg-slate-100 px-5 py-2 font-medium text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => {
                  const value = Number(newIncome);

                  if (
                    newIncome.trim() === "" ||
                    !Number.isFinite(value) ||
                    value < 0
                  ) {
                    alert("Please enter a valid income amount.");
                    return;
                  }

                  if (value !== income) {
                    markBudgetEdited();
                    setIncome(value);
                  }

                  setIsIncomePopupOpen(false);
                }}
                className="rounded-full bg-orange-400 px-5 py-2 font-semibold text-white hover:bg-orange-500"
              >
                Save Income
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
