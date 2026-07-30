import React, { useState, useEffect } from "react";
import api from "../utils/axiosConfig";
import { toast } from "sonner";
import Card from "../components/Card";
import Pagination from "../components/Pagination";
import { Box, CheckCircle, Wrench, Trash2, Loader2, Clock } from "lucide-react";

const StatusBadge = ({ status, rejectionHistory, userId }) => {
  let className = "px-3 py-1 rounded-full text-xs font-medium border";

  const isRejectedForMe = rejectionHistory?.some(
    (entry) => entry.userId === userId
  );

  if (isRejectedForMe) {
    className +=
      " bg-red-50 border-red-200 text-red-700 dark:bg-red-900/30 dark:border-red-800 dark:text-red-300";
    return <span className={className}>Rejected</span>;
  }

  if (status === "Assigned")
    className +=
      " bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-300";
  else if (status === "Pending") 
    className +=
      " bg-yellow-50 border-yellow-200 text-yellow-700 dark:bg-yellow-900/30 dark:border-yellow-800 dark:text-yellow-300";
  else
    className +=
      " bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300";
    
  return <span className={className}>{status}</span>;
};

const EmployeeDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [myAssets, setMyAssets] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [userName, setUserName] = useState("Employee");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [currentUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return null;

    const user = JSON.parse(storedUser);

    return {
      ...user,
      _id: user._id || user.id,
    };
  });

  useEffect(() => {
    if (!currentUser || !currentUser._id) {
      toast.error("User not logged in properly");
      return;
    }

    const fetchMyAssets = async () => {
      setLoading(true);
      try {
        setUserName(currentUser.name || "Employee");
        const response = await api.get(`/assets/my-assets/${currentUser._id}`, {
          params: { page: currentPage, limit: itemsPerPage },
        });

        const responseData = response.data.data || {};
        const assignedAssets = responseData.assets || [];
        setMyAssets(assignedAssets);
        setTotalItems(responseData.totalItems || 0);
      } catch (error) {
        console.error("Error fetching assets:", error);
        toast.error("Failed to load your assets");
      } finally {
        setLoading(false);
      }
    };

    fetchMyAssets();
  }, [currentPage, currentUser]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= Math.ceil(totalItems / itemsPerPage)) {
      setCurrentPage(newPage);
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentAssets = myAssets.slice(indexOfFirstItem, indexOfLastItem);

  const totalAssets = myAssets.length;
  
  const activeAssets = myAssets.filter(
    (a) => a.status === "Assigned"
  ).length;
  
  const pendingAssets = myAssets.filter(
    (a) => a.status === "Pending"
  ).length;

  const rejectedAssets = myAssets.filter(
    (a) => a.rejectionHistory?.some((entry) => entry.userId === currentUser?._id)
  ).length;

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  if (!currentUser) {
    return (
      <div className="text-center py-10 text-red-500">
        Please log in to view your assigned assets.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Assets</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Welcome back, {userName}! Here are the assets assigned to you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          title="Total Assigned"
          value={totalAssets}
          description="Total assets in your history"
          icon={Box}
          iconColor="text-purple-600"
        />
        <Card
          title="Assigned Assets"
          value={activeAssets}
          description="Currently in your possession"
          icon={CheckCircle}
          iconColor="text-green-600"
        />
        <Card
          title="Rejected Assets"
          value={rejectedAssets}
          description="Requests rejected by manager"
          icon={Trash2}
          iconColor="text-red-600"
        />
        <Card
          title="Pending Assets"
          value={pendingAssets}
          description="Awaiting manager approval"
          icon={Clock}
          iconColor="text-yellow-600"
        />
      </div>
      
      <div className="bg-[--card] rounded-xl border border-[--border] p-6 shadow-sm transition-colors duration-300">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          My Assigned Assets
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
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">
                    Asset Name
                  </th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">
                    Category
                  </th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">
                    Brand
                  </th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">
                    Status
                  </th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">
                    Assigned On
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {currentAssets.map((row) => (
                  <tr
                    key={row._id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 pr-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                      {row.name}
                    </td>
                    <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">
                      {row.category}
                    </td>
                    <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">
                      {row.brand}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge 
                        status={row.status} 
                        rejectionHistory={row.rejectionHistory} 
                        userId={currentUser._id} 
                      />
                    </td>
                    <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">
                      {formatDate(row.createdAt || row.addedOn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-10 text-slate-500">
              No assets assigned to you yet.
            </div>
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

export default EmployeeDashboard;