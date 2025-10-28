
import React from 'react';

interface CardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  color: 'blue' | 'orange' | 'red' | 'green';
}

const colorClasses = {
  blue: 'bg-blue-100 text-blue-600',
  orange: 'bg-orange-100 text-orange-600',
  red: 'bg-red-100 text-red-600',
  green: 'bg-green-100 text-green-600',
};

export const Card: React.FC<CardProps> = ({ title, value, icon: Icon, color }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
      <div className={`p-3 rounded-full ${colorClasses[color]}`}>
        <Icon className="h-8 w-8" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
};
