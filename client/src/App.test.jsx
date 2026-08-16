import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { api } from './lib/api.js';

// Only the network boundary is mocked. Everything between the form and the
// rendered output — validation, the resolver, the hook, the result panel — is real.
vi.mock('./lib/api.js', () => ({
  api: {
    generate: vi.fn(),
    regenerate: vi.fn(),
    refine: vi.fn(),
    regenerateSection: vi.fn(),
  },
  ApiError: class ApiError extends Error {},
}));

const generated = {
  title: 'Senior Laravel Developer',
  about: 'We are hiring a senior Laravel developer for the platform team.',
  responsibilities: ['Design and build Laravel services.'],
  requiredSkills: ['5+ years of PHP.'],
  preferredSkills: ['Docker.'],
  benefits: ['Remote work.'],
};

beforeEach(() => vi.clearAllMocks());

describe('App', () => {
  it('starts with an empty state', () => {
    render(<App />);
    expect(screen.getByText('No job description yet')).toBeInTheDocument();
  });

  it('generates and renders an editable job description', async () => {
    const user = userEvent.setup();
    api.generate.mockResolvedValue(generated);

    render(<App />);

    await user.type(screen.getByLabelText('Job title'), 'Senior Laravel Developer');
    await user.click(screen.getByRole('button', { name: /generate job description/i }));

    await waitFor(() => {
      expect(screen.getByDisplayValue(generated.about)).toBeInTheDocument();
    });

    // The form input reached the API in the validated shape.
    expect(api.generate).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Senior Laravel Developer', template: 'professional' }),
      expect.anything(),
    );
  });

  it('blocks submission when the title is missing', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /generate job description/i }));

    expect(await screen.findByText(/job title is required/i)).toBeInTheDocument();
    expect(api.generate).not.toHaveBeenCalled();
  });

  it('surfaces a failure without losing the form', async () => {
    const user = userEvent.setup();
    api.generate.mockRejectedValue(new Error('Unable to generate the job description.'));

    render(<App />);

    await user.type(screen.getByLabelText('Job title'), 'Backend Engineer');
    await user.click(screen.getByRole('button', { name: /generate job description/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/unable to generate/i);
    expect(screen.getByLabelText('Job title')).toHaveValue('Backend Engineer');
  });
});
