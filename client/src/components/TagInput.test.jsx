import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TagInput } from './TagInput.jsx';

function Harness({ initial = [], max = 30 }) {
  const [value, setValue] = useState(initial);
  return <TagInput id="skills" value={value} onChange={setValue} max={max} placeholder="Add a skill" />;
}

describe('TagInput', () => {
  it('adds a tag on Enter', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.type(screen.getByPlaceholderText('Add a skill'), 'Laravel{Enter}');

    expect(screen.getByText('Laravel')).toBeInTheDocument();
  });

  it('rejects a duplicate regardless of casing', async () => {
    const user = userEvent.setup();
    render(<Harness initial={['React']} />);

    await user.type(screen.getByPlaceholderText('Add a skill'), 'react{Enter}');

    expect(screen.getAllByText(/react/i)).toHaveLength(1);
  });

  it('removes a tag with its remove button', async () => {
    const user = userEvent.setup();
    render(<Harness initial={['PHP', 'MySQL']} />);

    await user.click(screen.getByLabelText('Remove PHP'));

    expect(screen.queryByText('PHP')).not.toBeInTheDocument();
    expect(screen.getByText('MySQL')).toBeInTheDocument();
  });

  it('removes the last tag on Backspace in an empty input', async () => {
    const user = userEvent.setup();
    render(<Harness initial={['PHP', 'MySQL']} />);

    await user.click(screen.getByPlaceholderText('Add a skill'));
    await user.keyboard('{Backspace}');

    expect(screen.queryByText('MySQL')).not.toBeInTheDocument();
  });

  it('stops accepting tags at the limit', async () => {
    const user = userEvent.setup();
    render(<Harness initial={['One', 'Two']} max={2} />);

    const input = screen.getByPlaceholderText('Limit of 2 reached');
    expect(input).toBeDisabled();

    await user.type(input, 'Three{Enter}');
    expect(screen.queryByText('Three')).not.toBeInTheDocument();
  });
});
