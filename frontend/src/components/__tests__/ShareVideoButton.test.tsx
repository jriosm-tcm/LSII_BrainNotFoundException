import { fireEvent, render, screen } from '@testing-library/react';
import { ShareVideoButton } from '../ShareVideoButton';

const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
afterEach(() => {
  if (original) Object.defineProperty(navigator, 'clipboard', original);
  else Reflect.deleteProperty(navigator, 'clipboard');
});

it('copies a canonical watch link without query parameters', async () => {
  const writeText = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  render(<ShareVideoButton videoId="42" />);
  fireEvent.click(screen.getByRole('button', { name: 'Share video' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Link copied');
  expect(writeText).toHaveBeenCalledWith(window.location.origin + '/watch/42');
});

it('shows a selectable link when clipboard access fails', async () => {
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: jest.fn().mockRejectedValue(new Error('Denied')) } });
  render(<ShareVideoButton videoId="42" />);
  fireEvent.click(screen.getByRole('button', { name: 'Share video' }));
  expect(await screen.findByLabelText('Copy this link manually')).toHaveValue(window.location.origin + '/watch/42');
});

it('shows the same fallback when clipboard is unavailable', async () => {
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
  render(<ShareVideoButton videoId="42" />);
  fireEvent.click(screen.getByRole('button', { name: 'Share video' }));
  expect(await screen.findByLabelText('Copy this link manually')).toHaveAttribute('readonly');
});
