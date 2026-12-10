import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { UploadVideoPage } from '../pages/UploadVideoPage';
import { VideoStateProvider } from '../state/VideoStateProvider';
import { uploadVideo, uploadVideoThumbnail } from '../api/videos';
import { generateThumbnail } from '../utils/generateThumbnail';

jest.mock('../api/videos', () => ({ uploadVideo: jest.fn(), uploadVideoThumbnail: jest.fn() }));
jest.mock('../utils/generateThumbnail', () => ({ generateThumbnail: jest.fn() }));

const video = new File(['mp4'], 'sample.mp4', { type: 'video/mp4' });
const thumbnail = new File(['cover'], 'cover.webp', { type: 'image/webp' });
let originalCreate: PropertyDescriptor | undefined;
let originalRevoke: PropertyDescriptor | undefined;

beforeEach(() => {
  jest.resetAllMocks();
  originalCreate = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
  originalRevoke = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
  Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: jest.fn(() => 'blob:preview') });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: jest.fn() });
  jest.mocked(uploadVideo).mockResolvedValue({ data: { id: '7', title: 'Tutorial' } } as never);
  jest.mocked(uploadVideoThumbnail).mockResolvedValue({ data: { thumbnailUrl: '/media/7.webp' } } as never);
  jest.mocked(generateThumbnail).mockResolvedValue(thumbnail);
});

afterEach(() => {
  if (originalCreate) Object.defineProperty(URL, 'createObjectURL', originalCreate);
  else Reflect.deleteProperty(URL, 'createObjectURL');
  if (originalRevoke) Object.defineProperty(URL, 'revokeObjectURL', originalRevoke);
  else Reflect.deleteProperty(URL, 'revokeObjectURL');
});

function mount() {
  return render(<MemoryRouter initialEntries={['/upload']}><VideoStateProvider>
    <Routes>
      <Route path="/upload" element={<UploadVideoPage />} />
      <Route path="/my-videos" element={<h1>My uploads</h1>} />
    </Routes>
  </VideoStateProvider></MemoryRouter>);
}

function selectVideo() {
  fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Tutorial' } });
  fireEvent.change(screen.getByLabelText(/Video file \(MP4/), { target: { files: [video] } });
}
function selectThumbnail(file: File) {
  fireEvent.change(screen.getByLabelText(/Video thumbnail \(optional/), { target: { files: [file] } });
}
function publish() {
  const form = screen.getByRole('button', { name: 'Publish video' }).closest('form');
  if (!form) throw new Error('Upload form not found');
  fireEvent.submit(form);
}

it('generates a preview, publishes the video and uploads its thumbnail', async () => {
  mount();
  const capture = screen.getByRole('button', { name: 'Use a frame from this video' });
  expect(capture).toBeDisabled();
  selectVideo();
  fireEvent.click(capture);
  expect(await screen.findByText(/Thumbnail generated from the video/)).toBeInTheDocument();
  expect(generateThumbnail).toHaveBeenCalledWith(video);
  expect(await screen.findByAltText('Video thumbnail preview')).toHaveAttribute('src', 'blob:preview');
  publish();
  expect(await screen.findByRole('heading', { name: 'My uploads' })).toBeInTheDocument();
  expect(uploadVideoThumbnail).toHaveBeenCalledWith('7', thumbnail);
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
});

it('reports thumbnail failure after publishing without uploading the video twice', async () => {
  jest.mocked(uploadVideoThumbnail).mockRejectedValue(new Error('offline'));
  mount();
  selectVideo();
  selectThumbnail(thumbnail);
  publish();
  expect(await screen.findByText(/video was published, but its thumbnail could not be uploaded/i)).toBeInTheDocument();
  expect(uploadVideo).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: 'Publish video' })).toBeDisabled();
  expect(screen.getByLabelText('Title')).toHaveValue('');
});

it.each([
  new File([], 'empty.webp', { type: 'image/webp' }),
  new File(['png'], 'cover.png', { type: 'image/png' }),
  new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'large.webp', { type: 'image/webp' }),
])('rejects invalid thumbnail before sending any upload', async file => {
  mount();
  selectVideo();
  selectThumbnail(file);
  publish();
  expect(await screen.findByText('Choose a WebP thumbnail up to 2 MB.')).toBeInTheDocument();
  expect(uploadVideo).not.toHaveBeenCalled();
  expect(uploadVideoThumbnail).not.toHaveBeenCalled();
});

it('reports decoding failure and allows another capture', async () => {
  jest.mocked(generateThumbnail).mockRejectedValueOnce(new Error('Unsupported codec'));
  mount();
  selectVideo();
  const capture = screen.getByRole('button', { name: 'Use a frame from this video' });
  fireEvent.click(capture);
  expect(await screen.findByText('Unsupported codec')).toBeInTheDocument();
  expect(capture).toBeEnabled();
  fireEvent.click(capture);
  expect(await screen.findByAltText('Video thumbnail preview')).toBeInTheDocument();
});

it('keeps the draft after an API rejection and shows the server error', async () => {
  jest.mocked(uploadVideo).mockRejectedValueOnce({ isAxiosError: true, response: { data: { error: 'File rejected' } } });
  mount();
  selectVideo();
  publish();
  expect(await screen.findByText('File rejected')).toBeInTheDocument();
  expect(screen.getByLabelText('Title')).toHaveValue('Tutorial');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Publish video' })).toBeEnabled());
});
