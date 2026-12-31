import React from "react";

export default function StatCard({ title, value, icon: Icon, trend }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
        </div>
        {Icon && (
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Icon size={24} />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-sm">
          <span className={`font-medium ${trend > 0 ? "text-green-600" : "text-red-600"}`}>
            {trend > 0 ? "+" : ""}{trend}%
          </span>
          <span className="text-gray-500 ml-2">from last week</span>
        </div>
      )}
    </div>
  );
}
