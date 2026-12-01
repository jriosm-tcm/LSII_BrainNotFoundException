import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ProfileEditor } from '../ProfileEditor';
import { getProfile, updateProfile, uploadAvatar } from '../../api/profile';

jest.mock('../../api/profile', () => ({
  getProfile: jest.fn(), updateProfile: jest.fn(), uploadAvatar: jest.fn(),
}));

const auth = { email: 'alex@example.com', header: 'Basic example' };

describe('profile editing (US-03)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getProfile).mockResolvedValue({
      data: { email: auth.email, description: 'Old biography', avatarUrl: '' },
    } as never);
    jest.mocked(updateProfile).mockResolvedValue({ data: {} } as never);
    jest.mocked(uploadAvatar).mockResolvedValue({
      data: { avatarUrl: '/api/profile/avatar/new.png' },
    } as never);
  });

  it('loads, edits and saves the profile', async () => {
    render(<ProfileEditor auth={auth} />);
    expect(await screen.findByDisplayValue('Old biography')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('About you'), { target: { value: 'New biography' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(updateProfile).toHaveBeenCalledWith(
      { description: 'New biography', avatarUrl: '' }, auth.header,
    ));
    expect(await screen.findByRole('status')).toHaveTextContent('Profile saved successfully');
  });

  it('uploads avatar before saving profile', async () => {
    const onAvatarChange = jest.fn();
    render(<ProfileEditor auth={auth} onAvatarChange={onAvatarChange} />);
    await screen.findByDisplayValue('Old biography');
    const file = new File(['mock-image'], 'avatar.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Choose profile picture'), {
      target: { files: [file] },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(uploadAvatar).toHaveBeenCalledWith(file, auth.header));
    await waitFor(() => expect(onAvatarChange).toHaveBeenCalledWith('/api/profile/avatar/new.png'));
  });

  it('reports server failure', async () => {
    jest.mocked(updateProfile).mockRejectedValue(new Error('server error'));
    render(<ProfileEditor auth={auth} />);
    await screen.findByDisplayValue('Old biography');
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Could not save profile');
  });
});
