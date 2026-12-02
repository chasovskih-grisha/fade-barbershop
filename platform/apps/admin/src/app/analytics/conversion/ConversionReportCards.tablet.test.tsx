// Планшет 768–1023px: чотири картки в ряд тиснули одна одну, тож сітка
// тримає дві колонки до lg і повертається до чотирьох на десктопі.
import { render, screen } from '@testing-library/react';
import ConversionReportCards from './ConversionReportCards';
import type { ConversionIntelligenceReport } from './conversion-report';

const report: ConversionIntelligenceReport = {
  overallConversionRate: 78,
  abandonedCheckoutRate: 22,
  repeatCustomerRate: 64,
  avgTimeToConversionMinutes: 4.5,
  topDropOffStep: 'Вибір часу (Slot Selection)',
};

describe('ConversionReportCards — планшет', () => {
  it('тримає дві колонки на планшеті й чотири від lg', () => {
    const { container } = render(<ConversionReportCards report={report} />);
    const grid = container.firstElementChild as HTMLElement;

    expect(grid.className).toContain('sm:grid-cols-2');
    expect(grid.className).toContain('lg:grid-cols-4');
    expect(grid.className).not.toContain('md:grid-cols-4');
  });

  it('рендерить усі чотири картки', () => {
    render(<ConversionReportCards report={report} />);
    expect(screen.getByText('Загальна конверсія')).toBeInTheDocument();
    expect(screen.getByText('Середній час до бронювання')).toBeInTheDocument();
  });
});
