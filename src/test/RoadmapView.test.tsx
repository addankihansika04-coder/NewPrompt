import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RoadmapView } from '../components/RoadmapView.tsx';
import { api } from '../lib/api.ts';
import { createMockStudent, mockRecommendations, mockRoadmap } from './fixtures.ts';

vi.mock('../lib/api.ts', () => ({
  api: {
    regenerateRoadmap: vi.fn(),
    toggleRoadmapTask: vi.fn(),
  },
}));

describe('RoadmapView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders empty state when student has no recommended or selected career', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const student = createMockStudent({
      recommendations: [],
      selectedCareerId: null,
      roadmaps: {},
    });

    render(<RoadmapView student={student} onStudentUpdate={vi.fn()} onNavigate={onNavigate} />);

    expect(screen.getByText('Personalized Learning Roadmap')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Go to Discover Careers/i }));
    expect(onNavigate).toHaveBeenCalledWith('discover');
  });

  it('generates a roadmap when a career is selected without an existing roadmap and handles errors', async () => {
    const user = userEvent.setup();
    const onStudentUpdate = vi.fn();
    const studentWithoutRoadmap = createMockStudent({
      recommendations: mockRecommendations,
      selectedCareerId: mockRecommendations[0].id,
      roadmaps: {},
    });
    const studentWithRoadmap = createMockStudent();

    vi.mocked(api.regenerateRoadmap)
      .mockRejectedValueOnce(new Error('AI capacity is temporarily busy.'))
      .mockResolvedValueOnce({ student: studentWithRoadmap, roadmap: mockRoadmap });

    render(
      <RoadmapView
        student={studentWithoutRoadmap}
        onStudentUpdate={onStudentUpdate}
        onNavigate={vi.fn()}
      />
    );

    expect(
      screen.getByText(`Build Your 4-Stage Roadmap for ${mockRecommendations[0].title}`)
    ).toBeInTheDocument();

    // First attempt fails gracefully
    await user.click(screen.getByRole('button', { name: /Generate Personalized Roadmap/i }));
    expect(await screen.findByText('AI capacity is temporarily busy.')).toBeInTheDocument();

    // Second attempt succeeds
    await user.click(screen.getByRole('button', { name: /Generate Personalized Roadmap/i }));
    await waitFor(() => {
      expect(api.regenerateRoadmap).toHaveBeenCalledWith(mockRecommendations[0].id);
      expect(onStudentUpdate).toHaveBeenCalledWith(studentWithRoadmap);
    });
  });

  it('displays all 4 stages, progress calculation, and switches stage tabs cleanly', async () => {
    const user = userEvent.setup();
    const student = createMockStudent();

    render(<RoadmapView student={student} onStudentUpdate={vi.fn()} onNavigate={vi.fn()} />);

    // 1 of 5 total tasks is completed in fixture -> 20%
    expect(screen.getByText('1/5 tasks · 20%')).toBeInTheDocument();

    // Stage 1 content visible by default
    expect(screen.getByText('Skills to Learn This Month')).toBeInTheDocument();
    expect(screen.getByText('Figma UI Design Basics')).toBeInTheDocument();
    expect(screen.getByText('Google UX Foundations Notes')).toBeInTheDocument();

    // Stage 2
    await user.click(screen.getByRole('button', { name: /Stage 2 · Exploration/i }));
    expect(screen.getByText('Mini-Projects to Try')).toBeInTheDocument();
    expect(screen.getByText('Redesign your school timetable app')).toBeInTheDocument();

    // Stage 3
    await user.click(screen.getByRole('button', { name: /Stage 3 · Skill Building/i }));
    expect(screen.getByText('Portfolio-Building Activities')).toBeInTheDocument();
    expect(screen.getByText('Publish first UX case study')).toBeInTheDocument();

    // Stage 4
    await user.click(screen.getByRole('button', { name: /Stage 4 · Future Prep/i }));
    expect(screen.getByText('Higher Education Options')).toBeInTheDocument();
    expect(screen.getByText(/IIT Bombay B\.Des \(UCEED\)/)).toBeInTheDocument();
  });

  it('toggles a roadmap task and handles API failure when toggling', async () => {
    const user = userEvent.setup();
    const onStudentUpdate = vi.fn();
    const student = createMockStudent();
    const updatedStudent = createMockStudent();

    vi.mocked(api.toggleRoadmapTask)
      .mockResolvedValueOnce({ student: updatedStudent })
      .mockRejectedValueOnce(new Error('Could not update task status.'));

    render(<RoadmapView student={student} onStudentUpdate={onStudentUpdate} onNavigate={vi.fn()} />);

    const taskBtn = screen.getByRole('button', {
      name: /Sketch 3 school app wireframes on paper/i,
    });

    await user.click(taskBtn);
    await waitFor(() => {
      expect(api.toggleRoadmapTask).toHaveBeenCalledWith(
        mockRecommendations[0].id,
        'stage1Foundation',
        's1-t2'
      );
      expect(onStudentUpdate).toHaveBeenCalledWith(updatedStudent);
    });

    // Trigger failure on second click
    await user.click(taskBtn);
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Could not update task status.');
  });
});
