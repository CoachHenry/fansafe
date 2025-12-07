import type { FraudAnalysisResponse } from "@/lib/ai/schemas";

interface RiskBadgeProps {
  riskLevel: FraudAnalysisResponse["riskLevel"];
  riskScore: number;
  size?: "sm" | "md" | "lg";
}

const riskConfig = {
  low: {
    color: "badge-success",
    label: "Low Risk",
    icon: "✓",
  },
  medium: {
    color: "badge-warning",
    label: "Medium Risk",
    icon: "⚠",
  },
  high: {
    color: "badge-error",
    label: "High Risk",
    icon: "⚠",
  },
  critical: {
    color: "badge-error",
    label: "Critical Risk",
    icon: "🚨",
  },
} as const;

const sizeClasses = {
  sm: "badge-sm",
  md: "badge-md",
  lg: "badge-lg",
} as const;

export default function RiskBadge({
  riskLevel,
  riskScore,
  size = "md",
}: RiskBadgeProps) {
  const config = riskConfig[riskLevel];
  const sizeClass = sizeClasses[size];

  return (
    <div className="flex items-center gap-2">
      <span className={`badge ${config.color} ${sizeClass} gap-1`}>
        <span>{config.icon}</span>
        <span>{config.label}</span>
      </span>
      <span className="text-sm font-semibold">
        Score: {riskScore}/100
      </span>
    </div>
  );
}
