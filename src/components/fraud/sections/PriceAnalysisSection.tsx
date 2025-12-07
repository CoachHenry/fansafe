import type { FraudAnalysisResponse } from "@/lib/ai/schemas";

interface PriceAnalysisSectionProps {
  analysis: FraudAnalysisResponse["priceAnalysis"];
}

export default function PriceAnalysisSection({
  analysis,
}: PriceAnalysisSectionProps) {
  const getDeviationColor = (deviation: number) => {
    if (deviation < -20) return "text-error";
    if (deviation > 20) return "text-warning";
    return "text-success";
  };

  const getProgressColor = (deviation: number) => {
    if (deviation < -20) return "progress-error";
    if (deviation > 20) return "progress-warning";
    return "progress-success";
  };

  // Convert deviation to progress value (0-100)
  const progressValue = Math.min(100, Math.max(0, 50 + analysis.deviation));

  return (
    <div>
      <h3 className="font-semibold mb-3 flex items-center gap-2">
        <span>💰</span>
        Price Analysis
      </h3>
      <div className="bg-base-200 p-4 rounded-lg space-y-4">
        {/* Status Badge */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Status:</span>
          <span
            className={`badge ${
              analysis.isSuspicious ? "badge-warning" : "badge-success"
            }`}
          >
            {analysis.isSuspicious ? "Suspicious" : "Fair"}
          </span>
        </div>

        {/* Summary */}
        <p className="text-sm">{analysis.summary}</p>

        {/* Deviation Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Price Deviation</span>
            <span className={`font-bold ${getDeviationColor(analysis.deviation)}`}>
              {analysis.deviation > 0 ? "+" : ""}
              {analysis.deviation}%
            </span>
          </div>
          <progress
            className={`progress ${getProgressColor(analysis.deviation)} w-full`}
            value={progressValue}
            max="100"
          />
          <div className="flex justify-between text-xs opacity-60">
            <span>Much Lower</span>
            <span>Market Average</span>
            <span>Much Higher</span>
          </div>
        </div>

        {/* Market Comparison */}
        <div className="alert alert-info">
          <div>
            <span className="text-sm font-medium">Market Comparison:</span>
            <p className="text-sm">{analysis.marketComparison}</p>
          </div>
        </div>

        {/* Price Flags */}
        <div className="grid grid-cols-2 gap-3">
          <div
            className={`p-3 rounded-lg text-center ${
              analysis.tooLow
                ? "bg-error bg-opacity-20 border border-error"
                : "bg-base-300"
            }`}
          >
            <div className="text-2xl mb-1">
              {analysis.tooLow ? "⚠️" : "✓"}
            </div>
            <div className="text-sm font-medium">
              {analysis.tooLow ? "Too Low" : "Price OK"}
            </div>
          </div>
          <div
            className={`p-3 rounded-lg text-center ${
              analysis.tooHigh
                ? "bg-warning bg-opacity-20 border border-warning"
                : "bg-base-300"
            }`}
          >
            <div className="text-2xl mb-1">
              {analysis.tooHigh ? "⚠️" : "✓"}
            </div>
            <div className="text-sm font-medium">
              {analysis.tooHigh ? "Too High" : "Price OK"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
