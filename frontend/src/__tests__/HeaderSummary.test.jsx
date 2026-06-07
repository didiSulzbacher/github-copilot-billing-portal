import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import HeaderSummary from '../components/HeaderSummary.jsx';

const noData = { loading: false, error: null, data: null };

// 10 seats × 3,000 credits/seat (July 2026, promo window) = 30,000 credits = $300.00 allowance
const baseProps = {
  summaryState: { ...noData, data: { total_seats_in_use: 10 } },
  creditsState: { ...noData, data: { usageItems: [] } },
  seatsState:   noData,
  year: 2026,
  month: 7,           // July — inside promo window
  isCurrentMonth: false,
};

describe('HeaderSummary', () => {
  test('renders without crashing in the loading state', () => {
    render(<HeaderSummary {...baseProps} summaryState={{ ...noData, loading: true }} />);
    expect(document.querySelector('.card')).toBeTruthy();
  });

  test('renders the error message when a state has an error', () => {
    render(<HeaderSummary {...baseProps} summaryState={{ ...noData, error: 'API failed' }} />);
    expect(screen.getByText(/API failed/)).toBeInTheDocument();
  });

  test('shows the correct monthly allowance (seats × credits × $0.01)', () => {
    render(<HeaderSummary {...baseProps} />);
    // 10 seats × 3,000 × $0.01 = $300.00
    expect(screen.getByText('$300.00')).toBeInTheDocument();
  });

  test('shows the promo note during the promotional window', () => {
    render(<HeaderSummary {...baseProps} />);
    expect(screen.getByText(/Promotional rate active/)).toBeInTheDocument();
  });

  test('does not show the promo note outside the promotional window', () => {
    render(<HeaderSummary {...baseProps} month={9} />);
    expect(screen.queryByText(/Promotional rate active/)).not.toBeInTheDocument();
  });

  test('displays the correct usage percentage', () => {
    const props = {
      ...baseProps,
      creditsState: { ...noData, data: { usageItems: [{ netQuantity: 6000, netAmount: 60 }] } },
    };
    render(<HeaderSummary {...props} />);
    // 6,000 / 30,000 = 20.0%
    expect(screen.getByText('20.0%')).toBeInTheDocument();
  });

  test('shows "over allowance" text when usage exceeds the monthly allowance', () => {
    const props = {
      ...baseProps,
      creditsState: { ...noData, data: { usageItems: [{ netQuantity: 40000, netAmount: 400 }] } },
    };
    render(<HeaderSummary {...props} />);
    // 40,000 used / 30,000 allowance → 10,000 credits over allowance
    expect(screen.getByText(/over allowance/i)).toBeInTheDocument();
  });

  test('shows the empty-state message when there is no usage', () => {
    render(<HeaderSummary {...baseProps} />);
    expect(screen.getByText(/No AI Credit usage/)).toBeInTheDocument();
  });
});
