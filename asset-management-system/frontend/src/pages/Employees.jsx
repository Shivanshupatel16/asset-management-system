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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"; 
import {
  Users,
  UserCheck,
  UserX,
  Building2,
  Search,
  Plus,
  Pencil,
  Trash2,
  Filter,
  ChevronDown,
  Loader2,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const summaryConfig = [
  { id: 1, title: "Total Employees", icon: Users, iconColor: "text-emerald-600" },
  { id: 2, title: "Active Employees", icon: UserCheck, iconColor: "text-blue-600" },
  { id: 3, title: "Departments", icon: Building2, iconColor: "text-purple-600" },
];

const StatusBadge = ({ role }) => {
  let className = "px-3 py-1 rounded-full text-xs font-medium border bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-300";
  return <span className={className}>Active</span>;
};

const Employees = () => {
  const [employeesData, setEmployeesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalItems, setTotalItems] = useState(0);

  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  const [isEditEmployeeOpen, setIsEditEmployeeOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const [editingEmployee, setEditingEmployee] = useState(null);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("All Departments");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterRole, setFilterRole] = useState("All Roles");
  const itemsPerPage = 8;

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const response = await api.get("/employees", {
        params: {
          page: currentPage,
          limit: itemsPerPage,
          search: searchQuery,
          department: filterDepartment,
          role: filterRole,
        }
      });

      const responseData = response.data.data || {};
      const fetchedEmployees = responseData.employees || [];
      setEmployeesData(fetchedEmployees);
      setTotalItems(responseData.totalItems || 0);
    } catch (error) {
      console.error("Error fetching employees:", error);
      toast.error("Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

   useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    fetchEmployees();
  }, [currentPage, debouncedSearch, filterDepartment, filterRole]);

  const totalEmployees = totalItems; 
  const activeEmployees = totalItems;
  const departments = [...new Set(employeesData.map(e => e.department).filter(Boolean))];

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const newEmployee = {
      name: formData.get("fullName"),
      email: formData.get("email"),
      password: "Welcome123", 
      department: formData.get("dept"),
      role: formData.get("role"), 
      phone: formData.get("phone"),
      joiningDate: formData.get("date") || undefined,
    };

    try {
      await api.post("/employees", newEmployee);
      toast.success("Employee added successfully!");
      setIsAddEmployeeOpen(false);
      fetchEmployees();
    } catch (error) {
      console.error("Error adding employee:", error);
      toast.error(error.response?.data?.message || "Failed to add employee");
    }
  };

  const openEditModal = (employee) => {
    setEditingEmployee(employee);
    setIsEditEmployeeOpen(true);
  };

  const handleEditEmployee = async (e) => {
    e.preventDefault();
    if (!editingEmployee) return;

    const formData = new FormData(e.target);
    const updatedEmployee = {
      name: formData.get("fullName"),
      email: formData.get("email"),
      department: formData.get("dept"),
      role: formData.get("role"),
      phone: formData.get("phone"),
      joiningDate: formData.get("date") || undefined,
    };

    try {
      await api.put(`/employees/${editingEmployee._id}`, updatedEmployee);
      toast.success("Employee updated successfully!");
      setIsEditEmployeeOpen(false);
      setEditingEmployee(null);
      fetchEmployees();
    } catch (error) {
      console.error("Error updating employee:", error);
      toast.error(error.response?.data?.message || "Failed to update employee");
    }
  };

  const confirmDeleteEmployee = (id) => {
    setEmployeeToDelete(id);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteEmployee = async () => {
    if (!employeeToDelete) return;
    try {
      await api.delete(`/employees/${employeeToDelete}`);
      toast.success("Employee deleted successfully");
      setIsDeleteConfirmOpen(false);
      setEmployeeToDelete(null);
      fetchEmployees();
    } catch (error) {
      console.error("Error deleting employee:", error);
      toast.error("Failed to delete employee");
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

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-slate-900 dark:text-white">Employees</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage and view all employees in your organization.</p>
        </div>
        <button onClick={() => setIsAddEmployeeOpen(true)} className="flex items-center gap-2 bg-[#0e7490] hover:bg-[#0b5d75] text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" /> Add Employee
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card title="Total Employees" value={totalEmployees} description="All registered" icon={summaryConfig[0].icon} iconColor={summaryConfig[0].iconColor} />
        <Card title="Active Employees" value={activeEmployees} description="Currently active" icon={summaryConfig[1].icon} iconColor={summaryConfig[1].iconColor} />
        <Card title="Departments" value={departments.length} description="Total departments" icon={summaryConfig[2].icon} iconColor={summaryConfig[2].iconColor} />
      </div>

      <div className="bg-[--card] rounded-xl border border-[--border] p-6 transition-colors duration-300">
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search employees..." 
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
              <Select 
                value={filterDepartment} 
                onValueChange={(value) => {
                  setFilterDepartment(value);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-full md:w-40 h-10 bg-[--card] border-[--border] text-[--foreground]">
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="All Departments">All Departments</SelectItem>
                  <SelectItem value="IT Department">IT Department</SelectItem>
                  <SelectItem value="HR Department">HR Department</SelectItem>
                  <SelectItem value="Finance Department">Finance Department</SelectItem>
                  <SelectItem value="Operations Department">Operations Department</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="relative flex-1 md:flex-none">
              <Select 
                value={filterRole} 
                onValueChange={(value) => {
                  setFilterRole(value);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-full md:w-32 h-10 bg-[--card] border-[--border] text-[--foreground]">
                  <SelectValue placeholder="All Roles" />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="All Roles">All Roles</SelectItem>
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="Manager">Manager</SelectItem>
                  <SelectItem value="Employee">Employee</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <button className="h-10 w-10 flex items-center justify-center border border-slate-200 dark:border-slate-700 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-[#0e7490]" /></div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Name</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Email</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Department</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Role</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Status</th>
                  <th className="pb-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight">Joining Date</th>
                  <th className="pb-3 text-xs font-medium text-slate-500 dark:text-slate-400 tracking-tight text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {employeesData.length > 0 ? (
                  employeesData.map((row) => (
                    <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{row.name}</td>
                      <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{row.email}</td>
                      <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{row.department}</td>
                      <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{row.role}</td>
                      <td className="py-3 pr-4"><StatusBadge role={row.role} /></td>
                      <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300">{formatDate(row.joiningDate)}</td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => openEditModal(row)} className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => confirmDeleteEmployee(row._id)} className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="7" className="py-8 text-center text-slate-500">No employees found.</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="mt-4">
          {totalItems > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={Math.ceil(totalItems / itemsPerPage)}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>

      <Dialog open={isAddEmployeeOpen} onOpenChange={setIsAddEmployeeOpen}>
        <DialogContent className="sm:max-w-2xl p-0 border-[--border] shadow-xl">
          <DialogHeader className="px-6 py-4 border-b border-[--border]">
            <DialogTitle className="text-xl font-medium tracking-tight text-[--foreground]">Add New Employee</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddEmployee} className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <Label htmlFor="fullName" className="text-sm font-medium text-slate-600 dark:text-slate-300">Full Name *</Label>
                <Input id="fullName" name="fullName" placeholder="Shivanshu Patel" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium text-slate-600 dark:text-slate-300">Email Address *</Label>
                <Input id="email" name="email" type="email" placeholder="shivanshup@assetra.com" required />
              </div>
              
              <div className="space-y-1.5">
                <Label htmlFor="dept" className="text-sm font-medium text-slate-600 dark:text-slate-300">Department *</Label>
                <div className="w-full">
                  <Select name="dept" defaultValue="IT Department">
                    <SelectTrigger className="w-full bg-[--card] border-[--border] text-[--foreground]">
                      <SelectValue placeholder="Select Department" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectItem value="IT Department">IT Department</SelectItem>
                      <SelectItem value="HR Department">HR Department</SelectItem>
                      <SelectItem value="Finance Department">Finance Department</SelectItem>
                      <SelectItem value="Operations Department">Operations Department</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="role" className="text-sm font-medium text-slate-600 dark:text-slate-300">Role *</Label>
                <div className="w-full">
                  <Select name="role" defaultValue="Employee">
                    <SelectTrigger className="w-full bg-[--card] border-[--border] text-[--foreground]">
                      <SelectValue placeholder="Select Role" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectItem value="Employee">Employee</SelectItem>
                      <SelectItem value="Manager">Manager</SelectItem>
                      <SelectItem value="Admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-sm font-medium text-slate-600 dark:text-slate-300">Phone Number</Label>
                <Input id="phone" name="phone" placeholder="+91 98765 43210" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="date" className="text-sm font-medium text-slate-600 dark:text-slate-300">Joining Date *</Label>
                <Input id="date" name="date" type="date" required />
              </div>
            </div>
            <DialogFooter className="mt-6 border-t border-[--border] pt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddEmployeeOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-[#0e7490] hover:bg-[#0b5d75] text-white">Save Employee</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditEmployeeOpen} onOpenChange={setIsEditEmployeeOpen}>
        <DialogContent className="sm:max-w-2xl p-0 border-[--border] shadow-xl">
          <DialogHeader className="px-6 py-4 border-b border-[--border]">
            <DialogTitle className="text-xl font-medium tracking-tight text-[--foreground]">Edit Employee</DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400">
              Update the details for {editingEmployee?.name || "this employee"}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditEmployee} className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <Label htmlFor="fullName" className="text-sm font-medium text-slate-600 dark:text-slate-300">Full Name *</Label>
                <Input id="fullName" name="fullName" defaultValue={editingEmployee?.name || ""} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium text-slate-600 dark:text-slate-300">Email Address *</Label>
                <Input id="email" name="email" type="email" defaultValue={editingEmployee?.email || ""} required />
              </div>
              
              <div className="space-y-1.5">
                <Label htmlFor="dept" className="text-sm font-medium text-slate-600 dark:text-slate-300">Department *</Label>
                <div className="w-full">
                  <Select name="dept" defaultValue={editingEmployee?.department || "IT Department"}>
                    <SelectTrigger className="w-full bg-[--card] border-[--border] text-[--foreground]">
                      <SelectValue placeholder="Select Department" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectItem value="IT Department">IT Department</SelectItem>
                      <SelectItem value="HR Department">HR Department</SelectItem>
                      <SelectItem value="Finance Department">Finance Department</SelectItem>
                      <SelectItem value="Operations Department">Operations Department</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="role" className="text-sm font-medium text-slate-600 dark:text-slate-300">Role *</Label>
                <div className="w-full">
                  <Select name="role" defaultValue={editingEmployee?.role || "Employee"}>
                    <SelectTrigger className="w-full bg-[--card] border-[--border] text-[--foreground]">
                      <SelectValue placeholder="Select Role" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectItem value="Employee">Employee</SelectItem>
                      <SelectItem value="Manager">Manager</SelectItem>
                      <SelectItem value="Admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-sm font-medium text-slate-600 dark:text-slate-300">Phone Number</Label>
                <Input id="phone" name="phone" defaultValue={editingEmployee?.phone || ""} />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="date" className="text-sm font-medium text-slate-600 dark:text-slate-300">Joining Date *</Label>
                <Input id="date" name="date" type="date" defaultValue={editingEmployee?.joinDate ? editingEmployee.joinDate.split('T')[0] : ""} required />
              </div>
            </div>
            <DialogFooter className="mt-6 border-t border-[--border] pt-4">
              <Button type="button" variant="outline" onClick={() => setIsEditEmployeeOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-[#0e7490] hover:bg-[#0b5d75] text-white">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-md p-0 border-[--border] shadow-xl">
          <DialogHeader className="px-6 py-5 border-b border-[--border]">
            <DialogTitle className="text-xl font-medium tracking-tight text-red-600 dark:text-red-400">Are you absolutely sure?</DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 mt-2">
              This action cannot be undone. This will permanently delete the employee record and remove their data from our servers.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-4">
            <DialogFooter className="flex flex-col sm:flex-row gap-3">
              <Button type="button" variant="outline" onClick={() => setIsDeleteConfirmOpen(false)} className="w-full sm:w-auto">Cancel</Button>
              <Button type="button" variant="destructive" onClick={handleDeleteEmployee} className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white">Yes, Delete Employee</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default Employees;