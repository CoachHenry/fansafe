import type { FraudAnalysisResponse } from "@/lib/ai/schemas";

interface SellerAnalysisSectionProps {
  analysis: FraudAnalysisResponse["sellerAnalysis"];
}

export default function SellerAnalysisSection({
  analysis,
}: SellerAnalysisSectionProps) {
  return (
    <div>
      <h3 className="font-semibold mb-3 flex items-center gap-2">
        <span>👤</span>
        Seller Analysis
      </h3>
      <div className="bg-base-200 p-4 rounded-lg space-y-4">
        {/* Trust Status */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Trustworthy:</span>
            <span
              className={`badge ${
                analysis.trustworthy ? "badge-success" : "badge-warning"
              }`}
            >
              {analysis.trustworthy ? "Yes" : "No"}
            </span>
          </div>
          <div className="divider divider-horizontal mx-0" />
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Verification:</span>
            <span
              className={`badge ${
                analysis.verificationStatus === "verified"
                  ? "badge-success"
                  : analysis.verificationStatus === "pending"
                  ? "badge-warning"
                  : "badge-ghost"
              }`}
            >
              {analysis.verificationStatus}
            </span>
          </div>
        </div>

        {/* Summary */}
        <div className="alert">
          <div>
            <span className="text-sm font-medium">Summary</span>
            <p className="text-sm">{analysis.summary}</p>
          </div>
        </div>

        {/* Concerns */}
        {analysis.concerns.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
              <span className="text-warning">⚠</span>
              Concerns
            </h4>
            <ul className="space-y-1">
              {analysis.concerns.map((concern, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm bg-warning bg-opacity-10 p-2 rounded"
                >
                  <span className="text-warning mt-0.5">→</span>
                  <span>{concern}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Strengths */}
        {analysis.strengths.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
              <span className="text-success">✓</span>
              Strengths
            </h4>
            <ul className="space-y-1">
              {analysis.strengths.map((strength, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm bg-success bg-opacity-10 p-2 rounded"
                >
                  <span className="text-success mt-0.5">→</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Trust Indicator */}
        <div className="flex items-center justify-between pt-2 border-t border-base-300">
          <span className="text-sm font-medium">Trust Level:</span>
          <div className="flex items-center gap-2">
            {analysis.trustworthy && analysis.concerns.length === 0 ? (
              <>
                <span className="text-success">High</span>
                <div className="radial-progress text-success" style={{"--value": "85", "--size": "2rem"} as React.CSSProperties}>
                  <span className="text-xs">85</span>
                </div>
              </>
            ) : analysis.trustworthy && analysis.concerns.length > 0 ? (
              <>
                <span className="text-warning">Medium</span>
                <div className="radial-progress text-warning" style={{"--value": "60", "--size": "2rem"} as React.CSSProperties}>
                  <span className="text-xs">60</span>
                </div>
              </>
            ) : (
              <>
                <span className="text-error">Low</span>
                <div className="radial-progress text-error" style={{"--value": "30", "--size": "2rem"} as React.CSSProperties}>
                  <span className="text-xs">30</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
