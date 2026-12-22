import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import { PetFormModal } from '../components/PetFormModal';

describe('PetFormModal', () => {
  it('validates required fields and submits trimmed payload', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <PetFormModal
        open
        editingPet={null}
        onClose={onClose}
        onCreate={onCreate}
        onUpdate={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Register Pet' }));
    expect(screen.getByText('Pet name is required.')).toBeInTheDocument();
    expect(screen.getByText('Owner name is required.')).toBeInTheDocument();
    expect(onCreate).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Pet ID/i), '  DOG-77  ');
    await user.type(screen.getByLabelText(/Pet Name/i), '  Maple  ');
    await user.type(screen.getByLabelText(/Breed/i), 'Beagle');
    await user.clear(screen.getByLabelText(/Age/i));
    await user.type(screen.getByLabelText(/Age/i), '3');
    await user.type(screen.getByLabelText(/Owner Name/i), 'Taylor');
    await user.type(screen.getByLabelText(/Contact Info/i), 'taylor@example.com');
    await user.click(screen.getByRole('button', { name: 'Register Pet' }));

    await waitFor(() => {
      expect(onCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'DOG-77',
          name: 'Maple',
          species: 'Dog',
          breed: 'Beagle',
          age: 3,
          ownerName: 'Taylor',
          contactInfo: 'taylor@example.com',
        }),
        'bella',
      );
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('displays server duplicate ID error message', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn().mockRejectedValue(new ApiError(409, "A pet with ID 'PET-001' is already registered."));

    render(
      <PetFormModal
        open
        editingPet={null}
        onClose={vi.fn()}
        onCreate={onCreate}
        onUpdate={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText(/Pet ID/i), 'PET-001');
    await user.type(screen.getByLabelText(/Pet Name/i), 'Dupe');
    await user.type(screen.getByLabelText(/Owner Name/i), 'Chris');
    await user.type(screen.getByLabelText(/Contact Info/i), '555-0101');
    await user.click(screen.getByRole('button', { name: 'Register Pet' }));

    expect(await screen.findByText(/already registered/i)).toBeInTheDocument();
  });
});
