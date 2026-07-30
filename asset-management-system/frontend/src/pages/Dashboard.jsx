import React, { useState, useEffect } from "react";
import api from "../utils/axiosConfig";
import { toast } from "sonner";
import Card from "../components/Card";
import Pagination from "../components/Pagination";
import {
  Box,
  CheckCircle,
  Wrench,
  Trash2,
  ChevronRight,
  Loader2,
} from "lucide-react";

const StatusBadge = ({ status }) => {
  let className =
    "px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300";

  if (status === "Active" || status === "Assigned")
    className =
      "px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300";
  if (status === "Under Maintenance" || status === "Maintenance")
    className =
      "px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300";
  if (status === "Retired")
    className =
      "px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";

  return <span className={className}>{status}</span>;
};

function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [assetsData, setAssetsData] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [employeesList, setEmployeesList] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    maintenance: 0,
    retired: 0,
  });

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await api.get("/assets", {
        params: {
          page: currentPage,
          limit: itemsPerPage,
        },
      });

      const responseData = response.data.data || {};
      const fetchedAssets = responseData.assets || [];
      setAssetsData(fetchedAssets);
      setTotalItems(responseData.totalItems || 0);
      
      const allAssetsResponse = await api.get("/assets", {
        params: { limit: 1000 },
      });
      const allAssetsResponseData = allAssetsResponse.data.data || {};
      const allAssets = allAssetsResponseData.assets || [];

      const total = allAssets.length;
      const active = allAssets.filter(
        (a) => a.status === "Assigned" || a.status === "Active",
      ).length;
      const maintenance = allAssets.filter(
        (a) => a.status === "Maintenance" || a.status === "Under Maintenance",
      ).length;
      const retired = allAssets.filter((a) => a.status === "Retired").length;

      setStats({ total, active, maintenance, retired });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [currentPage]);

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

  const statsData = [
    {
      id: 1,
      title: "Total Assets",
      value: stats.total,
      description: "All registered assets",
      icon: Box,
      iconColor: "text-emerald-600",
    },
    {
      id: 2,
      title: "Active Assets",
      value: stats.active,
      description: "Currently in use",
      icon: CheckCircle,
      iconColor: "text-blue-600",
    },
    {
      id: 3,
      title: "Under Maintenance",
      value: stats.maintenance,
      description: "In maintenance",
      icon: Wrench,
      iconColor: "text-amber-600",
    },
    {
      id: 4,
      title: "Retired Assets",
      value: stats.retired,
      description: "Not in use",
      icon: Trash2,
      iconColor: "text-red-600",
    },
  ];

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString();
  };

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
      toast.error("Failed to load employees list");
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Welcome back, {user?.name || "User"}!
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Here's an overview of your assets and their recent activity.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat) => (
          <Card
            key={stat.id}
            title={stat.title}
            value={stat.value}
            description={stat.description}
            icon={stat.icon}
            iconColor={stat.iconColor}
          />
        ))}
      </div>

      <div className="bg-[--card] rounded-xl border border-[--border] p-6 shadow-sm transition-colors duration-300">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Latest History of Assets
          </h2>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-8 h-8 animate-spin text-[#0e7490]" />
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700">
                  <th className="pb-3 pr-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Asset ID
                  </th>
                  <th className="pb-3 pr-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Asset Name
                  </th>
                  <th className="pb-3 pr-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="pb-3 pr-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="pb-3 pr-6 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="pb-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Date & Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {assetsData.length > 0 ? (
                  assetsData.map((row) => (
                    <tr
                      key={row._id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-4 pr-6 text-sm text-slate-700 dark:text-slate-300 font-medium">
                        {row.assetId || row._id}
                      </td>
                      <td className="py-4 pr-6 text-sm text-slate-700 dark:text-slate-300">
                        {row.name}
                      </td>
                      <td className="py-4 pr-6 text-sm text-slate-700 dark:text-slate-300">
                        {row.category}
                      </td>
                      <td className="py-4 pr-6">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="py-4 pr-6 text-sm text-slate-700 dark:text-slate-300">
                        {row.status === "Assigned"
                          ? `Assigned to ${getEmployeeName(row.assignedTo) || "User"}`
                          : row.status === "Maintenance"
                            ? "Maintenance Scheduled"
                            : "Location Updated"}
                      </td>
                      <td className="py-4 text-sm text-slate-700 dark:text-slate-300">
                        {formatDate(row.createdAt || row.addedOn)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-500">
                      No assets found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {!loading && (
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
}

export default Dashboard;