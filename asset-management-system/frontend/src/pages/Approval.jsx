import React, { useState, useEffect } from "react";
import api from "../utils/axiosConfig";
import { toast } from "sonner";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const Approval = () => {
  const [pendingAssets, setPendingAssets] = useState([]);
  const [employeesList, setEmployeesList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingAssets = async () => {
    setLoading(true);
    try {
      const response = await api.get("/assets", {
        params: { status: "Pending", limit: 100 }
      });
      const responseData = response.data.data || {};
      setPendingAssets(responseData.assets || []);
    } catch (error) {
      console.error("Error fetching pending assets:", error);
      toast.error("Failed to load approval requests");
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees");
      const responseData = response.data.data || {};
      const data = Array.isArray(responseData) ? responseData : (responseData.employees || []);
      setEmployeesList(data);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  useEffect(() => {
    fetchPendingAssets();
    fetchEmployees();
  }, []);

  const getEmployeeName = (id) => {
    if (!id) return "Unassigned";
    const employee = employeesList.find(emp => emp._id === id);
    return employee ? employee.name : "Unknown Employee";
  };

  const handleApprove = async (assetId) => {
    try {
      await api.put(`/assets/${assetId}/approve`);
      toast.success("Asset approved and assigned!");
      fetchPendingAssets();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to approve asset");
    }
  };

  const handleReject = async (assetId) => {
    try {
      await api.put(`/assets/${assetId}/reject`);
      toast.success("Asset request rejected.");
      fetchPendingAssets();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reject asset");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Asset Approvals</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review and approve asset assignment requests.
        </p>
      </div>

      <div className="bg-[--card] rounded-xl border border-[--border] p-6 shadow-sm transition-colors duration-300">
        {loading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-8 h-8 animate-spin text-[#0e7490]" />
          </div>
        ) : pendingAssets.length === 0 ? (
          <div className="text-center py-10 text-slate-500">
            <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>No pending asset requests.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700">
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Asset Name</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Category</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Brand</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Requested For</th>
                  <th className="pb-3 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {pendingAssets.map((row) => (
                  <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 pr-4 text-sm font-medium text-slate-700 dark:text-slate-300">{row.name}</td>
                    <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{row.category}</td>
                    <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{row.brand}</td>
                    <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{getEmployeeName(row.assignedTo)}</td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          size="sm" 
                          className="bg-emerald-600 hover:bg-emerald-700 text-white h-8 px-3"
                          onClick={() => handleApprove(row._id)}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" /> Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          className="text-red-600 border-red-200 hover:bg-red-50 h-8 px-3"
                          onClick={() => handleReject(row._id)}
                        >
                          <XCircle className="w-4 h-4 mr-1" /> Reject
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Approval;