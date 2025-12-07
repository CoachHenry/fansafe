import type { FraudAnalysisResponse } from "@/lib/ai/schemas";

interface AuthenticityAnalysisSectionProps {
  analysis: FraudAnalysisResponse["authenticityAnalysis"];
}

export default function AuthenticityAnalysisSection({
  analysis,
}: AuthenticityAnalysisSectionProps) {
  return (
    <div>
      <h3 className="font-semibold mb-3 flex items-center gap-2">
        <span>🔍</span>
        Authenticity Analysis
      </h3>
      <div className="bg-base-200 p-4 rounded-lg space-y-4">
        {/* Status */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Likely Authentic:</span>
            <span
              className={`badge ${
                analysis.likelyAuthentic ? "badge-success" : "badge-error"
              }`}
            >
              {analysis.likelyAuthentic ? "Yes" : "No"}
            </span>
          </div>
          {analysis.proofProvided && (
            <>
              <div className="divider divider-horizontal mx-0" />
              <span className="badge badge-info badge-sm">
                ✓ Proof Provided
              </span>
            </>
          )}
        </div>

        {/* Summary */}
        <div className="alert">
          <div>
            <span className="text-sm font-medium">Assessment</span>
            <p className="text-sm">{analysis.summary}</p>
          </div>
        </div>

        {/* Red Flags */}
        {analysis.redFlags.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
              <span className="text-error">⚠</span>
              Authenticity Red Flags
            </h4>
            <ul className="space-y-1">
              {analysis.redFlags.map((flag, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm bg-error bg-opacity-10 p-2 rounded"
                >
                  <span className="text-error mt-0.5">→</span>
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Positive Indicators */}
        {analysis.positiveIndicators.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
              <span className="text-success">✓</span>
              Positive Indicators
            </h4>
            <ul className="space-y-1">
              {analysis.positiveIndicators.map((indicator, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm bg-success bg-opacity-10 p-2 rounded"
                >
                  <span className="text-success mt-0.5">→</span>
                  <span>{indicator}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Authenticity Score */}
        <div className="flex items-center justify-between pt-2 border-t border-base-300">
          <span className="text-sm font-medium">Authenticity Confidence:</span>
          <div className="flex items-center gap-2">
            {analysis.likelyAuthentic && analysis.proofProvided ? (
              <>
                <span className="text-success">Very High</span>
                <div
                  className="radial-progress text-success"
                  style={
                    { "--value": "95", "--size": "2rem" } as React.CSSProperties
                  }
                >
                  <span className="text-xs">95</span>
                </div>
              </>
            ) : analysis.likelyAuthentic ? (
              <>
                <span className="text-success">High</span>
                <div
                  className="radial-progress text-success"
                  style={
                    { "--value": "75", "--size": "2rem" } as React.CSSProperties
                  }
                >
                  <span className="text-xs">75</span>
                </div>
              </>
            ) : (
              <>
                <span className="text-error">Low</span>
                <div
                  className="radial-progress text-error"
                  style={
                    { "--value": "30", "--size": "2rem" } as React.CSSProperties
                  }
                >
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
