
import { useEffect, useMemo, useState } from "react";
import {
  Tags,
  Search,
  Plus,
  Pencil,
  RefreshCw,
  X,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react";

import "./AdminCategories.css";

const API_URL = "http://localhost:8080/api";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(null);

  const token = () => sessionStorage.getItem("citymart_token");

  const headers = () => ({
    Authorization: `Bearer ${token()}`
  });

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/categories`, {
        headers: headers(),
        credentials: "include"
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401 || response.status === 403
            ? "You are not authorized to manage categories."
            : "Unable to load categories."
        );
      }

      const data = await response.json();
      setCategories(Array.isArray(data) ? data : []);

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        category.name?.toLowerCase().includes(searchText) ||
        category.slug?.toLowerCase().includes(searchText) ||
        category.id?.toString().includes(searchText);

      const matchesFilter =
        filter === "ALL" ||
        (filter === "ACTIVE" && category.active) ||
        (filter === "INACTIVE" && !category.active);

      return matchesSearch && matchesFilter;
    });
  }, [categories, search, filter]);

  const activeCount = categories.filter(
    (category) => category.active
  ).length;

  const inactiveCount = categories.length - activeCount;

  const generateSlug = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  const openCreateModal = () => {
    setEditingCategory(null);
    setName("");
    setSlug("");
    setSlugEdited(false);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setName(category.name || "");
    setSlug(category.slug || "");
    setSlugEdited(true);
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingCategory(null);
    setFormError("");
  };

  const handleNameChange = (value) => {
    setName(value);

    if (!slugEdited) {
      setSlug(generateSlug(value));
    }
  };

  const handleSlugChange = (value) => {
    setSlugEdited(true);
    setSlug(generateSlug(value));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanName = name.trim();
    const cleanSlug = generateSlug(slug);

    if (!cleanName || !cleanSlug) {
      setFormError("Category name and slug are required.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const isEditing = Boolean(editingCategory);

      const response = await fetch(
        isEditing
          ? `${API_URL}/admin/categories/${editingCategory.id}`
          : `${API_URL}/admin/categories`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            ...headers(),
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({
            name: cleanName,
            slug: cleanSlug
          })
        }
      );

      if (!response.ok) {
        let message = "Unable to save category.";

        try {
          const data = await response.json();
          message = data.message || data.detail || message;
        } catch {
          // Keep the default error message.
        }

        throw new Error(message);
      }

      setShowModal(false);
      setEditingCategory(null);
      await fetchCategories();

    } catch (err) {
      setFormError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (category) => {
    const action = category.active ? "deactivate" : "activate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} this category?`
      )
    ) {
      return;
    }

    try {
      setStatusUpdating(category.id);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/categories/${category.id}/status?active=${!category.active}`,
        {
          method: "PATCH",
          headers: headers(),
          credentials: "include"
        }
      );

      if (!response.ok) {
        throw new Error(`Unable to ${action} category.`);
      }

      await fetchCategories();

    } catch (err) {
      setError(err.message || "Unable to update category status.");
    } finally {
      setStatusUpdating(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="admin-categories-page">

      <div className="admin-categories-header">
        <div>
          <h1>Category Management</h1>
          <p>Create, edit and manage store categories.</p>
        </div>

        <div className="categories-header-actions">
          <button
            className="categories-refresh-btn"
            onClick={fetchCategories}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="categories-add-btn"
            onClick={openCreateModal}
          >
            <Plus size={18} />
            Add Category
          </button>
        </div>
      </div>

      <div className="categories-stats-grid">
        <div className="categories-stat-card">
          <div className="categories-stat-icon total">
            <Tags size={22} />
          </div>
          <div>
            <span>Total Categories</span>
            <h2>{categories.length}</h2>
          </div>
        </div>

        <div className="categories-stat-card">
          <div className="categories-stat-icon active">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Active Categories</span>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="categories-stat-card">
          <div className="categories-stat-icon inactive">
            <XCircle size={22} />
          </div>
          <div>
            <span>Inactive Categories</span>
            <h2>{inactiveCount}</h2>
          </div>
        </div>
      </div>

      <div className="categories-toolbar">
        <div className="categories-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search category name, slug or ID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="categories-filter"
        >
          <option value="ALL">All Categories</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {error && (
        <div className="categories-error">
          <AlertCircle size={18} />
          {error}

          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="categories-table-container">
        <div className="categories-table-heading">
          <h2>All Categories</h2>
          <span>{filteredCategories.length} categories found</span>
        </div>

        {loading ? (
          <div className="categories-message">
            <RefreshCw
              className="categories-spinner"
              size={25}
            />
            <p>Loading categories...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="categories-message">
            <Tags size={34} />
            <h3>No categories found</h3>
            <p>Add a category or change your search filter.</p>
          </div>
        ) : (
          <div className="categories-table-scroll">
            <table className="admin-categories-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category Name</th>
                  <th>Slug</th>
                  <th>Created Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td>#{category.id}</td>

                    <td>
                      <div className="category-name-cell">
                        <div className="category-name-icon">
                          <Tags size={18} />
                        </div>
                        <strong>{category.name}</strong>
                      </div>
                    </td>

                    <td>
                      <code>{category.slug}</code>
                    </td>

                    <td>{formatDate(category.createdAt)}</td>

                    <td>
                      <span
                        className={`category-status ${
                          category.active ? "active" : "inactive"
                        }`}
                      >
                        {category.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="category-actions">
                        <button
                          className="category-edit-btn"
                          onClick={() => openEditModal(category)}
                          title="Edit category"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        <button
                          className={`category-toggle-btn ${
                            category.active ? "deactivate" : "activate"
                          }`}
                          onClick={() => toggleStatus(category)}
                          disabled={statusUpdating === category.id}
                        >
                          {statusUpdating === category.id
                            ? "Updating..."
                            : category.active
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div
          className="category-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="category-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="category-modal-header">
              <div>
                <h2>
                  {editingCategory ? "Edit Category" : "Add Category"}
                </h2>
                <p>
                  {editingCategory
                    ? "Update the category information."
                    : "Enter the details for the new category."}
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="category-form-group">
                <label htmlFor="categoryName">
                  Category Name
                </label>

                <input
                  id="categoryName"
                  type="text"
                  placeholder="e.g. Electronics"
                  value={name}
                  onChange={(event) =>
                    handleNameChange(event.target.value)
                  }
                  maxLength={100}
                  required
                />
              </div>

              <div className="category-form-group">
                <label htmlFor="categorySlug">
                  Category Slug
                </label>

                <input
                  id="categorySlug"
                  type="text"
                  placeholder="e.g. electronics"
                  value={slug}
                  onChange={(event) =>
                    handleSlugChange(event.target.value)
                  }
                  maxLength={120}
                  required
                />

                <small>
                  Used in URLs. Spaces are automatically replaced with hyphens.
                </small>
              </div>

              {formError && (
                <div className="category-form-error">
                  <AlertCircle size={17} />
                  {formError}
                </div>
              )}

              <div className="category-modal-actions">
                <button
                  type="button"
                  className="category-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="category-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Save Changes"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminCategories;
