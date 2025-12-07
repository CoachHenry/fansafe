import type { FraudAnalysisResponse } from "@/lib/ai/schemas";

interface TextAnalysisSectionProps {
  analysis: FraudAnalysisResponse["textAnalysis"];
}

export default function TextAnalysisSection({
  analysis,
}: TextAnalysisSectionProps) {
  return (
    <div>
      <h3 className="font-semibold mb-3 flex items-center gap-2">
        <span>📝</span>
        Text Analysis
      </h3>
      <div className="bg-base-200 p-4 rounded-lg space-y-3">
        {/* Status Badge */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Status:</span>
          <span
            className={`badge ${
              analysis.isSuspicious ? "badge-warning" : "badge-success"
            }`}
          >
            {analysis.isSuspicious ? "Suspicious" : "Normal"}
          </span>
        </div>

        {/* Summary */}
        <p className="text-sm">{analysis.summary}</p>

        {/* Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div
            className={`flex items-center gap-2 p-2 rounded ${
              analysis.urgencyTactics ? "bg-warning bg-opacity-10" : ""
            }`}
          >
            <input
              type="checkbox"
              checked={analysis.urgencyTactics}
              className="checkbox checkbox-xs checkbox-warning"
              disabled
            />
            <span className="text-sm">Urgency Tactics</span>
          </div>
          <div
            className={`flex items-center gap-2 p-2 rounded ${
              analysis.vagueDescription ? "bg-warning bg-opacity-10" : ""
            }`}
          >
            <input
              type="checkbox"
              checked={analysis.vagueDescription}
              className="checkbox checkbox-xs checkbox-warning"
              disabled
            />
            <span className="text-sm">Vague Description</span>
          </div>
          <div
            className={`flex items-center gap-2 p-2 rounded ${
              analysis.grammarIssues ? "bg-warning bg-opacity-10" : ""
            }`}
          >
            <input
              type="checkbox"
              checked={analysis.grammarIssues}
              className="checkbox checkbox-xs checkbox-warning"
              disabled
            />
            <span className="text-sm">Grammar Issues</span>
          </div>
        </div>

        {/* Suspicious Keywords */}
        {analysis.suspiciousKeywords.length > 0 && (
          <div>
            <span className="text-sm font-medium block mb-2">
              Suspicious Keywords:
            </span>
            <div className="flex flex-wrap gap-2">
              {analysis.suspiciousKeywords.map((keyword, index) => (
                <span key={index} className="badge badge-warning badge-sm">
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
