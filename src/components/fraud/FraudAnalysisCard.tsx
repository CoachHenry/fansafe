import type { FraudAnalysisResponse } from "@/lib/ai/schemas";
import RiskBadge from "./RiskBadge";

interface FraudAnalysisCardProps {
  analysis: FraudAnalysisResponse;
  className?: string;
}

export default function FraudAnalysisCard({
  analysis,
  className = "",
}: FraudAnalysisCardProps) {
  return (
    <div className={`card bg-base-100 shadow-xl ${className}`}>
      <div className="card-body">
        {/* Header */}
        <div className="flex items-start justify-between">
          <h2 className="card-title">Fraud Analysis Report</h2>
          <RiskBadge
            riskLevel={analysis.riskLevel}
            riskScore={analysis.riskScore}
            size="lg"
          />
        </div>

        {/* Overall Assessment */}
        <div className="alert alert-info mt-4">
          <div>
            <h3 className="font-bold">Overall Assessment</h3>
            <p className="text-sm">{analysis.overallAssessment}</p>
          </div>
        </div>

        {/* Detected Flags */}
        {analysis.detectedFlags.length > 0 && (
          <div className="mt-4">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span>🚩</span>
              Detected Red Flags
            </h3>
            <div className="flex flex-wrap gap-2">
              {analysis.detectedFlags.map((flag, index) => (
                <span key={index} className="badge badge-error badge-outline">
                  {flag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Text Analysis */}
        <div className="mt-6">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <span>📝</span>
            Text Analysis
          </h3>
          <div className="bg-base-200 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium">Status:</span>
              <span
                className={`badge ${
                  analysis.textAnalysis.isSuspicious
                    ? "badge-warning"
                    : "badge-success"
                }`}
              >
                {analysis.textAnalysis.isSuspicious
                  ? "Suspicious"
                  : "Normal"}
              </span>
            </div>
            <p className="text-sm mb-3">{analysis.textAnalysis.summary}</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={analysis.textAnalysis.urgencyTactics}
                  className="checkbox checkbox-xs"
                  disabled
                />
                <span>Urgency Tactics</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={analysis.textAnalysis.vagueDescription}
                  className="checkbox checkbox-xs"
                  disabled
                />
                <span>Vague Description</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={analysis.textAnalysis.grammarIssues}
                  className="checkbox checkbox-xs"
                  disabled
                />
                <span>Grammar Issues</span>
              </div>
            </div>
            {analysis.textAnalysis.suspiciousKeywords.length > 0 && (
              <div className="mt-3">
                <span className="text-sm font-medium">
                  Suspicious Keywords:
                </span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {analysis.textAnalysis.suspiciousKeywords.map(
                    (keyword, index) => (
                      <span
                        key={index}
                        className="badge badge-warning badge-sm"
                      >
                        {keyword}
                      </span>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Price Analysis */}
        <div className="mt-6">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <span>💰</span>
            Price Analysis
          </h3>
          <div className="bg-base-200 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium">Status:</span>
              <span
                className={`badge ${
                  analysis.priceAnalysis.isSuspicious
                    ? "badge-warning"
                    : "badge-success"
                }`}
              >
                {analysis.priceAnalysis.isSuspicious
                  ? "Suspicious"
                  : "Fair"}
              </span>
            </div>
            <p className="text-sm mb-3">{analysis.priceAnalysis.summary}</p>
            <div className="stats stats-vertical lg:stats-horizontal shadow w-full">
              <div className="stat">
                <div className="stat-title">Deviation</div>
                <div
                  className={`stat-value text-2xl ${
                    analysis.priceAnalysis.deviation < -20
                      ? "text-error"
                      : analysis.priceAnalysis.deviation > 20
                      ? "text-warning"
                      : "text-success"
                  }`}
                >
                  {analysis.priceAnalysis.deviation > 0 ? "+" : ""}
                  {analysis.priceAnalysis.deviation}%
                </div>
                <div className="stat-desc">
                  {analysis.priceAnalysis.marketComparison}
                </div>
              </div>
              <div className="stat">
                <div className="stat-title">Price Flags</div>
                <div className="stat-value text-2xl flex gap-2">
                  {analysis.priceAnalysis.tooLow && (
                    <span className="text-error">↓</span>
                  )}
                  {analysis.priceAnalysis.tooHigh && (
                    <span className="text-warning">↑</span>
                  )}
                  {!analysis.priceAnalysis.tooLow &&
                    !analysis.priceAnalysis.tooHigh && (
                      <span className="text-success">✓</span>
                    )}
                </div>
                <div className="stat-desc">
                  {analysis.priceAnalysis.tooLow && "Too Low"}
                  {analysis.priceAnalysis.tooHigh && "Too High"}
                  {!analysis.priceAnalysis.tooLow &&
                    !analysis.priceAnalysis.tooHigh &&
                    "Normal Range"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Seller Analysis */}
        <div className="mt-6">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <span>👤</span>
            Seller Analysis
          </h3>
          <div className="bg-base-200 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium">Trustworthy:</span>
              <span
                className={`badge ${
                  analysis.sellerAnalysis.trustworthy
                    ? "badge-success"
                    : "badge-warning"
                }`}
              >
                {analysis.sellerAnalysis.trustworthy ? "Yes" : "No"}
              </span>
              <span className="text-sm ml-4">
                Verification: {analysis.sellerAnalysis.verificationStatus}
              </span>
            </div>
            <p className="text-sm mb-3">{analysis.sellerAnalysis.summary}</p>
            {analysis.sellerAnalysis.concerns.length > 0 && (
              <div className="mb-2">
                <span className="text-sm font-medium">Concerns:</span>
                <ul className="list-disc list-inside text-sm mt-1">
                  {analysis.sellerAnalysis.concerns.map((concern, index) => (
                    <li key={index} className="text-warning">
                      {concern}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {analysis.sellerAnalysis.strengths.length > 0 && (
              <div>
                <span className="text-sm font-medium">Strengths:</span>
                <ul className="list-disc list-inside text-sm mt-1">
                  {analysis.sellerAnalysis.strengths.map((strength, index) => (
                    <li key={index} className="text-success">
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Authenticity Analysis */}
        <div className="mt-6">
          <h3 className="font-semibold mb-2 flex items-center gap-2">
            <span>🔍</span>
            Authenticity Analysis
          </h3>
          <div className="bg-base-200 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium">Likely Authentic:</span>
              <span
                className={`badge ${
                  analysis.authenticityAnalysis.likelyAuthentic
                    ? "badge-success"
                    : "badge-error"
                }`}
              >
                {analysis.authenticityAnalysis.likelyAuthentic ? "Yes" : "No"}
              </span>
              {analysis.authenticityAnalysis.proofProvided && (
                <span className="badge badge-info badge-sm ml-2">
                  Proof Provided
                </span>
              )}
            </div>
            <p className="text-sm mb-3">
              {analysis.authenticityAnalysis.summary}
            </p>
            {analysis.authenticityAnalysis.redFlags.length > 0 && (
              <div className="mb-2">
                <span className="text-sm font-medium">Red Flags:</span>
                <ul className="list-disc list-inside text-sm mt-1">
                  {analysis.authenticityAnalysis.redFlags.map((flag, index) => (
                    <li key={index} className="text-error">
                      {flag}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {analysis.authenticityAnalysis.positiveIndicators.length > 0 && (
              <div>
                <span className="text-sm font-medium">
                  Positive Indicators:
                </span>
                <ul className="list-disc list-inside text-sm mt-1">
                  {analysis.authenticityAnalysis.positiveIndicators.map(
                    (indicator, index) => (
                      <li key={index} className="text-success">
                        {indicator}
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Recommendations */}
        {analysis.recommendations.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span>💡</span>
              Recommendations
            </h3>
            <div className="bg-accent bg-opacity-10 p-4 rounded-lg">
              <ul className="space-y-2">
                {analysis.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-accent mt-1">→</span>
                    <span className="text-sm">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Translated Terms */}
        {analysis.translatedTerms.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span>🌐</span>
              Translated Terms
            </h3>
            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Original</th>
                    <th>Translation</th>
                    <th>Context</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.translatedTerms.map((term, index) => (
                    <tr key={index}>
                      <td className="font-semibold">{term.original}</td>
                      <td>{term.translation}</td>
                      <td className="text-sm opacity-70">{term.context}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
