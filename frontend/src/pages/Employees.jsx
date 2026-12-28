
import { useEffect, useMemo, useState } from "react";
import {
  getAllEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from "../services/employeeService";

import "./Employees.css";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  designation: "",
  salary: "",
  joiningDate: "",
};

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllEmployees();

      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load employees."
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return employees.filter((employee) =>
      [
        employee.name,
        employee.email,
        employee.phone,
        employee.designation,
      ].some((value) =>
        String(value || "").toLowerCase().includes(keyword)
      )
    );
  }, [employees, search]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim() ||
        !form.email.trim() ||
        !form.designation.trim()) {
      setError("Please fill all required fields.");
      return;
    }

    if (form.phone && !/^[0-9]{10}$/.test(form.phone)) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    if (form.salary !== "" && Number(form.salary) < 0) {
      setError("Salary cannot be negative.");
      return;
    }

    const employeeData = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      designation: form.designation.trim(),
      salary: form.salary === "" ? null : Number(form.salary),
      joiningDate: form.joiningDate || null,
    };

    try {
      setSaving(true);

      if (editingId) {
        await updateEmployee(editingId, employeeData);
        setSuccess("Employee updated successfully.");
      } else {
        await createEmployee(employeeData);
        setSuccess("Employee added successfully.");
      }

      resetForm();
      await loadEmployees();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save employee. Please check the details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (employee) => {
    setEditingId(employee.id);

    setForm({
      name: employee.name || "",
      email: employee.email || "",
      phone: employee.phone || "",
      designation: employee.designation || "",
      salary: employee.salary ?? "",
      joiningDate: employee.joiningDate || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (employee) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteEmployee(employee.id);

      setSuccess("Employee deleted successfully.");

      if (editingId === employee.id) {
        resetForm();
      }

      await loadEmployees();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete employee."
      );
    }
  };

  const formatSalary = (salary) => {
    if (salary === null || salary === undefined) return "-";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(salary));
  };

  return (
    <div className="employees-page">

      <div className="employees-header">
        <div>
          <h1>Employee Management</h1>
          <p>Manage your mobile shop employees and salary details.</p>
        </div>

        <button
          type="button"
          className="employee-refresh-btn"
          onClick={loadEmployees}
        >
          Refresh Employees
        </button>
      </div>

      {error && <div className="employee-error">{error}</div>}
      {success && <div className="employee-success">{success}</div>}

      <div className="employee-summary">
        <div className="employee-summary-card">
          <span>Total Employees</span>
          <h2>{employees.length}</h2>
        </div>

        <div className="employee-summary-card">
          <span>Showing Results</span>
          <h2>{filteredEmployees.length}</h2>
        </div>
      </div>

      <section className="employee-form-card">
        <h2>{editingId ? "Edit Employee" : "Add New Employee"}</h2>

        <form onSubmit={handleSubmit}>
          <div className="employee-form-grid">

            <div className="employee-field">
              <label>Employee Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter employee name"
                maxLength={100}
                required
              />
            </div>

            <div className="employee-field">
              <label>Email Address *</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="employee@example.com"
                maxLength={150}
                required
              />
            </div>

            <div className="employee-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="10-digit phone number"
                maxLength={10}
                pattern="[0-9]{10}"
              />
            </div>

            <div className="employee-field">
              <label>Designation *</label>
              <input
                name="designation"
                value={form.designation}
                onChange={handleChange}
                placeholder="e.g. Sales Executive"
                maxLength={100}
                required
              />
            </div>

            <div className="employee-field">
              <label>Monthly Salary (₹)</label>
              <input
                type="number"
                name="salary"
                value={form.salary}
                onChange={handleChange}
                placeholder="Enter salary"
                min="0"
                step="0.01"
              />
            </div>

            <div className="employee-field">
              <label>Joining Date</label>
              <input
                type="date"
                name="joiningDate"
                value={form.joiningDate}
                onChange={handleChange}
              />
            </div>

          </div>

          <div className="employee-form-actions">
            <button
              type="submit"
              className="employee-submit-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Employee"
                  : "Add Employee"}
            </button>

            {editingId && (
              <button
                type="button"
                className="employee-cancel-btn"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="employee-list-card">
        <div className="employee-list-header">
          <h2>Employee List</h2>

          <input
            type="search"
            placeholder="Search name, email or designation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="employee-empty">Loading employees...</p>
        ) : filteredEmployees.length === 0 ? (
          <p className="employee-empty">No employees found.</p>
        ) : (
          <div className="employee-table-wrapper">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Designation</th>
                  <th>Salary</th>
                  <th>Joining Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.id}</td>
                    <td>{employee.name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.phone || "-"}</td>
                    <td>{employee.designation}</td>
                    <td>{formatSalary(employee.salary)}</td>
                    <td>{employee.joiningDate || "-"}</td>

                    <td>
                      <div className="employee-actions">
                        <button
                          type="button"
                          className="employee-edit-btn"
                          onClick={() => handleEdit(employee)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="employee-delete-btn"
                          onClick={() => handleDelete(employee)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
}

export default Employees;
