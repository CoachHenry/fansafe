interface DetectedFlagsSectionProps {
  flags: string[];
}

const flagCategories: Record<string, { icon: string; color: string }> = {
  urgent: { icon: "⏰", color: "badge-error" },
  payment: { icon: "💰", color: "badge-warning" },
  price: { icon: "💵", color: "badge-warning" },
  seller: { icon: "👤", color: "badge-error" },
  description: { icon: "📝", color: "badge-warning" },
  default: { icon: "🚩", color: "badge-error" },
};

function getCategoryFromFlag(flag: string): keyof typeof flagCategories {
  const lowerFlag = flag.toLowerCase();
  if (lowerFlag.includes("urgent") || lowerFlag.includes("pressure"))
    return "urgent";
  if (
    lowerFlag.includes("payment") ||
    lowerFlag.includes("prepayment") ||
    lowerFlag.includes("선입금")
  )
    return "payment";
  if (lowerFlag.includes("price") || lowerFlag.includes("low"))
    return "price";
  if (
    lowerFlag.includes("seller") ||
    lowerFlag.includes("new") ||
    lowerFlag.includes("unverified")
  )
    return "seller";
  if (lowerFlag.includes("description") || lowerFlag.includes("vague"))
    return "description";
  return "default";
}

export default function DetectedFlagsSection({
  flags,
}: DetectedFlagsSectionProps) {
  if (flags.length === 0) {
    return (
      <div className="alert alert-success">
        <div className="flex items-center gap-2">
          <span>✓</span>
          <span className="font-semibold">No Red Flags Detected</span>
        </div>
        <p className="text-sm">This listing appears clean with no obvious warning signs.</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-semibold mb-3 flex items-center gap-2">
        <span>🚩</span>
        Detected Red Flags
        <span className="badge badge-error badge-sm">{flags.length}</span>
      </h3>
      <div className="bg-error bg-opacity-10 p-4 rounded-lg border border-error border-opacity-30">
        <div className="space-y-2">
          {flags.map((flag, index) => {
            const category = getCategoryFromFlag(flag);
            const config = flagCategories[category];
            return (
              <div
                key={index}
                className="flex items-start gap-3 bg-base-100 p-3 rounded-lg"
              >
                <span className="text-xl">{config.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`badge ${config.color} badge-sm`}>
                      {category}
                    </span>
                  </div>
                  <p className="text-sm font-medium">{flag}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
