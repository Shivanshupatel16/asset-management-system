import React, { useState, useEffect } from "react";
import api from "../utils/axiosConfig";
import { toast } from "sonner";
import Card from "../components/Card";
import Pagination from "../components/Pagination";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Laptop,
  Mouse,
  Headphones,
  Search,
  Plus,
  Pencil,
  Trash2,
  Filter,
  ChevronDown,
  Loader2,
  Box,
  CheckCircle,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { sortedLastIndexBy } from "lodash";

const StatusBadge = ({ status }) => {
  let className = "px-3 py-1 rounded-full text-xs font-medium border";
  if (status === "Assigned")
    className +=
      " bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-300";
  else if (status === "Available")
    className +=
      " bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-300";
  else if (status === "Maintenance")
    className +=
      " bg-orange-50 border-orange-200 text-orange-700 dark:bg-orange-900/30 dark:border-orange-800 dark:text-orange-300";
  else if (status === "Retired")
    className +=
      " bg-red-50 border-red-200 text-red-700 dark:bg-red-900/30 dark:border-red-800 dark:text-red-300";
  else
    className +=
      " bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300";
  return <span className={className}>{status}</span>;
};

const Assets = () => {
  const [assetsData, setAssetsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalItems, setTotalItems] = useState(0);

  const [isAddAssetOpen, setIsAddAssetOpen] = useState(false);
  const [isAssignAssetOpen, setIsAssignAssetOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isEditAssetOpen, setIsEditAssetOpen] = useState(false);

  const [selectedAssetId, setSelectedAssetId] = useState("");
  const [assetToDelete, setAssetToDelete] = useState(null);
  const [editingAsset, setEditingAsset] = useState(null);
  const [employeesList, setEmployeesList] = useState([]);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [formData, setFormData] = useState({
    assignTo: "",
  });
  const [addAssetName, setAddAssetName] = useState("Laptop");

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("All Categories");
  const [filterStatus, setFilterStatus] = useState("All Status");
  const itemsPerPage = 7;

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const response = await api.get("/assets", {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          search: searchQuery,
          category: filterCategory,
          status: filterStatus,
        },
      });

      const responseData = response.data.data || {};
      const fetchedAssets = responseData.assets || [];
      setAssetsData(fetchedAssets);
      setTotalItems(responseData.totalItems || 0);
    } catch (error) {
      console.error("Error fetching assets:", error);
      toast.error("Failed to load assets");
    } finally {
      setLoading(false);
    }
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
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchQuery]);
  
  useEffect(() => {
    fetchAssets();
    fetchEmployees();
  }, [currentPage, debouncedSearch, filterCategory, filterStatus]);

  useEffect(() => {
    if (isAssignAssetOpen) {
      fetchEmployees();
    }
  }, [isAssignAssetOpen]);

  const totalAssets = totalItems;

  const handleAddAsset = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const nextId = `AST-${String(totalItems + 1).padStart(3, "0")}`;

    const newAsset = {
      assetId: nextId,
      name: addAssetName,
      category: formData.get("assetCategory"),
      brand: formData.get("assetBrand"),
      status: "Available",
      price: parseFloat(formData.get("price")),
      purchaseDate: formData.get("purchaseDate") || undefined,
    };

    try {
      await api.post("/assets", newAsset);
      toast.success("Asset added successfully!");
      setIsAddAssetOpen(false);
      fetchAssets();
    } catch (error) {
      console.error("Error adding asset:", error);
      toast.error(error.response?.data?.message || "Failed to add asset");
    }
  };

  const openEditModal = (asset) => {
    setEditingAsset(asset);
    setIsEditAssetOpen(true);
  };

  const handleEditAsset = async (e) => {
    e.preventDefault();
    if (!editingAsset) return;

    const formData = new FormData(e.target);
    const updatedAsset = {
      name: formData.get("assetName"),
      category: formData.get("assetCategory"),
      brand: formData.get("assetBrand"),
      status: formData.get("assetStatus"),
      price: parseFloat(formData.get("price")),
      purchaseDate: formData.get("purchaseDate") || undefined,
    };

    try {
      await api.put(`/assets/${editingAsset._id}`, updatedAsset);
      toast.success("Asset updated successfully!");
      setIsEditAssetOpen(false);
      setEditingAsset(null);
      fetchAssets();
    } catch (error) {
      console.error("Error updating asset:", error);
      toast.error(error.response?.data?.message || "Failed to update asset");
    }
  };

  const confirmDeleteAsset = (id) => {
    setAssetToDelete(id);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteAsset = async () => {
    if (!assetToDelete) return;
    try {
      await api.delete(`/assets/${assetToDelete}`);
      toast.success("Asset deleted successfully");
      setIsDeleteConfirmOpen(false);
      setAssetToDelete(null);
      fetchAssets();
    } catch (error) {
      console.error("Error deleting asset:", error);
      toast.error("Failed to delete asset");
    }
  };

  const handleAssignAsset = async (e) => {
    e.preventDefault();

    const updateData = {
      assignedTo: formData.assignTo, 
      status: "Pending",
    };

    try {
      await api.put(`/assets/${selectedAssetId}`, updateData);
      toast.success("Asset assigned successfully!");
      setIsAssignAssetOpen(false);
      setSelectedAssetId("");
      setFormData((prev) => ({ ...prev, assignTo: "" }));
      fetchAssets();
    } catch (error) {
      console.error("Error assigning asset:", error);
      toast.error(error.response?.data?.message || "Failed to assign asset");
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= Math.ceil(totalItems / itemsPerPage)) {
      setCurrentPage(newPage);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const getEmployeeName = (id) => {
    if (!id) return "-";
    const employee = employeesList.find((emp) => emp._id === id);
    return employee ? employee.name : "Unknown";
  };

  const laptops = assetsData.filter(a => a.name === "Laptop").length;
  const mouse = assetsData.filter(a => a.name === "Mouse").length;
  const headsets = assetsData.filter(a => a.name === "Headset").length;
  const available = assetsData.filter(a => a.status === "Available").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 ">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-slate-900 dark:text-white">
            All Assets
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            View and manage all the assets in your organization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsAddAssetOpen(true)}
            className="flex items-center justify-center gap-2 bg-[#0e7490] hover:bg-[#0b5d75] text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Asset
          </button>
          <button
            onClick={() => setIsAssignAssetOpen(true)}
            className="flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Assign Asset
          </button>
        </div>
      </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <Card
          title="Total Assets"
          value={totalAssets}
          description="All registered"
          icon={Box}
          iconColor="text-purple-600"
        />
        <Card
          title="Laptops"
          value={laptops}
          description="Available & Assigned"
          icon={Laptop}
          iconColor="text-blue-600"
        />
        <Card
          title="Mouse"
          value={mouse}
          description="Available & Assigned"
          icon={Mouse}
          iconColor="text-emerald-600"
        />
        <Card
          title="Headsets"
          value={headsets}
          description="Available & Assigned"
          icon={Headphones}
          iconColor="text-amber-600"
        />
        <Card
          title="Available"
          value={available}
          description="Ready to assign"
          icon={CheckCircle}
          iconColor="text-green-600"
        />
      </div>

      <div className="bg-[--card] rounded-xl border border-[--border] p-6 transition-colors duration-300">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search assets..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 h-10 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-transparent text-[--foreground] focus:outline-none focus:ring-2 focus:ring-[#0e7490] focus:border-transparent"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:flex-none">
              <select
                value={filterCategory}
                onChange={(e) => {
                  setFilterCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full md:w-40 h-10 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 px-3 pr-8 focus:outline-none focus:ring-2 focus:ring-[#0e7490] appearance-none"
              >
                <option>All Categories</option>
                <option>Laptop</option>
                <option>Mouse</option>
                <option>Headset</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative flex-1 md:flex-none">
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full md:w-32 h-10 border border-slate-200 dark:border-slate-700 rounded-md text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 px-3 pr-8 focus:outline-none focus:ring-2 focus:ring-[#0e7490] appearance-none"
              >
                <option>All Status</option>
                <option>Assigned</option>
                <option>Available</option>
                <option>Maintenance</option>
                <option>Retired</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <button className="h-10 w-10 flex items-center justify-center border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-8 h-8 animate-spin text-[#0e7490]" />
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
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
                    Assigned To
                  </th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">
                    Added On
                  </th>
                  <th className="pb-3 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {assetsData.length > 0 ? (
                  assetsData.map((row) => (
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
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">
                        {getEmployeeName(row.assignedTo)}
                      </td>
                      <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">
                        {formatDate(row.createdAt || row.addedOn)}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(row)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => confirmDeleteAsset(row._id)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-slate-500">
                      No assets found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(totalItems / itemsPerPage)}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
          />
        </div>
      </div>

      <Dialog open={isEditAssetOpen} onOpenChange={setIsEditAssetOpen}>
        <DialogContent className="sm:max-w-2xl p-0 border-[--border] shadow-xl">
          <DialogHeader className="px-6 py-4 border-b border-[--border]">
            <DialogTitle className="text-xl font-medium tracking-tight text-[--foreground]">
              Edit Asset
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400">
              Update the details for {editingAsset?.assetId || "this asset"}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEditAsset} className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <Label
                  htmlFor="assetName"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Asset Name *
                </Label>
                <select
                  name="assetName"
                  defaultValue={editingAsset?.name || "Laptop"}
                  className="flex w-full rounded-md border border-slate-200 dark:border-slate-700 bg-[--card] text-[--foreground] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0e7490]"
                >
                  <option value="Laptop">Laptop</option>
                  <option value="Mouse">Mouse</option>
                  <option value="Headset">Headset</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="assetCategory"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Category *
                </Label>
                <Input
                  id="assetCategory"
                  name="assetCategory"
                  defaultValue={editingAsset?.category || ""}
                  placeholder="e.g. Electronics"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="assetBrand"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Brand *
                </Label>
                <Input
                  id="assetBrand"
                  name="assetBrand"
                  defaultValue={editingAsset?.brand || ""}
                  placeholder="e.g. Apple, Dell"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="assetStatus"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Status
                </Label>
                <select
                  name="assetStatus"
                  defaultValue={editingAsset?.status || "Available"}
                  className="flex w-full rounded-md border border-slate-200 dark:border-slate-700 bg-[--card] text-[--foreground] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0e7490]"
                >
                  <option value="Available">Available</option>
                  <option value="Assigned">Assigned</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Retired">Retired</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="price"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Purchase Price ($) *
                </Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  defaultValue={editingAsset?.price || ""}
                  placeholder="1500"
                  required
                />
              </div>
            </div>
            <DialogFooter className="mt-6 border-t border-[--border] pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditAssetOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-[#0e7490] hover:bg-[#0b5d75] text-white"
              >
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isAssignAssetOpen} onOpenChange={setIsAssignAssetOpen}>
        <DialogContent className="sm:max-w-2xl p-0 border-[--border] shadow-xl">
          <DialogHeader className="px-6 py-4 border-b border-[--border]">
            <DialogTitle className="text-xl font-medium tracking-tight text-[--foreground]">
              Assign Asset
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAssignAsset} className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <Label
                  htmlFor="assetId"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Select Asset *
                </Label>
                <Select
                  value={selectedAssetId}
                  onValueChange={(value) => setSelectedAssetId(value)}
                >
                  <SelectTrigger className="w-full border border-slate-200 dark:border-slate-700 bg-[--card] text-[--foreground]">
                    <SelectValue placeholder="Select Asset" />
                  </SelectTrigger>

                  <SelectContent>
                    {assetsData
                      .filter((a) => a.status !== "Assigned")
                      .map((asset) => (
                        <SelectItem key={asset._id} value={asset._id}>
                          {asset.assetId} - {asset.name} ({asset.status})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="assignTo"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Assign To *
                </Label>
                <Select
                  value={formData.assignTo}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      assignTo: value,
                    }))
                  }
                >
                  <SelectTrigger className="w-full border border-slate-200 dark:border-slate-700 bg-[--card] text-[--foreground]">
                    <SelectValue placeholder="Select Employee" />
                  </SelectTrigger>

                  <SelectContent>
                    {employeesList.map((employee) => (
                      <SelectItem key={employee._id} value={employee._id}>
                        {employee.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="mt-6 border-t border-[--border] pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAssignAssetOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-[#0e7490] hover:bg-[#0b5d75] text-white"
              >
                Assign Asset
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-md p-0 border-[--border] shadow-xl">
          <DialogHeader className="px-6 py-5 border-b border-[--border]">
            <DialogTitle className="text-xl font-medium tracking-tight text-red-600 dark:text-red-400">
              Are you absolutely sure?
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 mt-2">
              This action cannot be undone. This will permanently delete the
              asset and remove its data from our servers.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-4">
            <DialogFooter className="flex flex-col sm:flex-row gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteAsset}
                className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white"
              >
                Yes, Delete Asset
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddAssetOpen} onOpenChange={setIsAddAssetOpen}>
        <DialogContent className="sm:max-w-2xl p-0 border-[--border] shadow-xl">
          <DialogHeader className="px-6 py-4 border-b border-[--border]">
            <DialogTitle className="text-xl font-medium tracking-tight text-[--foreground]">
              Add New Asset
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddAsset} className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <Label
                  htmlFor="assetName"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Asset Name *
                </Label>
                <Select
                  value={addAssetName}
                  onValueChange={(value) => setAddAssetName(value)}
                >
                  <SelectTrigger className="w-full bg-[--card] border-[--border] text-[--foreground] focus:ring-2 focus:ring-[#0e7490]">
                    <SelectValue placeholder="Select Asset" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value="Laptop">Laptop</SelectItem>
                    <SelectItem value="Mouse">Mouse</SelectItem>
                    <SelectItem value="Headset">Headset</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="assetCategory"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Category *
                </Label>
                <Input
                  id="assetCategory"
                  name="assetCategory"
                  placeholder="e.g. Electronics"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="assetBrand"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Brand *
                </Label>
                <Input
                  id="assetBrand"
                  name="assetBrand"
                  placeholder="e.g. Apple, Dell"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="purchaseDate"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Purchase Date
                </Label>
                <Input id="purchaseDate" name="purchaseDate" type="date" />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="price"
                  className="text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Purchase Price ($) *
                </Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  placeholder="1500"
                  required
                />
              </div>
            </div>
            <DialogFooter className="mt-6 border-t border-[--border] pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddAssetOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-[#0e7490] hover:bg-[#0b5d75] text-white"
              >
                Save Asset
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Assets;