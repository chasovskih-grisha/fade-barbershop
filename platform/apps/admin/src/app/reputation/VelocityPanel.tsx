import { Button } from '@fade/ui';
import type { ReputationAnalytics } from './reputation-analytics';

const METRICS = [
  {
    label: 'Growth Velocity (FADE)',
    value: (data: ReputationAnalytics['velocityAnalysis']) =>
      `${data.fadeReviewGrowthVelocity} rev/mo`,
    tone: 'text-fg',
  },
  {
    label: 'Share of Voice',
    value: (data: ReputationAnalytics['velocityAnalysis']) => `${data.fadeMarketShareOfVoice}%`,
    tone: 'text-semantic-success',
  },
  {
    label: 'Competitive Rank',
    value: (data: ReputationAnalytics['velocityAnalysis']) => `#${data.competitiveRank} in Kyiv`,
    tone: 'text-fg',
  },
  {
    label: 'Threat Level',
    value: (data: ReputationAnalytics['velocityAnalysis']) => data.threatLevel,
    tone: 'text-semantic-warning',
  },
];

export default function VelocityPanel({
  analysis,
  onClose,
}: {
  analysis: ReputationAnalytics['velocityAnalysis'];
  onClose: () => void;
}) {
  return (
    <div className="space-y-4 rounded-card border border-line bg-surface-base p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-h4 font-bold text-fg">Review velocity and market share</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {METRICS.map((metric) => (
          <div
            key={metric.label}
            className="rounded-card border border-line bg-surface-raised p-4"
          >
            <div className="text-xs text-fg-muted">{metric.label}</div>
            <div className={`text-xl font-bold mt-1 uppercase ${metric.tone}`}>
              {metric.value(analysis)}
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-2 rounded-card border border-line bg-surface-raised p-4">
        <div className="text-xs font-semibold text-fg uppercase">AI Strategic Recommendations:</div>
        <ul className="list-disc list-inside text-sm text-fg-secondary space-y-1">
          {analysis.recommendations.map((recommendation, index) => (
            <li key={index}>{recommendation}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
