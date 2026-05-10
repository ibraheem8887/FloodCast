import StatisticsCard from "./StatisticsCard";

export default function OverviewTab({ stats }) {
  return (
    <div className="space-y-8">

      {/* Title */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
          Dashboard Overview
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Quick insights on system activity
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatisticsCard 
          title="Total Users" 
          value={stats.totalUsers} 
          icon="users"
          color="blue"
        />

        <StatisticsCard 
          title="Total Reports" 
          value={stats.totalReports} 
          icon="file-text"
          color="purple"
        />

        <StatisticsCard 
          title="Most Flooded Area" 
          value={stats.mostFloodedArea || 'N/A'} 
          icon="map-pin"
          color="rose"
        />
      </div>
    </div>
  );
}
