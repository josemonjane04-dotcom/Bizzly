import React from 'react';

interface MetricsCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  iconTextColor: string;
  iconBgColor: string;
}

const MetricsCard: React.FC<MetricsCardProps> = ({ title, value, icon, iconTextColor, iconBgColor }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4">
      <div className={`p-3 rounded-full ${iconBgColor}`}>
        <div className={iconTextColor}>
          {icon}
        </div>
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-[#333333]">{value}</p>
      </div>
    </div>
  );
};

export default MetricsCard;