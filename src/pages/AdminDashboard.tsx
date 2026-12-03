import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Inbox,
  CheckCircle2,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { supabaseClient } from "../lib/supabase";

type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  service: string;
  message: string;
  status: "New" | "Contacted" | "Completed";
  created_at: string;
};

type Stats = {
  total: number;
  new: number;
  contacted: number;
  completed: number;
};

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/admin`;

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    total: 0,
    new: 0,
    contacted: 0,
    completed: 0,
  });
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [actionId, setActionId] = useState("");

  const limit = 10;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  async function getToken() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
      window.location.href = "/admin";
      throw new Error("Session expired. Please sign in again.");
    }

    return data.session.access_token;
  }

  async function apiRequest(path: string, options: RequestInit = {}) {
    const token = await getToken();

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Request failed.");
    }

    return result;
  }

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [statsResult, enquiryResult] = await Promise.all([
        apiRequest("/stats"),
        apiRequest(`/enquiries?page=${page}&limit=${limit}`),
      ]);

      setStats(statsResult.stats);
      setEnquiries(enquiryResult.enquiries || []);
      setTotal(enquiryResult.pagination?.total || 0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [page]);

  async function updateStatus(id: string, status: Enquiry["status"]) {
    setActionId(id);
    setError("");

    try {
      await apiRequest(`/enquiries/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      await loadDashboard();

      if (selected?.id === id) {
        setSelected({ ...selected, status });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed.");
    } finally {
      setActionId("");
    }
  }

  async function deleteEnquiry(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this enquiry?"
    );

    if (!confirmed) return;

    setActionId(id);
    setError("");

    try {
      await apiRequest(`/enquiries/${id}`, { method: "DELETE" });

      if (selected?.id === id) setSelected(null);

      if (enquiries.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await loadDashboard();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setActionId("");
    }
  }

  async function handleLogout() {
    await supabaseClient.auth.signOut();
    window.location.href = "/admin";
  }

  const filteredEnquiries = enquiries.filter((item) => {
    const matchesSearch = [
      item.name,
      item.email,
      item.phone || "",
      item.service,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter = filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const cards = [
    {
      label: "Total Enquiries",
      value: stats.total,
      icon: <Inbox />,
      className: "total",
    },
    {
      label: "New Enquiries",
      value: stats.new,
      icon: <Users />,
      className: "new",
    },
    {
      label: "Contacted",
      value: stats.contacted,
      icon: <RefreshCw />,
      className: "contacted",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: <CheckCircle2 />,
      className: "completed",
    },
  ];

  return (
    <main className="admin-dashboard-page">
      <aside className="admin-sidebar">
        <a href="/" className="admin-dashboard-brand">
          <span className="brand-mark">W</span>
          <span>WECIRA<span className="brand-dot">.</span></span>
        </a>

        <div className="admin-sidebar-label">WORKSPACE</div>

        <a href="/admin/dashboard" className="admin-sidebar-link active">
          <LayoutDashboard size={19} />
          Dashboard
        </a>

        <div className="admin-sidebar-bottom">
          <div className="admin-user">
            <div className="admin-user-avatar">W</div>
            <div>
              <strong>Administrator</strong>
              <span>WECIRA Studio</span>
            </div>
          </div>

          <button className="admin-logout" onClick={handleLogout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <section className="admin-dashboard-main">
        <header className="admin-dashboard-topbar">
          <div>
            <span className="admin-dashboard-eyebrow">WECIRA / WORKSPACE</span>
            <h1>Dashboard</h1>
            <p>Manage your customer enquiries and project requests.</p>
          </div>

          <button
            className="admin-refresh-button"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        {error && (
          <div className="admin-dashboard-error" role="alert">
            {error}
          </div>
        )}

        <div className="admin-stats-grid">
          {cards.map((card) => (
            <article className="admin-stat-card" key={card.label}>
              <div className={`admin-stat-icon ${card.className}`}>
                {card.icon}
              </div>
              <span>{card.label}</span>
              <strong>{loading ? "—" : card.value}</strong>
            </article>
          ))}
        </div>

        <section className="admin-enquiries-section">
          <div className="admin-enquiries-heading">
            <div>
              <span className="admin-dashboard-eyebrow">CUSTOMER MANAGEMENT</span>
              <h2>Recent Enquiries</h2>
              <p>View and manage all your incoming project requests.</p>
            </div>
            <span className="admin-record-count">{total} Records</span>
          </div>

          <div className="admin-table-toolbar">
            <div className="admin-search">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search enquiries..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              className="admin-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-enquiries-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="admin-table-message">
                      Loading enquiries...
                    </td>
                  </tr>
                ) : filteredEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="admin-table-message">
                      No enquiries found.
                    </td>
                  </tr>
                ) : (
                  filteredEnquiries.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="admin-customer-cell">
                          <strong>{item.name}</strong>
                          <span>{item.email}</span>
                        </div>
                      </td>
                      <td>{item.service}</td>
                      <td>
                        {new Date(item.created_at).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td>
                        <select
                          className={`admin-status-select ${item.status.toLowerCase()}`}
                          value={item.status}
                          disabled={actionId === item.id}
                          onChange={(event) =>
                            updateStatus(
                              item.id,
                              event.target.value as Enquiry["status"]
                            )
                          }
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            className="admin-view-button"
                            title="View enquiry"
                            onClick={() => setSelected(item)}
                          >
                            <ExternalLink size={17} />
                          </button>
                          <button
                            className="admin-delete-button"
                            title="Delete enquiry"
                            disabled={actionId === item.id}
                            onClick={() => deleteEnquiry(item.id)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="admin-pagination">
            <span>
              Page {page} of {totalPages}
            </span>
            <div>
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1 || loading}
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || loading}
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>
      </section>

      {selected && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <section
            className="admin-enquiry-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="admin-modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close"
            >
              ×
            </button>

            <span className="admin-dashboard-eyebrow">ENQUIRY DETAILS</span>
            <h2 id="admin-modal-title">{selected.name}</h2>

            <div className="admin-modal-details">
              <div><span>Email</span><strong>{selected.email}</strong></div>
              <div><span>Phone</span><strong>{selected.phone || "Not provided"}</strong></div>
              <div><span>Service</span><strong>{selected.service}</strong></div>
              <div><span>Date</span><strong>{new Date(selected.created_at).toLocaleString("en-IN")}</strong></div>
              <div><span>Status</span><strong>{selected.status}</strong></div>
              <div className="admin-modal-message">
                <span>Project message</span>
                <p>{selected.message}</p>
              </div>
            </div>

            <button
              className="admin-modal-done"
              onClick={() => setSelected(null)}
            >
              Close details
            </button>
          </section>
        </div>
      )}
    </main>
  );
}

