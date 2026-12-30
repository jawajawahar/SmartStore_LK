import { useEffect, useState } from "react";
import { FaExclamationTriangle, FaTrash, FaShieldAlt, FaTimes, FaSyncAlt, FaLock } from "react-icons/fa";
import API from "../services/api";
import { toast } from "react-toastify";

const DatabaseDangerZone = () => {
  const [collections, setCollections] = useState([]);
  const [preservedUsers, setPreservedUsers] = useState(0);
  const [loading, setLoading] = useState(false);

  // Modal state
  const [modalTarget, setModalTarget] = useState(null); // { key: "all" | collectionKey, label: string, count: number }
  const [confirmText, setConfirmText] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [clearing, setClearing] = useState(false);

  const fetchCounts = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await API.get("/admin/record-counts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCollections(res.data.collections || []);
      setPreservedUsers(res.data.preservedUsers || 0);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch database record counts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCounts();
  }, []);

  const totalRecords = collections.reduce((sum, c) => sum + (c.count || 0), 0);

  const openModal = (target) => {
    setModalTarget(target);
    setConfirmText("");
    setAdminPassword("");
  };

  const closeModal = () => {
    if (clearing) return;
    setModalTarget(null);
    setConfirmText("");
    setAdminPassword("");
  };

  const handleConfirmClear = async (e) => {
    e.preventDefault();
    if (!modalTarget) return;
    if (confirmText !== "DELETE ALL") {
      return toast.error('Please type "DELETE ALL" exactly to confirm.');
    }
    if (!adminPassword) {
      return toast.error("Please enter your admin password.");
    }

    setClearing(true);
    try {
      const token = localStorage.getItem("token");
      const res = await API.post(
        "/admin/clear-records",
        {
          password: adminPassword,
          confirmation: confirmText,
          collections: [modalTarget.key],
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message || "Selected records cleared successfully.");
      setModalTarget(null);
      setConfirmText("");
      setAdminPassword("");
      fetchCounts();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to clear records");
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Warning Banner */}
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0 mt-0.5">
              <FaExclamationTriangle className="text-base" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-rose-500 tracking-tight">Danger Zone — Database Reset</h2>
              <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                Actions here permanently delete records from your connected MongoDB database.
                All <strong className="text-text-main">User &amp; Role accounts</strong> ({preservedUsers} account{preservedUsers !== 1 ? "s" : ""}: Admin, Manager, Cashier) are strictly{" "}
                <strong className="text-emerald-500">preserved</strong> so you never lose access.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchCounts}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-color bg-bg-card px-3.5 py-2 text-xs font-bold text-text-main hover:bg-bg-main transition-colors cursor-pointer shrink-0"
          >
            <FaSyncAlt className={loading ? "animate-spin" : ""} />
            Refresh Counts
          </button>
        </div>

        {/* Clear All Button */}
        <div className="mt-5 pt-5 border-t border-rose-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-text-main">Clear All Business Data</p>
            <p className="text-xs text-text-secondary mt-0.5">
              Removes all {totalRecords.toLocaleString()} records across all tables below while keeping user &amp; role accounts intact.
            </p>
          </div>
          <button
            type="button"
            disabled={loading || totalRecords === 0}
            onClick={() => openModal({ key: "all", label: "ALL Business Records (Keep Users)", count: totalRecords })}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-600/20 transition-all cursor-pointer active:scale-[0.98] shrink-0"
          >
            <FaTrash />
            Clear All Records
          </button>
        </div>
      </div>

      {/* Per-table breakdown */}
      <div className="bg-bg-card border border-border-color rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-border-color flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-text-main">Individual Table Controls</h3>
            <p className="text-[11px] text-text-secondary mt-0.5">
              Clear specific tables independently with password &amp; confirmation protection
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-[10px] font-bold text-emerald-500 uppercase tracking-wider">
            <FaShieldAlt />
            Users Protected ({preservedUsers})
          </span>
        </div>

        <div className="divide-y divide-border-color/60">
          {loading ? (
            <div className="p-8 text-center text-xs text-text-secondary">Loading collection counts...</div>
          ) : (
            collections.map((col) => (
              <div key={col.key} className="flex items-center justify-between px-6 py-3.5 hover:bg-bg-main/40 transition-colors">
                <div>
                  <p className="text-sm font-semibold text-text-main">{col.label}</p>
                  <p className="text-[11px] text-text-secondary">
                    {col.count.toLocaleString()} record{col.count !== 1 ? "s" : ""} currently stored
                  </p>
                </div>
                <button
                  type="button"
                  disabled={col.count === 0}
                  onClick={() => openModal({ key: col.key, label: col.label, count: col.count })}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-600 text-rose-500 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed px-3 py-1.5 text-[11px] font-bold transition-all cursor-pointer"
                >
                  <FaTrash className="text-[10px]" />
                  Clear Table
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Strict Multi-Step Confirmation Modal */}
      {modalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-bg-card p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                  <FaLock />
                </div>
                <div>
                  <h3 className="text-base font-bold text-text-main">Restricted Destructive Action</h3>
                  <p className="text-[11px] text-rose-500 font-semibold">This operation cannot be undone</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={clearing}
                className="text-text-secondary hover:text-text-main p-1 cursor-pointer"
              >
                <FaTimes />
              </button>
            </div>

            <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3.5 text-xs text-text-secondary mb-5">
              You are about to permanently delete{" "}
              <strong className="text-rose-500">{modalTarget.count.toLocaleString()}</strong> record(s) from{" "}
              <strong className="text-text-main">{modalTarget.label}</strong>.
              <div className="mt-1.5 text-emerald-500 font-semibold">
                ✓ Admin, Manager, and Cashier user accounts will NOT be deleted.
              </div>
            </div>

            <form onSubmit={handleConfirmClear} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-text-secondary mb-1.5">
                  1. Type <span className="text-rose-500 font-mono">DELETE ALL</span> to confirm
                </label>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="DELETE ALL"
                  autoComplete="off"
                  className="w-full rounded-xl border border-border-color bg-bg-main px-4 py-2.5 text-sm font-mono text-text-main outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-text-secondary mb-1.5">
                  2. Enter your Admin Password
                </label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-border-color bg-bg-main px-4 py-2.5 text-sm text-text-main outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={clearing}
                  className="flex-1 rounded-xl border border-border-color bg-bg-main hover:bg-border-color/40 py-2.5 text-xs font-bold text-text-secondary transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={clearing || confirmText !== "DELETE ALL" || !adminPassword}
                  className="flex-1 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-600/20 transition-all cursor-pointer"
                >
                  {clearing ? "Clearing..." : "Permanently Clear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatabaseDangerZone;
