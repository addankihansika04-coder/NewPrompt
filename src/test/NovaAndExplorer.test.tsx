import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CareerExplorerView } from '../components/CareerExplorerView.tsx';
import { NovaMentorView } from '../components/NovaMentorView.tsx';
import { api } from '../lib/api.ts';
import { createMockStudent } from './fixtures.ts';

vi.mock('../lib/api.ts', () => ({
  api: {
    sendNovaMessage: vi.fn(),
    clearNovaChat: vi.fn(),
    bustMyth: vi.fn(),
    runWhatIf: vi.fn(),
    generateParentReport: vi.fn(),
  },
}));

describe('NovaMentorView & CareerExplorerView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sends starter prompt to Nova, ignores blank input, and surfaces API errors cleanly', async () => {
    const user = userEvent.setup();
    const onStudentUpdate = vi.fn();
    const student = createMockStudent({ chatHistory: [] });

    const updatedStudent = createMockStudent({
      chatHistory: [
        {
          id: 'm1',
          role: 'user',
          content: 'I am interested in computers, but I am not good at mathematics.',
          timestamp: '2026-12-01T10:00:00.000Z',
        },
        {
          id: 'm2',
          role: 'assistant',
          content: 'That is completely okay! Let us explore UI/UX and front-end tech.',
          timestamp: '2026-12-01T10:00:01.000Z',
        },
      ],
    });

    vi.mocked(api.sendNovaMessage)
      .mockResolvedValueOnce({
        student: updatedStudent,
        reply: 'That is completely okay!',
      })
      .mockRejectedValueOnce(new Error('Network error reaching Nova'));

    const { rerender } = render(
      <NovaMentorView student={student} onStudentUpdate={onStudentUpdate} />
    );

    // Send button is disabled for empty/whitespace input
    const sendBtn = screen.getByRole('button', { name: /Send/i });
    expect(sendBtn).toBeDisabled();
    await user.type(screen.getByPlaceholderText(/Ask Nova about careers/i), '   ');
    expect(sendBtn).toBeDisabled();

    // Click starter prompt
    await user.click(
      screen.getByRole('button', {
        name: /I am interested in computers, but I am not good at mathematics\./i,
      })
    );

    await waitFor(() => {
      expect(api.sendNovaMessage).toHaveBeenCalledWith(
        'I am interested in computers, but I am not good at mathematics.'
      );
      expect(onStudentUpdate).toHaveBeenCalledWith(updatedStudent);
    });

    // Re-render with updated chat history and test error handling on follow-up message
    rerender(<NovaMentorView student={updatedStudent} onStudentUpdate={onStudentUpdate} />);
    expect(
      screen.getByText('That is completely okay! Let us explore UI/UX and front-end tech.')
    ).toBeInTheDocument();

    const input = screen.getByPlaceholderText(/Ask Nova about careers/i);
    await user.clear(input);
    await user.type(input, 'What next?');
    await user.click(screen.getByRole('button', { name: /Send/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Network error reaching Nova');
    // Failed message stays in input so student doesn't lose their question
    expect(input).toHaveValue('What next?');
  });

  it('filters Career Dictionary terms and runs What-If simulator in CareerExplorerView', async () => {
    const user = userEvent.setup();
    const student = createMockStudent();

    vi.mocked(api.runWhatIf).mockResolvedValue({
      simulation: {
        fromCareer: 'UI/UX & Product Designer',
        toCareer: 'Corporate Law (CLAT)',
        streamImpact: 'CLAT is open to students from any Class 11–12 stream.',
        recommendedStreamAfter10: 'HEC (Humanities) or MEC',
        transferableSkills: ['Clear communication', 'Analytical reading'],
        newSkillsNeeded: ['Legal reasoning', 'Current affairs'],
        timelineChange: '5-year integrated BA LLB after Class 12',
        entranceExamShift: ['CLAT', 'AILET'],
        bridgePlan30Days: ['Read daily editorials', 'Solve 1 logical reasoning passage'],
        realityNote: 'Requires strong reading stamina.',
      },
    });

    render(<CareerExplorerView student={student} onStudentUpdate={vi.fn()} />);

    // What-If Simulator tab
    await user.click(screen.getByRole('button', { name: /What If\? Simulator/i }));
    await user.click(screen.getByRole('button', { name: 'Corporate Law (CLAT)' }));
    await user.click(screen.getByRole('button', { name: /Simulate Career Switch/i }));

    expect(await screen.findByText('Recommended: HEC (Humanities) or MEC')).toBeInTheDocument();
    expect(screen.getByText(/Legal reasoning/)).toBeInTheDocument();

    // Career Dictionary search & filter
    await user.click(screen.getByRole('button', { name: /Career Dictionary/i }));
    await user.type(screen.getByPlaceholderText(/Search MPC, CUET/i), 'UCEED');
    expect(screen.getByText('UCEED & NID DAT')).toBeInTheDocument();
    expect(screen.queryByText('BiPC (PCB)')).not.toBeInTheDocument();
  });
});
