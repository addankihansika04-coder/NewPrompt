import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DiscoverCareersView } from '../components/DiscoverCareersView.tsx';
import { createMockStudent, mockRecommendations } from './fixtures.ts';

describe('DiscoverCareersView', () => {
  it('shows empty state and navigates to onboarding when student has no recommendations', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const student = createMockStudent({
      onboardingAnswers: null,
      recommendations: [],
    });

    render(
      <DiscoverCareersView
        student={student}
        onSelectCareer={vi.fn()}
        selectingId={null}
        onRetakeAssessment={vi.fn()}
        onNavigate={onNavigate}
      />
    );

    expect(screen.getByText('Discover Your Top 3 Career Paths')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Start Assessment/i }));
    expect(onNavigate).toHaveBeenCalledWith('onboarding');
  });

  it('displays exactly three career recommendations with streams, scores, skills, challenges, and alternatives', () => {
    const student = createMockStudent({
      recommendations: mockRecommendations,
      selectedCareerId: mockRecommendations[0].id,
    });

    render(
      <DiscoverCareersView
        student={student}
        onSelectCareer={vi.fn()}
        selectingId={null}
        onRetakeAssessment={vi.fn()}
        onNavigate={vi.fn()}
      />
    );

    const articles = screen.getAllByRole('article');
    expect(articles).toHaveLength(3);

    expect(screen.getByText('UI/UX & Product Designer')).toBeInTheDocument();
    expect(screen.getByText('Full-Stack Software Engineer')).toBeInTheDocument();
    expect(screen.getByText('Associate Product Manager')).toBeInTheDocument();

    expect(screen.getByText('91%')).toBeInTheDocument();
    expect(screen.getByText('86%')).toBeInTheDocument();
    expect(screen.getByText('81%')).toBeInTheDocument();

    expect(screen.getByText(/Direction 01 · Recommended Stream: MPC or Humanities with Design \/ CS/)).toBeInTheDocument();
    expect(screen.getByText('B.Des (NID / IIT UCEED) or B.Tech + Design Portfolio')).toBeInTheDocument();
    expect(screen.getByText(/Front-End Developer · Product Manager/)).toBeInTheDocument();
  });

  it('allows selecting a different career path and navigates to roadmap on completion', async () => {
    const user = userEvent.setup();
    const onSelectCareer = vi.fn().mockResolvedValue(undefined);
    const onNavigate = vi.fn();
    const student = createMockStudent({
      recommendations: mockRecommendations,
      selectedCareerId: mockRecommendations[0].id,
    });

    render(
      <DiscoverCareersView
        student={student}
        onSelectCareer={onSelectCareer}
        selectingId={null}
        onRetakeAssessment={vi.fn()}
        onNavigate={onNavigate}
      />
    );

    // First career is already selected
    expect(screen.getByRole('button', { name: /Selected · View Roadmap/i })).toBeInTheDocument();

    // Two unselected careers show Choose This Path
    const chooseButtons = screen.getAllByRole('button', { name: /Choose This Path & Build Roadmap/i });
    expect(chooseButtons).toHaveLength(2);

    await user.click(chooseButtons[0]);

    await waitFor(() => {
      expect(onSelectCareer).toHaveBeenCalledWith(mockRecommendations[1].id);
      expect(onNavigate).toHaveBeenCalledWith('roadmap');
    });
  });

  it('shows loading feedback and disables selection buttons while a career roadmap is building', () => {
    const student = createMockStudent({
      recommendations: mockRecommendations,
      selectedCareerId: mockRecommendations[0].id,
    });

    render(
      <DiscoverCareersView
        student={student}
        onSelectCareer={vi.fn()}
        selectingId={mockRecommendations[1].id}
        onRetakeAssessment={vi.fn()}
        onNavigate={vi.fn()}
      />
    );

    expect(screen.getByText('Building 4-Stage Roadmap...')).toBeInTheDocument();
    const busyButton = screen.getByRole('button', { name: /Building 4-Stage Roadmap/i });
    expect(busyButton).toBeDisabled();
  });
});
