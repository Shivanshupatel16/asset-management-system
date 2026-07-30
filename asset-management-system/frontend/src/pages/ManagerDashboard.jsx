import React, { useState, useEffect } from "react";
import api from "../utils/axiosConfig";
import { toast } from "sonner";
import Card from "../components/Card";
import Pagination from "../components/Pagination";
import {
  Box,
  Loader2,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";

const StatusBadge = ({ status }) => {
  let className =
    "px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300";

  if (status === "Assigned")
    className =
      "px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300";
  if (status === "Available")
    className =
      "px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300";
  if (status === "Pending")
    className =
      "px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300";
  if (status === "Maintenance")
    className =
      "px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300";
  if (status === "Retired")
    className =
      "px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";

  return <span className={className}>{status}</span>;
};

const ManagerDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [assetsData, setAssetsData] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [employeesList, setEmployeesList] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees");
      const responseData = response.data.data || {};
      const fetchedEmployees = Array.isArray(responseData)
        ? responseData
        : responseData.employees || [];
      setEmployeesList(fetchedEmployees);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const fetchManagerHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get("/assets", { params: { limit: 100 } });
      const responseData = res.data.data || {};
      const allAssets = responseData.assets || [];

      setStats({
        total: allAssets.length,
        pending: allAssets.filter((a) => a.status === "Pending").length,
        approved: allAssets.filter((a) => a.status === "Assigned").length,
        rejected: allAssets.filter(
          (a) => a.status === "Rejected" || a.rejectionHistory?.length > 0
        ).length,
      });

      const mappedAssets = allAssets.map((asset) => ({
        ...asset,
        isRejected: asset.status === "Rejected" || (asset.rejectionHistory && asset.rejectionHistory.length > 0),
      }));

      mappedAssets.sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));

      setAssetsData(mappedAssets);
      setTotalItems(mappedAssets.length);

    } catch (error) {
      console.error("Error fetching manager history:", error);
      toast.error("Failed to load manager dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagerHistory();
    fetchEmployees();
  }, []);

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const getEmployeeName = (id) => {
    if (!id) return "-";
    const employee = employeesList.find((emp) => emp._id === id);
    return employee ? employee.name : "Unknown";
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= Math.ceil(totalItems / itemsPerPage)) {
      setCurrentPage(newPage);
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentAssets = assetsData.slice(indexOfFirstItem, indexOfLastItem);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Manager Dashboard
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Track your approval and rejection history.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          title="Total Assets"
          value={stats.total}
          description="Assets in the system"
          icon={Box}
          iconColor="text-purple-600"
        />
        <Card
          title="Pending Approvals"
          value={stats.pending}
          description="Awaiting your review"
          icon={Clock}
          iconColor="text-yellow-600"
        />
        <Card
          title="Approved"
          value={stats.approved}
          description="Successfully assigned"
          icon={CheckCircle2}
          iconColor="text-green-600"
        />
        <Card
          title="Rejected"
          value={stats.rejected}
          description="Requests denied"
          icon={XCircle}
          iconColor="text-red-600"
        />
      </div>

      <div className="bg-[--card] rounded-xl border border-[--border] p-6 shadow-sm transition-colors duration-300">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Review History
        </h2>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-8 h-8 animate-spin text-[#0e7490]" />
            </div>
          ) : currentAssets.length > 0 ? (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700">
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Asset Name</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Category</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Brand</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Status</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Assigned To</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {currentAssets.map((row) => (
                  <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 pr-4 text-sm font-medium text-slate-700 dark:text-slate-300">{row.name}</td>
                    <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{row.category}</td>
                    <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{row.brand}</td>
                    <td className="py-3 pr-4">
                      {row.isRejected ? (
                        <span className="px-3 py-1 rounded-full text-xs font-medium border bg-red-50 border-red-200 text-red-700 dark:bg-red-900/30 dark:border-red-800 dark:text-red-300">
                          Rejected
                        </span>
                      ) : (
                        <StatusBadge status={row.status} />
                      )}
                    </td>
                    <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{getEmployeeName(row.assignedTo)}</td>
                    <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{formatDate(row.updatedAt || row.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-10 text-slate-500">No history found.</div>
          )}
        </div>

        {totalItems > itemsPerPage && (
          <div className="mt-4">
            <Pagination
              currentPage={currentPage}
              totalPages={Math.ceil(totalItems / itemsPerPage)}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerDashboard;