import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

const DashboardLayout = () => {
  return (
    <div className="min-h-screen bg-[--background] text-[--foreground] flex font-sans transition-colors duration-300">
      <Sidebar />
      <div className="flex-1 flex flex-col w-full lg:ml-72 min-h-screen overflow-hidden">
        <div className="w-full bg-[--background] pt-4 pl-6 pr-6 pb-4 transition-colors duration-300 lg:pl-6 flex-shrink-0">
          <Navbar />
        </div>

        <main className="flex-1 px-6 pb-6 w-full overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;