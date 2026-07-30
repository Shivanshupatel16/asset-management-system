import React, { useState, useEffect } from "react";
import Card from "../components/Card";
import Pagination from "../components/Pagination";
import api from "../utils/axiosConfig"; 
import { toast } from "sonner";
import { 
  Box, 
  CheckCircle, 
  Wrench, 
  Trash2, 
  DollarSign, 
  ChevronRight,
  Loader2,
  Calendar,
  Download,
  ChevronDown
} from "lucide-react";

const DonutChart = ({ data, total }) => {
  if (data.length === 0 || total === 0) {
    return <div className="py-8 text-center text-slate-500 text-sm">No asset data available</div>;
  }

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  let currentOffset = 0;

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-6 sm:gap-8 py-2 w-full">
      
      <div className="relative w-36 h-36 sm:w-40 sm:h-40 md:w-44 md:h-44 flex-shrink-0">
        <div className="absolute inset-0 rounded-full bg-slate-100 dark:bg-slate-800/50"></div>
        
        <svg viewBox="0 0 140 140" className="relative w-full h-full -rotate-90 transform z-10">
          {data.map((item, index) => {
            const segmentLength = (item.value / total) * circumference;
            const dashArray = `${segmentLength} ${circumference - segmentLength}`;
            const dashOffset = -currentOffset;
            currentOffset += segmentLength;

            return (
              <circle
                key={index}
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth="30"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            );
          })}
          <circle cx="70" cy="70" r="32" fill="white" className="dark:fill-[--card]" />
        </svg>
      </div>

      <div className="flex flex-col gap-2 w-full max-w-[200px] sm:max-w-[240px]">
        {data.map((item) => (
          <div key={item.label} className="flex items-center justify-between text-sm w-full">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></span>
              <span className="text-slate-600 dark:text-slate-400 whitespace-nowrap">{item.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-900 dark:text-white font-medium">{item.value}</span>
              <span className="text-slate-400 dark:text-slate-500 text-xs">
                ({total > 0 ? Math.round((item.value / total) * 100) : 0}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Analytics = () => {
  const [assetsData, setAssetsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catPage, setCatPage] = useState(1);
  const [totalAsset, setTotalAssets] = useState(0);
  const catItemsPerPage = 3;

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const response = await api.get("/assets", {
          params: {
            limit: 1000,
            page: 1, 
          }
        });
        
        const responseData = response.data.data || {};
        const fetchedAssets = Array.isArray(responseData) ? responseData : (responseData.assets || []);
        setAssetsData(fetchedAssets);
        setTotalAssets(responseData.totalItems || fetchedAssets.length);
        
      } catch (error) {
        console.error("Error fetching assets:", error);
        toast.error("Failed to load analytics data");
      } finally {
        setLoading(false);
      }
    };
    fetchAssets();
  }, []);

  const totalAssets = assetsData.length;
  
  const activeAssets = assetsData.filter(a => 
    a.status === "Available" || a.status === "Assigned" || a.status === "Active"
  ).length;
  
  const maintenanceAssets = assetsData.filter(a => a.status === "Maintenance").length;
  const retiredAssets = assetsData.filter(a => a.status === "Retired").length;
  
  const totalValue = assetsData.reduce((sum, asset) => sum + (asset.price || 0), 0);
  const laptops = assetsData.filter(a => a.name === "Laptop");
  const mouse = assetsData.filter(a => a.name === "Mouse");
  const headsets = assetsData.filter(a => a.name === "Headset");

  const categoryData = [
    { 
      category: "Laptops", 
      active: laptops.filter(a => a.status === "Available" || a.status === "Assigned" || a.status === "Active").length, 
      maintenance: laptops.filter(a => a.status === "Maintenance").length, 
      retired: laptops.filter(a => a.status === "Retired").length 
    },
    { 
      category: "Mouse", 
      active: mouse.filter(a => a.status === "Available" || a.status === "Assigned" || a.status === "Active").length, 
      maintenance: mouse.filter(a => a.status === "Maintenance").length, 
      retired: mouse.filter(a => a.status === "Retired").length 
    },
    { 
      category: "Headsets", 
      active: headsets.filter(a => a.status === "Available" || a.status === "Assigned" || a.status === "Active").length, 
      maintenance: headsets.filter(a => a.status === "Maintenance").length, 
      retired: headsets.filter(a => a.status === "Retired").length 
    },
  ].filter(row => row.active > 0 || row.maintenance > 0 || row.retired > 0);

  const chartData = [
    { label: "Laptops", value: laptops.length, color: "#8b5cf6" },
    { label: "Mouse", value: mouse.length, color: "#10b981" },
    { label: "Headsets", value: headsets.length, color: "#3b82f6" },
  ].filter(item => item.value > 0);

  const statsData = [
    { id: 1, title: "Total Assets", value: totalAssets, description: "All registered assets", icon: Box, iconColor: "text-purple-600" },
    { id: 2, title: "Active Assets", value: activeAssets, description: "Currently in use", icon: CheckCircle, iconColor: "text-emerald-600" },
    { id: 3, title: "Under Maintenance", value: maintenanceAssets, description: "In maintenance", icon: Wrench, iconColor: "text-blue-600" },
    { id: 4, title: "Retired Assets", value: retiredAssets, description: "Not in use", icon: Trash2, iconColor: "text-red-600" },
    { id: 5, title: "Total Asset Value", value: `$${totalValue.toLocaleString()}`, description: "Estimated total value", icon: DollarSign, iconColor: "text-amber-600" },
  ];

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= Math.ceil(categoryData.length / catItemsPerPage)) {
      setCatPage(newPage);
    }
  };

  const indexOfLastItem = catPage * catItemsPerPage;
  const indexOfFirstItem = indexOfLastItem - catItemsPerPage;
  const currentCategories = categoryData.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="space-y-6 sm:space-y-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track, analyze and visualize your Laptops, Mouse, and Headsets.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {loading ? (
          <div className="col-span-full flex items-center justify-center py-6">
            <Loader2 className="w-8 h-8 animate-spin text-[#0e7490]" />
          </div>
        ) : (
          statsData.map((stat) => (
            <Card
              key={stat.id}
              title={stat.title}
              value={stat.value}
              description={stat.description}
              icon={stat.icon}
              iconColor={stat.iconColor}
            />
          ))
        )}
      </div>

      {!loading && categoryData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <div className="bg-[--card] rounded-xl border border-[--border] p-4 sm:p-6 shadow-sm flex flex-col transition-colors duration-300">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Asset Status Overview</h3>
            </div>
            <DonutChart data={chartData} total={totalAssets} />
          </div>

          <div className="bg-[--card] rounded-xl border border-[--border] p-4 sm:p-6 shadow-sm flex flex-col transition-colors duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Assets by Category</h3>
            </div>
            
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left min-w-[400px]">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-700">
                    <th className="pb-3 pr-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Category</th>
                    <th className="pb-3 pr-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase text-center">Active</th>
                    <th className="pb-3 pr-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase text-center">Under Maintenance</th>
                    <th className="pb-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase text-center">Retired</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {currentCategories.map((row, index) => (
                    <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 pr-4 text-sm font-medium text-slate-700 dark:text-slate-300">{row.category}</td>
                      <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300 text-center">{row.active}</td>
                      <td className="py-3 pr-4 text-sm text-slate-700 dark:text-slate-300 text-center">{row.maintenance}</td>
                      <td className="py-3 text-sm text-slate-700 dark:text-slate-300 text-center">{row.retired}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="mt-4">
              {categoryData.length > catItemsPerPage && (
                <Pagination 
                  currentPage={catPage}
                  totalPages={Math.ceil(categoryData.length / catItemsPerPage)}
                  totalItems={categoryData.length}
                  itemsPerPage={catItemsPerPage}
                  onPageChange={handlePageChange}
                />
              )}
            </div>
          </div>

        </div>
      )}
      
      {!loading && categoryData.length === 0 && (
        <div className="text-center py-10 text-slate-500">
          No asset data available to display analytics.
        </div>
      )}
    </div>
  );
};

export default Analytics;