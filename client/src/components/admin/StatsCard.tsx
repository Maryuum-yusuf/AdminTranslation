interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative";
  icon: React.ReactNode;
  bgColor: string;
}

export default function StatsCard({ title, value, change, changeType, icon, bgColor }: StatsCardProps) {
  return (
    <div className="stats-card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${bgColor}`}>
          {icon}
        </div>
      </div>
      <div className="mt-4 flex items-center">
        <span className={`text-sm font-medium ${
          changeType === "positive" ? "text-green-600" : "text-red-600"
        }`}>
          {change}
        </span>
        <span className="text-muted-foreground text-sm ml-2">from last month</span>
      </div>
    </div>
  );
}
