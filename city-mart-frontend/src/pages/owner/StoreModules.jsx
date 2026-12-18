
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Store,
  Layers,
  CheckCircle,
  Clock,
  Circle,
  LoaderCircle,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import "./StoreModules.css";

const API_URL = "http://localhost:8080/api";

const statuses = [
  { value: "NOT_STARTED", label: "Not Started" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" }
];

function StoreModules() {
  const { storeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    location.state?.message || ""
  );

  const token = sessionStorage.getItem("citymart_token");

  const getErrorMessage = async (response) => {
    try {
      const data = await response.json();
      return data.message || data.error || "Something went wrong.";
    } catch {
      return "Something went wrong. Please try again.";
    }
  };

  const handleUnauthorized = () => {
    sessionStorage.removeItem("citymart_token");
    sessionStorage.removeItem("citymart_user");

    window.dispatchEvent(new Event("citymart-auth-changed"));

    navigate("/login", { replace: true });
  };

  const fetchModules = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(
        `${API_URL}/shop-owner/stores/${storeId}/modules`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      const sortedModules = Array.isArray(data)
        ? [...data].sort(
            (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
          )
        : [];

      setModules(sortedModules);

    } catch (err) {
      setError(err.message || "Unable to load store modules.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModules();
  }, [storeId]);

  const requiredModules = useMemo(
    () => modules.filter((module) => module.required),
    [modules]
  );

  const completedRequiredModules = useMemo(
    () =>
      requiredModules.filter(
        (module) => module.status === "COMPLETED"
      ),
    [requiredModules]
  );

  const completedModules = useMemo(
    () =>
      modules.filter(
        (module) => module.status === "COMPLETED"
      ),
    [modules]
  );

  const progress = requiredModules.length
    ? Math.round(
        (completedRequiredModules.length / requiredModules.length) * 100
      )
    : 0;

  const handleStatusChange = async (moduleId, status) => {
    try {
      setUpdatingId(moduleId);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_URL}/shop-owner/stores/${storeId}/modules/${moduleId}/status?status=${status}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const updatedModule = await response.json();

      setModules((previous) =>
        previous.map((module) =>
          module.id === moduleId
            ? { ...module, ...updatedModule }
            : module
        )
      );

      setSuccess("Module status updated successfully.");

    } catch (err) {
      setError(err.message || "Unable to update module status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle size={18} />;

      case "IN_PROGRESS":
        return <Clock size={18} />;

      default:
        return <Circle size={18} />;
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "COMPLETED":
        return "module-status-completed";

      case "IN_PROGRESS":
        return "module-status-progress";

      default:
        return "module-status-not-started";
    }
  };

  if (loading) {
    return (
      <div className="store-modules-loading">
        <LoaderCircle className="store-modules-spinner" size={34} />
        <p>Loading your store modules...</p>
      </div>
    );
  }

  return (
    <div className="store-modules-page">
      <div className="store-modules-container">

        <Link
          to="/shop-owner/dashboard"
          className="store-modules-back"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="store-modules-heading">
          <div>
            <span className="store-modules-eyebrow">
              STORE CONFIGURATION
            </span>

            <h1>Complete Your Store</h1>

            <p>
              Configure the modules available for your store.
              Complete the required modules before publishing.
            </p>
          </div>

          <div className="store-modules-heading-icon">
            <Layers size={29} />
          </div>
        </div>

        {error && (
          <div className="store-modules-alert store-modules-error">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {success && (
          <div className="store-modules-alert store-modules-success">
            <CheckCircle size={19} />
            {success}
          </div>
        )}

        {/* PROGRESS */}

        <div className="store-modules-progress-card">

          <div className="store-modules-progress-top">
            <div>
              <h2>Setup Progress</h2>
              <p>
                {completedRequiredModules.length} of{" "}
                {requiredModules.length} required modules completed
              </p>
            </div>

            <strong>{progress}%</strong>
          </div>

          <div className="store-modules-progress-track">
            <div
              className="store-modules-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="store-modules-progress-footer">
            <span>
              {completedModules.length} total modules completed
            </span>

            <button
              type="button"
              onClick={fetchModules}
              className="store-modules-refresh"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

        </div>

        {/* MODULE LIST */}

        <div className="store-modules-section-heading">
          <div>
            <h2>Available Store Modules</h2>
            <p>
              Manage the modules assigned to your store category.
            </p>
          </div>

          <span className="store-modules-count">
            {modules.length} Modules
          </span>
        </div>

        {modules.length === 0 ? (
          <div className="store-modules-empty">
            <Layers size={42} />
            <h3>No Modules Available</h3>
            <p>
              No active modules have been configured for this store category yet.
              Please contact the administrator.
            </p>
          </div>
        ) : (
          <div className="store-modules-grid">

            {modules.map((module) => (
              <div
                className="store-module-card"
                key={module.id}
              >

                <div className="store-module-card-top">

                  <div className="store-module-icon">
                    <Store size={22} />
                  </div>

                  <span
                    className={`store-module-status ${getStatusClass(
                      module.status
                    )}`}
                  >
                    {getStatusIcon(module.status)}
                    {module.status?.replaceAll("_", " ") || "NOT STARTED"}
                  </span>

                </div>

                <h3>{module.moduleName}</h3>

                <p className="store-module-description">
                  {module.description || "Configure this module for your store."}
                </p>

                <div className="store-module-meta">
                  {module.required ? (
                    <span className="store-module-required">
                      Required Module
                    </span>
                  ) : (
                    <span className="store-module-optional">
                      Optional Module
                    </span>
                  )}
                </div>

                <div className="store-module-card-divider" />

                <label
                  className="store-module-select-label"
                  htmlFor={`module-status-${module.id}`}
                >
                  Module Status
                </label>

                <select
                  id={`module-status-${module.id}`}
                  value={module.status || "NOT_STARTED"}
                  disabled={updatingId === module.id}
                  onChange={(event) =>
                    handleStatusChange(module.id, event.target.value)
                  }
                >
                  {statuses.map((status) => (
                    <option
                      key={status.value}
                      value={status.value}
                    >
                      {status.label}
                    </option>
                  ))}
                </select>

                {updatingId === module.id && (
                  <span className="store-module-updating">
                    <LoaderCircle
                      size={14}
                      className="store-modules-spinner"
                    />
                    Updating...
                  </span>
                )}

              </div>
            ))}

          </div>
        )}

        {/* COMPLETION INFORMATION */}

        <div className="store-modules-next-step">

          <div className="store-modules-next-icon">
            <CheckCircle size={23} />
          </div>

          <div>
            <h3>
              {progress === 100 && requiredModules.length > 0
                ? "Required module statuses completed"
                : "Continue configuring your store"}
            </h3>

            <p>
              {progress === 100 && requiredModules.length > 0
                ? "All required modules are marked completed. The next step is to configure and validate their actual content before publishing."
                : "Complete all required modules to move toward store publication."}
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}

export default StoreModules;
