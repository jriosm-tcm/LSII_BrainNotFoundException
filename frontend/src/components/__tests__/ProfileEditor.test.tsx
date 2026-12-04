import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ProfileEditor } from '../ProfileEditor';
import { getProfile, updateProfile, uploadAvatar } from '../../api/profile';

jest.mock('../../api/profile', () => ({
  getProfile: jest.fn(),
  updateProfile: jest.fn(),
  uploadAvatar: jest.fn(),
}));

const auth = { email: 'alex@example.com' };

describe('profile editing (US-03)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getProfile).mockResolvedValue({
      data: { email: auth.email, username: 'alex', description: 'Old biography', avatarUrl: '' },
    } as never);
    jest.mocked(updateProfile).mockResolvedValue({
      data: { email: auth.email, username: 'alex', description: 'New biography', avatarUrl: '' },
    } as never);
    jest.mocked(uploadAvatar).mockResolvedValue({
      data: { avatarUrl: '/api/profile/avatar/new.png' },
    } as never);
  });

  it('loads, edits and saves the profile', async () => {
    render(<ProfileEditor auth={auth} />);
    expect(await screen.findByDisplayValue('Old biography')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('About you'), { target: { value: 'New biography' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(updateProfile).toHaveBeenCalledWith({ username: 'alex', description: 'New biography' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Profile saved successfully');
  });

  it('uploads avatar after saving profile', async () => {
    const onAvatarChange = jest.fn();
    render(<ProfileEditor auth={auth} onAvatarChange={onAvatarChange} />);
    await screen.findByDisplayValue('Old biography');
    const file = new File(['mock-image'], 'avatar.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Choose profile picture'), {
      target: { files: [file] },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(uploadAvatar).toHaveBeenCalledWith(file));
    await waitFor(() => expect(onAvatarChange).toHaveBeenCalledWith('/api/profile/avatar/new.png'));
  });

  it('reports server failure', async () => {
    jest.mocked(updateProfile).mockRejectedValue(new Error('server error'));
    render(<ProfileEditor auth={auth} />);
    await screen.findByDisplayValue('Old biography');
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Could not save profile');
  });

  it('updates the public name from the server response after saving', async () => {
    const onProfileChange = jest.fn();
    const profile = { email: auth.email, username: 'new_alex', description: 'Old biography', avatarUrl: '' };
    jest.mocked(updateProfile).mockResolvedValue({ data: profile } as never);
    render(<ProfileEditor auth={auth} onProfileChange={onProfileChange} />);
    await screen.findByDisplayValue('Old biography');
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'New_Alex' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(onProfileChange).toHaveBeenCalledWith(profile));
    expect(screen.getByLabelText('Username')).toHaveValue('new_alex');
  });

  it('shows a duplicate-name error without changing the session or uploading an avatar', async () => {
    const onProfileChange = jest.fn();
    jest.mocked(updateProfile).mockRejectedValue({
      isAxiosError: true,
      response: { status: 409, data: { error: 'Username already in use' } },
    });
    render(<ProfileEditor auth={auth} onProfileChange={onProfileChange} />);
    await screen.findByDisplayValue('Old biography');
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'occupied' } });
    fireEvent.change(screen.getByLabelText('Choose profile picture'), {
      target: { files: [new File(['image'], 'avatar.png', { type: 'image/png' })] },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Username already in use');
    expect(onProfileChange).not.toHaveBeenCalled();
    expect(uploadAvatar).not.toHaveBeenCalled();
  });
});
