interface RecommendationsSectionProps {
  recommendations: string[];
  riskLevel: "low" | "medium" | "high" | "critical";
}

const priorityIcons = {
  high: "🔴",
  medium: "🟡",
  low: "🟢",
};

function getPriority(
  recommendation: string,
  riskLevel: string
): keyof typeof priorityIcons {
  const lowerRec = recommendation.toLowerCase();

  // High priority recommendations
  if (
    lowerRec.includes("avoid") ||
    lowerRec.includes("do not") ||
    lowerRec.includes("report") ||
    riskLevel === "critical"
  ) {
    return "high";
  }

  // Medium priority recommendations
  if (
    lowerRec.includes("verify") ||
    lowerRec.includes("check") ||
    lowerRec.includes("escrow") ||
    lowerRec.includes("request") ||
    riskLevel === "high"
  ) {
    return "medium";
  }

  // Low priority recommendations
  return "low";
}

export default function RecommendationsSection({
  recommendations,
  riskLevel,
}: RecommendationsSectionProps) {
  if (recommendations.length === 0) {
    return null;
  }

  return (
    <div>
      <h3 className="font-semibold mb-3 flex items-center gap-2">
        <span>💡</span>
        Action Recommendations
      </h3>
      <div className="bg-accent bg-opacity-10 p-4 rounded-lg border border-accent border-opacity-30">
        <ul className="space-y-3">
          {recommendations.map((rec, index) => {
            const priority = getPriority(rec, riskLevel);
            const icon = priorityIcons[priority];
            return (
              <li
                key={index}
                className="flex items-start gap-3 bg-base-100 p-3 rounded-lg"
              >
                <span className="text-lg mt-0.5">{icon}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`badge badge-sm ${
                        priority === "high"
                          ? "badge-error"
                          : priority === "medium"
                          ? "badge-warning"
                          : "badge-success"
                      }`}
                    >
                      {priority} priority
                    </span>
                  </div>
                  <p className="text-sm">{rec}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
