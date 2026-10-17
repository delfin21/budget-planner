"use client";

import { useState, useEffect } from "react";
import { exportBudget } from "../lib/exportBudget";

const budgetItems = [
  { category: "Food", amount: 4000, color: "bg-pink-100" },
  { category: "Transportation", amount: 2000, color: "bg-blue-100" },
  { category: "Savings", amount: 5000, color: "bg-green-100" },
  { category: "Entertainment", amount: 1000, color: "bg-yellow-100" },
];

export default function Home() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [items, setItems] = useState(budgetItems);
  const [isIncomePopupOpen, setIsIncomePopupOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [newIncome, setNewIncome] = useState("25000");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [income, setIncome] = useState(25000);
  
useEffect(() => {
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

useEffect(() => {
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
}, [items, income, isLoaded]);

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
          : item
      )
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
  setItems((previousItems) =>
    previousItems.filter((_, index) => index !== indexToDelete)
  );
};
const handleClosePopup = () => {
  setIsPopupOpen(false);
  setEditingIndex(null);
  setCategory("");
  setAmount("");
};
if (!isLoaded) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fffaf5]">
      <p className="text-lg font-medium text-orange-500">
        Loading your budget...
      </p>
    </div>
  );
}
  return (
    <main className="min-h-screen bg-[#fffaf5] text-slate-800">
      {/* Top Navigation */}
      <nav className="border-b border-orange-100 bg-white/80 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <h1 className="text-2xl font-bold text-orange-500">BudgetWise</h1>

          <div className="hidden gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#">Dashboard</a>
            <a href="#">My Budgets</a>
            <a href="#">Templates</a>
            <a href="#">AI Assistant</a>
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
            Track your income, control your expenses, and organize your
            money with a friendly budget planner.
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
            <p className="text-sm font-medium text-slate-500">Monthly Expenses</p>
            <h3 className="mt-3 text-3xl font-bold text-rose-500">
              ₱{expenses.toLocaleString()}
            </h3>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Remaining Balance</p>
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

            setIncome(value);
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