
export default function Home() {
  const income = 25000;
  const expenses = 12000;
  const balance = income - expenses;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Navigation bar */}
      <nav className="bg-white px-8 py-5 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-600">
          BudgetWise
        </h1>
      </nav>

      {/* Main content */}
      <div className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-3xl font-bold">
          Welcome to BudgetWise!
        </h2>

        <p className="mt-3 text-slate-600">
          Manage your money, track expenses, and
          plan your financial future.
        </p>

        {/* Budget summary cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">

          {/* Income */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg text-slate-500">
              Monthly Income
            </h3>
            <p className="mt-3 text-3xl font-bold text-green-600">
              ₱{income.toLocaleString()}
            </p>
          </div>

          {/* Expenses */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg text-slate-500">
              Monthly Expenses
            </h3>
            <p className="mt-3 text-3xl font-bold text-red-500">
              ₱{expenses.toLocaleString()}
            </p>
          </div>

          {/* Remaining balance */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg text-slate-500">
              Remaining Balance
            </h3>
            <p className="mt-3 text-3xl font-bold text-blue-600">
              ₱{balance.toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
