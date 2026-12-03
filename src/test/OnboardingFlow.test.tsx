import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OnboardingFlow } from '../components/OnboardingFlow.tsx';
import { api } from '../lib/api.ts';
import { createMockStudent, mockRecommendations } from './fixtures.ts';

vi.mock('../lib/api.ts', () => ({
  api: {
    discoverCareers: vi.fn(),
    updateProfile: vi.fn(),
  },
}));

describe('OnboardingFlow (10-Question Questionnaire)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders Step 1 with progress indicator, name/board fields, and disabled navigation before selection', () => {
    const student = createMockStudent({
      name: 'Student',
      board: 'CBSE',
      onboardingAnswers: null,
      recommendations: [],
    });

    render(<OnboardingFlow student={student} onComplete={vi.fn()} />);

    expect(screen.getByText('Question 1 of 10')).toBeInTheDocument();
    expect(screen.getByText('10% complete')).toBeInTheDocument();
    expect(screen.getByText('1. Which school subjects do you genuinely enjoy the most?')).toBeInTheDocument();
    expect(screen.getByLabelText('Your First Name (Optional)')).toHaveValue('');
    expect(screen.getByLabelText('Class 10 Board')).toHaveValue('CBSE');

    expect(screen.getByRole('button', { name: /Previous/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Next Question/i })).toBeDisabled();
  });

  it('enforces max 4 subject selections by rotating out the oldest choice', async () => {
    const user = userEvent.setup();
    const student = createMockStudent({
      name: 'Student',
      onboardingAnswers: null,
      recommendations: [],
    });

    render(<OnboardingFlow student={student} onComplete={vi.fn()} />);

    const subjects = [
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'English & Literature',
    ];

    for (const subject of subjects) {
      await user.click(screen.getByRole('button', { name: subject }));
    }

    // Mathematics (1st) should be rotated out once 5th subject is selected
    expect(screen.getByRole('button', { name: 'Mathematics' }).className).not.toContain('border-indigo-600');
    expect(screen.getByRole('button', { name: 'Physics' }).className).toContain('border-indigo-600');
    expect(screen.getByRole('button', { name: 'English & Literature' }).className).toContain('border-indigo-600');
    expect(screen.getByRole('button', { name: /Next Question/i })).toBeEnabled();
  });

  it('walks through all 10 questions, validates required steps, updates profile, and submits answers', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const student = createMockStudent({
      name: 'Student',
      board: 'CBSE',
      onboardingAnswers: null,
      recommendations: [],
    });
    const updatedStudent = createMockStudent({
      name: 'Ananya',
      board: 'ICSE',
      recommendations: mockRecommendations,
    });

    vi.mocked(api.updateProfile).mockResolvedValue({ student: updatedStudent });
    vi.mocked(api.discoverCareers).mockResolvedValue({
      student: updatedStudent,
      recommendations: mockRecommendations,
    });

    render(<OnboardingFlow student={student} onComplete={onComplete} />);

    // Step 1: Enter optional name, change board, pick a subject
    await user.type(screen.getByLabelText('Your First Name (Optional)'), 'Ananya');
    await user.selectOptions(screen.getByLabelText('Class 10 Board'), 'ICSE');
    expect(screen.getByText("Hi Ananya, let's map your strengths")).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Computer Science / Coding' }));
    await user.click(screen.getByRole('button', { name: /Next Question/i }));

    // Step 2: Enjoyed activities
    expect(screen.getByText('Question 2 of 10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next Question/i })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Building apps, websites/i }));
    await user.click(screen.getByRole('button', { name: /Next Question/i }));

    // Step 3: Natural strengths
    expect(screen.getByText('Question 3 of 10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next Question/i })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Logical reasoning' }));
    await user.click(screen.getByRole('button', { name: /Next Question/i }));

    // Step 4: Domain affinity (Primary disables its own Secondary button)
    expect(screen.getByText('Question 4 of 10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next Question/i })).toBeDisabled();
    const setPrimaryButtons = screen.getAllByRole('button', { name: 'Set Primary' });
    const addSecondaryButtons = screen.getAllByRole('button', { name: 'Add Secondary' });
    await user.click(setPrimaryButtons[0]); // Technology
    expect(addSecondaryButtons[0]).toBeDisabled();
    await user.click(addSecondaryButtons[1]); // Creativity
    await user.click(screen.getByRole('button', { name: /Next Question/i }));

    // Step 5: Learning style
    expect(screen.getByText('Question 5 of 10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next Question/i })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Hands-on projects & experimentation/i }));
    await user.click(screen.getByRole('button', { name: /Next Question/i }));

    // Step 6: Analytical & Math sliders + Problem-solving approach
    expect(screen.getByText('Question 6 of 10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next Question/i })).toBeDisabled();
    const step6Sliders = screen.getAllByRole('slider');
    fireEvent.change(step6Sliders[0], { target: { value: '8' } });
    fireEvent.change(step6Sliders[1], { target: { value: '5' } });
    expect(screen.getByText('8 / 10')).toBeInTheDocument();
    expect(screen.getByText('5 / 10')).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: /Brainstorm multiple creative angles/i })
    );
    await user.click(screen.getByRole('button', { name: /Next Question/i }));

    // Step 7: Indoor vs Outdoor preference slider
    expect(screen.getByText('Question 7 of 10')).toBeInTheDocument();
    const envSlider = screen.getByRole('slider');
    expect(screen.getByText(/Balanced Hybrid/i)).toBeInTheDocument();
    fireEvent.change(envSlider, { target: { value: '2' } });
    expect(screen.getByText(/Mostly Indoor · 2\/10/i)).toBeInTheDocument();
    fireEvent.change(envSlider, { target: { value: '9' } });
    expect(screen.getByText(/Mostly Outdoor \/ Field · 9\/10/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Next Question/i }));

    // Step 8: Ambitions & optional note
    expect(screen.getByText('Question 8 of 10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next Question/i })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Build useful tech or AI products' }));
    await user.type(screen.getByLabelText(/Anything else on your mind/i), 'Want to build mobile tools');
    await user.click(screen.getByRole('button', { name: /Next Question/i }));

    // Step 9: Working environment
    expect(screen.getByText('Question 9 of 10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next Question/i })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Collaborative tech or product team' }));
    await user.click(screen.getByRole('button', { name: /Next Question/i }));

    // Step 10: Lifestyle & Financial goals
    expect(screen.getByText('Question 10 of 10')).toBeInTheDocument();
    expect(screen.getByText('100% complete')).toBeInTheDocument();
    const submitBtn = screen.getByRole('button', { name: /Discover My 3 Career Paths/i });
    expect(submitBtn).toBeDisabled();

    await user.click(
      screen.getByRole('button', { name: 'High income growth & global career mobility' })
    );
    expect(submitBtn).toBeEnabled();
    await user.click(submitBtn);

    await waitFor(() => {
      expect(api.updateProfile).toHaveBeenCalledWith({
        name: 'Ananya',
        board: 'ICSE',
        city: 'Bengaluru',
        class10Status: 'Completed Class 10',
      });
      expect(api.discoverCareers).toHaveBeenCalledWith(
        expect.objectContaining({
          favouriteSubjects: ['Computer Science / Coding'],
          primaryAffinity: 'Technology',
          secondaryAffinity: 'Creativity',
          analyticalComfort: 8,
          mathComfort: 5,
          environmentPreference: 9,
          ambitionNote: 'Want to build mobile tools',
          financialGoalPriority: 'High income growth & global career mobility',
        })
      );
      expect(onComplete).toHaveBeenCalledWith(updatedStudent);
    });
  });

  it('displays an accessible error alert and restores the form when AI career discovery fails', async () => {
    const user = userEvent.setup();
    const student = createMockStudent();
    vi.mocked(api.discoverCareers).mockRejectedValue(
      new Error('GEMINI_API_KEY is not configured on the server.')
    );

    render(<OnboardingFlow student={student} onComplete={vi.fn()} onCancel={vi.fn()} />);

    // Pre-populated answers allow advancing quickly to Step 10
    for (let i = 1; i < 10; i++) {
      await user.click(screen.getByRole('button', { name: /Next Question/i }));
    }

    await user.click(screen.getByRole('button', { name: /Discover My 3 Career Paths/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('GEMINI_API_KEY is not configured on the server.');
    expect(screen.getByRole('button', { name: /Discover My 3 Career Paths/i })).toBeEnabled();
  });

  it('skips profile update when optional name is only whitespace and unchanged', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const student = createMockStudent({ name: 'Student', board: 'CBSE' });
    vi.mocked(api.discoverCareers).mockResolvedValue({
      student,
      recommendations: mockRecommendations,
    });

    render(<OnboardingFlow student={student} onComplete={onComplete} />);

    await user.type(screen.getByLabelText('Your First Name (Optional)'), '   ');
    for (let i = 1; i < 10; i++) {
      await user.click(screen.getByRole('button', { name: /Next Question/i }));
    }
    await user.click(screen.getByRole('button', { name: /Discover My 3 Career Paths/i }));

    await waitFor(() => {
      expect(api.updateProfile).not.toHaveBeenCalled();
      expect(api.discoverCareers).toHaveBeenCalledTimes(1);
      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });
});
