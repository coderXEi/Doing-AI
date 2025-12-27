'use client';
import { useTranslations } from 'next-intl';

const Dashboard = () => {
  const dashboardFirst = [...Array.from({ length: 4 })];
  const dashboardSecond = [...Array.from({ length: 2 })];

  return (
    <div className="flex flex-1">
      <div className="p-2 md:p-10 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 flex flex-col gap-2 flex-1 w-full h-full">
        <div className="flex gap-2">
          {dashboardFirst.map((v, i) => (
            <div
              key={`first-array${i}`}
              className="h-20 w-full rounded-lg  bg-gray-100 dark:bg-neutral-800 animate-pulse"
            ></div>
          ))}
        </div>
        <div className="flex gap-2 flex-1">
          {dashboardSecond.map((v, i) => (
            <div
              key={`second-array${i}`}
              className="h-full w-full rounded-lg  bg-gray-100 dark:bg-neutral-800 animate-pulse"
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
