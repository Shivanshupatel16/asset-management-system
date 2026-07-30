import React from "react";

function Card({ title, value, description, icon: Icon, iconColor }) {
  return (
    <div className="relative flex flex-col bg-[--card] rounded-xl border border-[--border] p-6 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      
      <div className="z-10 flex flex-col gap-1">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        <h3 className="text-3xl font-bold text-[--foreground]">{value}</h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{description}</p>
      </div>

      {Icon && (
        <div className="absolute -right-4 -bottom-4 opacity-10 dark:opacity-20 pointer-events-none">
          <Icon 
            className={`w-32 h-32 ${iconColor || "text-slate-900 dark:text-white"}`} 
            strokeWidth={1} 
          />
        </div>
      )}
      
    </div>
  );
}

export default Card;