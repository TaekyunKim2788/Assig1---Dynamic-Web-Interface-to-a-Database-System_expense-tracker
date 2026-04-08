import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API_BASE_URL = "http://localhost:5000/api/expenses";

function App() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: "",
    category: "Food",
    amount: "",
    date: "",
    description: "",
  });

  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState(""); // success | error | info

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [sortOption, setSortOption] = useState("latest");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [editingId, setEditingId] = useState(null);

  const categories = [
    "Food",
    "Transport",
    "Shopping",
    "Bills",
    "Entertainment",
    "Health",
    "Study",
    "Other",
  ];

  const showStatus = (message, type = "info") => {
    setStatusMessage(message);
    setStatusType(type);
  };

  const normaliseExpense = (item) => ({
    ...item,
    id: item?._id || item?.id,
    title: item?.title || "",
    category: item?.category || "Other",
    amount: Number(item?.amount || 0),
    date: item?.date ? String(item.date).slice(0, 10) : "",
    description: item?.description || "",
  });

  const fetchExpenses = async () => {
    try {
      const res = await axios.get(API_BASE_URL);

      const safeData = Array.isArray(res.data) ? res.data.map(normaliseExpense) : [];
      setExpenses(safeData);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      showStatus(
        error?.response?.data?.message ||
          "Failed to load expenses from the server. Check backend, MongoDB, and API route.",
        "error"
      );
      setExpenses([]);
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = setTimeout(() => {
      setStatusMessage("");
      setStatusType("");
    }, 3500);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    const trimmedTitle = formData.title.trim();
    const trimmedDescription = formData.description.trim();
    const numericAmount = Number(formData.amount);

    if (!trimmedTitle) {
      newErrors.title = "Title is required.";
    } else if (trimmedTitle.length < 3) {
      newErrors.title = "Title should be at least 3 characters.";
    }

    if (!formData.date) {
      newErrors.date = "Date is required.";
    }

    if (!formData.amount) {
      newErrors.amount = "Amount is required.";
    } else if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      newErrors.amount = "Amount must be greater than 0.";
    }

    if (trimmedDescription.length > 120) {
      newErrors.description = "Description should be 120 characters or less.";
    }

    return newErrors;
  };

  const resetForm = () => {
    setFormData({
      title: "",
      category: "Food",
      amount: "",
      date: "",
      description: "",
    });
    setErrors({});
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showStatus("Please fix the validation errors in the form.", "error");
      return;
    }

    const trimmedTitle = formData.title.trim();
    const trimmedDescription = formData.description.trim();
    const numericAmount = Number(formData.amount);

    const payload = {
      title: trimmedTitle,
      category: formData.category,
      amount: numericAmount,
      date: formData.date,
      description: trimmedDescription,
    };

    setLoading(true);

    try {
      if (editingId) {
        await axios.put(`${API_BASE_URL}/${editingId}`, payload);
        showStatus("Expense updated successfully.", "success");
      } else {
        await axios.post(API_BASE_URL, payload);
        showStatus("Expense added successfully.", "success");
      }

      await fetchExpenses();
      resetForm();
    } catch (error) {
      console.error("Error saving expense:", error);

      const serverMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Failed to save expense.";

      showStatus(`Save failed: ${serverMessage}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (expense) => {
    const safeId = expense?._id || expense?.id;

    setEditingId(safeId);
    setFormData({
      title: expense?.title || "",
      category: expense?.category || "Food",
      amount: String(expense?.amount ?? ""),
      date: expense?.date ? String(expense.date).slice(0, 10) : "",
      description: expense?.description || "",
    });
    setErrors({});
    showStatus("Editing selected expense.", "info");
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this expense?");
    if (!confirmed) return;

    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      await fetchExpenses();
      showStatus("Expense deleted.", "success");
    } catch (error) {
      console.error("Error deleting expense:", error);
      showStatus(
        error?.response?.data?.message || "Failed to delete expense.",
        "error"
      );
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterCategory("All");
    setSortOption("latest");
    setStartDate("");
    setEndDate("");
  };

  const exportToCSV = () => {
    if (filteredAndSortedExpenses.length === 0) {
      showStatus("No data available to export.", "error");
      return;
    }

    const headers = ["Title", "Category", "Amount", "Date", "Description"];
    const rows = filteredAndSortedExpenses.map((item) => [
      item.title,
      item.category,
      item.amount,
      item.date,
      item.description,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "expenses.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showStatus("CSV export completed.", "success");
  };

  const filteredAndSortedExpenses = useMemo(() => {
    let result = [...expenses];

    if (searchTerm.trim()) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(
        (item) =>
          (item.title || "").toLowerCase().includes(lowerSearch) ||
          (item.description || "").toLowerCase().includes(lowerSearch)
      );
    }

    if (filterCategory !== "All") {
      result = result.filter((item) => item.category === filterCategory);
    }

    if (startDate) {
      result = result.filter((item) => item.date >= startDate);
    }

    if (endDate) {
      result = result.filter((item) => item.date <= endDate);
    }

    if (sortOption === "latest") {
      result.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sortOption === "oldest") {
      result.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sortOption === "highest") {
      result.sort((a, b) => b.amount - a.amount);
    } else if (sortOption === "lowest") {
      result.sort((a, b) => a.amount - b.amount);
    } else if (sortOption === "title-az") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [expenses, searchTerm, filterCategory, sortOption, startDate, endDate]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [expenses]);

  const highestExpense = useMemo(() => {
    if (expenses.length === 0) return null;
    return expenses.reduce(
      (max, item) => (Number(item.amount) > Number(max.amount) ? item : max),
      expenses[0]
    );
  }, [expenses]);

  const topCategory = useMemo(() => {
    if (expenses.length === 0) return "N/A";

    const totalsByCategory = expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + Number(item.amount || 0);
      return acc;
    }, {});

    let highestCategory = "N/A";
    let highestTotal = 0;

    for (const category in totalsByCategory) {
      if (totalsByCategory[category] > highestTotal) {
        highestTotal = totalsByCategory[category];
        highestCategory = category;
      }
    }

    return highestCategory;
  }, [expenses]);

  const thisMonthTotal = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return expenses
      .filter((item) => {
        const itemDate = new Date(item.date);
        return (
          !Number.isNaN(itemDate.getTime()) &&
          itemDate.getMonth() === currentMonth &&
          itemDate.getFullYear() === currentYear
        );
      })
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [expenses]);

  const recent7DaysTotal = useMemo(() => {
    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);

    return expenses
      .filter((item) => {
        const itemDate = new Date(item.date);
        return (
          !Number.isNaN(itemDate.getTime()) &&
          itemDate >= sevenDaysAgo &&
          itemDate <= today
        );
      })
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [expenses]);

  const activeFilterCount = [
    searchTerm.trim(),
    filterCategory !== "All",
    sortOption !== "latest",
    startDate,
    endDate,
  ].filter(Boolean).length;

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">Dynamic Web Interface Assignment</p>
          <h1>💸 Expense Tracker Dashboard</h1>
          <p className="hero-text">
            Track, organise, edit, and review your expenses in a clean single-page interface.
          </p>
        </div>
      </header>

      {statusMessage && (
        <div className={`status-banner ${statusType}`}>
          {statusMessage}
        </div>
      )}

      <section className="summary-grid">
        <div className="summary-card">
          <p className="summary-label">Total Spending</p>
          <h2>${totalExpenses.toFixed(2)}</h2>
        </div>

        <div className="summary-card">
          <p className="summary-label">This Month</p>
          <h2>${thisMonthTotal.toFixed(2)}</h2>
        </div>

        <div className="summary-card">
          <p className="summary-label">Total Entries</p>
          <h2>{expenses.length}</h2>
        </div>

        <div className="summary-card">
          <p className="summary-label">Top Category</p>
          <h2>{topCategory}</h2>
        </div>

        <div className="summary-card">
          <p className="summary-label">Highest Expense</p>
          <h2>{highestExpense ? `$${Number(highestExpense.amount).toFixed(2)}` : "N/A"}</h2>
        </div>

        <div className="summary-card">
          <p className="summary-label">Last 7 Days</p>
          <h2>${recent7DaysTotal.toFixed(2)}</h2>
        </div>
      </section>

      <main className="main-grid">
        <section className="panel form-panel">
          <div className="panel-header">
            <h3>{editingId ? "Edit Expense" : "Add Expense"}</h3>
            <p>
              {editingId
                ? "Update the selected expense entry."
                : "Add a new expense record with category, amount, date, and notes."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="expense-form">
            <label>
              Title
              <input
                type="text"
                name="title"
                placeholder="e.g. Grocery shopping"
                value={formData.title}
                onChange={handleChange}
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </label>

            <label>
              Category
              <select name="category" value={formData.category} onChange={handleChange}>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Amount
              <input
                type="number"
                name="amount"
                placeholder="e.g. 24.50"
                value={formData.amount}
                onChange={handleChange}
                min="0.01"
                step="0.01"
              />
              {errors.amount && <span className="field-error">{errors.amount}</span>}
            </label>

            <label>
              Date
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
              />
              {errors.date && <span className="field-error">{errors.date}</span>}
            </label>

            <label>
              Description
              <textarea
                name="description"
                placeholder="Optional note about this expense"
                rows="4"
                maxLength="120"
                value={formData.description}
                onChange={handleChange}
              />
              <div className="helper-row">
                <span className="char-count">{formData.description.length}/120 characters</span>
                {errors.description && (
                  <span className="field-error">{errors.description}</span>
                )}
              </div>
            </label>

            <div className="form-actions">
              <button type="submit" className="primary-btn" disabled={loading}>
                {loading
                  ? "Saving..."
                  : editingId
                  ? "Update Expense"
                  : "Add Expense"}
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={resetForm}
                disabled={loading}
              >
                Clear Form
              </button>
            </div>
          </form>
        </section>

        <section className="panel list-panel">
          <div className="panel-header">
            <h3>Expense Records</h3>
            <p>Search, filter, sort, edit, and remove entries without leaving the page.</p>
          </div>

          <div className="toolbar">
            <input
              type="text"
              placeholder="Search by title or description"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
              <option value="latest">Sort: Latest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="highest">Sort: Highest Amount</option>
              <option value="lowest">Sort: Lowest Amount</option>
              <option value="title-az">Sort: Title A-Z</option>
            </select>

            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />

            <div className="toolbar-actions">
              <button className="secondary-btn" type="button" onClick={clearFilters}>
                Clear Filters
              </button>
              <button className="primary-btn" type="button" onClick={exportToCSV}>
                Export CSV
              </button>
            </div>
          </div>

          <div className="filter-summary">
            <span>Active filters: {activeFilterCount}</span>
            <span>Visible records: {filteredAndSortedExpenses.length}</span>
          </div>

          {initialLoading ? (
            <div className="empty-state">
              <h4>Loading expenses...</h4>
              <p>Please wait while data is retrieved from the server.</p>
            </div>
          ) : expenses.length === 0 ? (
            <div className="empty-state">
              <h4>No expenses added yet</h4>
              <p>Add your first expense to start tracking your spending.</p>
            </div>
          ) : filteredAndSortedExpenses.length === 0 ? (
            <div className="empty-state">
              <h4>No matching expenses found</h4>
              <p>Try adjusting your search terms, category, or date range.</p>
            </div>
          ) : (
            <div className="expense-list">
              {filteredAndSortedExpenses.map((item) => (
                <article
                  key={item.id}
                  className={`expense-card ${editingId === item.id ? "editing-card" : ""}`}
                >
                  <div className="expense-main">
                    <div>
                      <div className="expense-top-row">
                        <h4>{item.title}</h4>
                        <span className="category-badge">{item.category}</span>
                      </div>
                      <p className="expense-meta">{item.date}</p>
                      <p className="expense-description">
                        {item.description || "No description provided."}
                      </p>
                    </div>

                    <div className="expense-right">
                      <p className="expense-amount">${Number(item.amount).toFixed(2)}</p>
                      <div className="card-actions">
                        <button className="edit-btn" onClick={() => handleEdit(item)}>
                          Edit
                        </button>
                        <button className="delete-btn" onClick={() => handleDelete(item.id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;