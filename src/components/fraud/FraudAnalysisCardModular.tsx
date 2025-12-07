import type { FraudAnalysisResponse } from "@/lib/ai/schemas";
import RiskBadge from "./RiskBadge";
import {
  TextAnalysisSection,
  PriceAnalysisSection,
  SellerAnalysisSection,
  AuthenticityAnalysisSection,
  DetectedFlagsSection,
  RecommendationsSection,
} from "./sections";

interface FraudAnalysisCardModularProps {
  analysis: FraudAnalysisResponse;
  className?: string;
}

export default function FraudAnalysisCardModular({
  analysis,
  className = "",
}: FraudAnalysisCardModularProps) {
  return (
    <div className={`card bg-base-100 shadow-xl ${className}`}>
      <div className="card-body">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <h2 className="card-title">Fraud Analysis Report</h2>
          <RiskBadge
            riskLevel={analysis.riskLevel}
            riskScore={analysis.riskScore}
            size="lg"
          />
        </div>

        {/* Overall Assessment */}
        <div className="alert alert-info mb-6">
          <div>
            <h3 className="font-bold">Overall Assessment</h3>
            <p className="text-sm">{analysis.overallAssessment}</p>
          </div>
        </div>

        {/* Detected Flags Section */}
        <div className="mb-6">
          <DetectedFlagsSection flags={analysis.detectedFlags} />
        </div>

        {/* Analysis Sections Grid */}
        <div className="space-y-6">
          <TextAnalysisSection analysis={analysis.textAnalysis} />
          <PriceAnalysisSection analysis={analysis.priceAnalysis} />
          <SellerAnalysisSection analysis={analysis.sellerAnalysis} />
          <AuthenticityAnalysisSection
            analysis={analysis.authenticityAnalysis}
          />
        </div>

        {/* Recommendations */}
        <div className="mt-6">
          <RecommendationsSection
            recommendations={analysis.recommendations}
            riskLevel={analysis.riskLevel}
          />
        </div>

        {/* Translated Terms */}
        {analysis.translatedTerms.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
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
