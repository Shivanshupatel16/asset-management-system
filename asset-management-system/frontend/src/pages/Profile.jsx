import React, { useState, useEffect } from "react";
import { Pencil, Loader2 } from "lucide-react";
import api from "../utils/axiosConfig";
import { toast } from "sonner";

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    role: "",
    department: "",
    phone: "",
    joiningDate: "",
    id: "", 
  });

  useEffect(() => {
    const fetchProfileFromAPI = async () => {
      const storedUser = localStorage.getItem("user");
      
      if (!storedUser) {
        setIsLoadingProfile(false);
        return;
      }

      try {
        const parsed = JSON.parse(storedUser);
        const userId = parsed._id || parsed.id || "";
        
        if (!userId) {
          setIsLoadingProfile(false);
          return;
        }
        
        const response = await api.get(`/employees/${userId}`);
        const data = response.data.data?.employee || response.data.data || {}; 

        let formattedDate = "";
        if (data.joiningDate) {
          if (typeof data.joiningDate === 'string' && data.joiningDate.includes('T')) {
            formattedDate = data.joiningDate.split("T")[0];
          } else {
            formattedDate = new Date(data.joiningDate).toISOString().split("T")[0];
          }
        }

        setUserData({
          name: data.name || "",
          email: data.email || "",
          role: data.role || "",
          department: data.department || "",
          phone: data.phone || "",
          joiningDate: formattedDate || "",
          id: userId, 
        });

      } catch (error) {
        console.error("Error fetching profile from API:", error);
        toast.error("Failed to load profile data from server.");
      } finally {
        setIsLoadingProfile(false);
      }
    };

    fetchProfileFromAPI();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!userData.id) {
      toast.error("User ID missing. Please log out and log in again.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: userData.name,
        role: userData.role,
        department: userData.department,
        phone: userData.phone,
      };
      
      const response = await api.put(`/employees/${userData.id}`, payload);

      setUserData((prev) => ({
        ...prev,
        ...payload,
      }));

      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        localStorage.setItem(
          "user",
          JSON.stringify({
            ...parsed,
            ...payload,
          })
        );
      }

      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  if (isLoadingProfile) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#0e7490] mx-auto mb-2" />
          <p className="text-sm text-slate-500">Loading profile from server...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          My Profile
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          View and manage your personal information and account settings.
        </p>
      </div>

      <div className="bg-[--card] rounded-xl border border-[--border] p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center gap-6 transition-colors duration-300">
        <div className="flex-shrink-0">
          <div className="h-24 w-24 rounded-full bg-[#0e7490] flex items-center justify-center text-white text-4xl font-bold shadow-sm">
            {userData.name?.charAt(0) || "U"}
          </div>
        </div>

        <div className="flex-1 space-y-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {userData.name || "User"}
            </h2>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              <span className="text-sm text-slate-600 dark:text-slate-400">
                {userData.role || "Employee"}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                {userData.role || "Employee"}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {userData.email}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-[--card] rounded-xl border border-[--border] p-6 shadow-sm transition-colors duration-300">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Personal Information
          </h3>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-2 px-4 py-2 border border-emerald-600 text-emerald-600 rounded-lg text-sm font-medium hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
          >
            <Pencil className="w-4 h-4" />
            {isEditing ? "Cancel Edit" : "Edit Profile"}
          </button>
        </div>

        <form onSubmit={handleUpdateProfile}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                value={userData.name}
                onChange={(e) =>
                  setUserData({ ...userData, name: e.target.value })
                }
                disabled={!isEditing}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#0e7490] focus:border-transparent transition-colors ${
                  !isEditing
                    ? "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-400 cursor-not-allowed"
                    : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-[--foreground]"
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Role
              </label>
              <select
                value={userData.role}
                onChange={(e) =>
                  setUserData({ ...userData, role: e.target.value })
                }
                disabled={!isEditing}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#0e7490] focus:border-transparent transition-colors ${
                  !isEditing
                    ? "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-400 cursor-not-allowed"
                    : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-[--foreground]"
                }`}
              >
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Employee">Employee</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                value={userData.email}
                disabled={true}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-400 cursor-not-allowed"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Email cannot be changed.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Department
              </label>
              <select
                value={userData.department}
                onChange={(e) =>
                  setUserData({ ...userData, department: e.target.value })
                }
                disabled={!isEditing}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#0e7490] focus:border-transparent transition-colors ${
                  !isEditing
                    ? "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-400 cursor-not-allowed"
                    : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-[--foreground]"
                }`}
              >
                <option value="IT Department">IT Department</option>
                <option value="HR Department">HR Department</option>
                <option value="Finance Department">Finance Department</option>
                <option value="Operations Department">
                  Operations Department
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Phone Number
              </label>
              <input
                type="text"
                value={userData.phone}
                onChange={(e) =>
                  setUserData({ ...userData, phone: e.target.value })
                }
                disabled={!isEditing}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#0e7490] focus:border-transparent transition-colors ${
                  !isEditing
                    ? "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-400 cursor-not-allowed"
                    : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-[--foreground]"
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Joining Date
              </label>
              <input
                type="text"
                value={userData.joiningDate || ""}
                disabled={true}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-400 cursor-not-allowed"
              />
            </div>
          </div>

          {isEditing && (
            <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-700">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-[#0e7490] hover:bg-[#0b5d75] text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors min-w-[120px]"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Profile;