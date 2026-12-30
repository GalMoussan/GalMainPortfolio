import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { track } from '@vercel/analytics';
import { FAQ } from '../FAQ';
import { baseFaqs } from '../../_content/faqs';
import type { FAQEntry } from '../../_lib/verticals/types';

vi.mock('@vercel/analytics', () => ({
  track: vi.fn(),
}));

const mockAdditionalFaqs: FAQEntry[] = [
  { question: 'Question 1?', answer: 'Answer 1.' },
  { question: 'Question 2?', answer: 'Answer 2.' },
];

describe('FAQ', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists the base questions, then the vertical’s own', () => {
    render(<FAQ additionalFaqs={mockAdditionalFaqs} />);
    const questions = screen.getAllByRole('button').map((button) => button.textContent?.replace(/[+−]$/, ''));
    expect(questions).toEqual([...baseFaqs.en.map((faq) => faq.question), 'Question 1?', 'Question 2?']);
  });

  it('keeps every answer closed until its question is clicked', () => {
    render(<FAQ additionalFaqs={mockAdditionalFaqs} />);
    expect(screen.getByText('Answer 1.')).not.toBeVisible();

    const question = screen.getByRole('button', { name: /Question 1\?/ });
    fireEvent.click(question);
    expect(screen.getByText('Answer 1.')).toBeVisible();
    expect(question).toHaveAttribute('aria-expanded', 'true');
    expect(question).toHaveTextContent('−');
  });

  it('closes an answer when its question is clicked again', () => {
    render(<FAQ additionalFaqs={mockAdditionalFaqs} />);
    const question = screen.getByRole('button', { name: /Question 1\?/ });
    fireEvent.click(question);
    fireEvent.click(question);
    expect(screen.getByText('Answer 1.')).not.toBeVisible();
    expect(question).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens one answer at a time', () => {
    render(<FAQ additionalFaqs={mockAdditionalFaqs} />);
    fireEvent.click(screen.getByRole('button', { name: /Question 1\?/ }));
    fireEvent.click(screen.getByRole('button', { name: /Question 2\?/ }));
    expect(screen.getByText('Answer 1.')).not.toBeVisible();
    expect(screen.getByText('Answer 2.')).toBeVisible();
  });

  it('tracks opening a question, not closing it', () => {
    render(<FAQ additionalFaqs={mockAdditionalFaqs} />);
    const question = screen.getByRole('button', { name: /Question 1\?/ });
    fireEvent.click(question);
    fireEvent.click(question);
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('faq_open', { question: 'Question 1?' });
  });
});
