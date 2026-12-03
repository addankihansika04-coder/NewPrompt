import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FutureMapDashboard } from '../components/FutureMapDashboard.tsx';
import { createMockStudent, mockRecommendations } from './fixtures.ts';

describe('FutureMapDashboard', () => {
  it('renders empty state when onboarding is incomplete', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const student = createMockStudent({
      onboardingAnswers: null,
      recommendations: [],
    });

    render(
      <FutureMapDashboard
        student={student}
        onNavigate={onNavigate}
        onSelectCareer={vi.fn()}
        selectingId={null}
      />
    );

    expect(screen.getByText('Your Future Map is ready to build')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Start 10-Question Assessment/i }));
    expect(onNavigate).toHaveBeenCalledWith('onboarding');
  });

  it('displays skills gap, education pathway, progress KPIs, and updates side-by-side comparison', async () => {
    const user = userEvent.setup();
    const student = createMockStudent();

    render(
      <FutureMapDashboard
        student={student}
        onNavigate={vi.fn()}
        onSelectCareer={vi.fn()}
        selectingId={null}
      />
    );

    expect(screen.getByText('Skills I Already Have (2)')).toBeInTheDocument();
    expect(screen.getByText('Skills I Need to Develop (2)')).toBeInTheDocument();
    expect(screen.getByText('20%')).toBeInTheDocument();
    expect(screen.getByText('1 / 5')).toBeInTheDocument();

    // Side-by-side comparison defaults to career 1 vs career 2
    expect(screen.getByText('JEE Main, BITSAT, CUET')).toBeInTheDocument();

    // Switch right dropdown to Associate Product Manager
    await user.selectOptions(
      screen.getByLabelText('Second career to compare'),
      mockRecommendations[2].id
    );
    expect(screen.getByText('IPMAT, CUET, JEE Main')).toBeInTheDocument();
  });
});
