import { generateThumbnail } from '../utils/generateThumbnail';

describe('browser thumbnail generation', () => {
  let video: HTMLVideoElement;
  let canvas: HTMLCanvasElement;
  let createUrl: jest.Mock;
  let revokeUrl: jest.Mock;
  let drawImage: jest.Mock;
  let blob: Blob | null;
  let originalCreate: PropertyDescriptor | undefined;
  let originalRevoke: PropertyDescriptor | undefined;
  const file = new File(['video'], 'sample.mp4', { type: 'video/mp4' });

  beforeEach(() => {
    jest.useFakeTimers();
    originalCreate = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
    originalRevoke = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
    createUrl = jest.fn(() => 'blob:test-video');
    revokeUrl = jest.fn();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createUrl });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeUrl });
    video = document.createElement('video');
    canvas = document.createElement('canvas');
    Object.defineProperties(video, {
      videoWidth: { configurable: true, value: 960 },
      videoHeight: { configurable: true, value: 540 },
      duration: { configurable: true, value: 4 },
    });
    jest.spyOn(video, 'load').mockImplementation(() => {});
    drawImage = jest.fn();
    jest.spyOn(canvas, 'getContext').mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D);
    blob = new Blob(['image'], { type: 'image/webp' });
    jest.spyOn(canvas, 'toBlob').mockImplementation(callback => callback(blob));
    const createElement = document.createElement.bind(document);
    jest.spyOn(document, 'createElement').mockImplementation((tagName: string, options?: ElementCreationOptions) =>
      tagName === 'video' ? video : tagName === 'canvas' ? canvas : createElement(tagName, options));
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllTimers();
    jest.useRealTimers();
    if (originalCreate) Object.defineProperty(URL, 'createObjectURL', originalCreate);
    else Reflect.deleteProperty(URL, 'createObjectURL');
    if (originalRevoke) Object.defineProperty(URL, 'revokeObjectURL', originalRevoke);
    else Reflect.deleteProperty(URL, 'revokeObjectURL');
  });

  it('seeks to a frame, scales it, creates WebP and releases the object URL', async () => {
    const result = generateThumbnail(file);
    video.dispatchEvent(new Event('loadeddata'));
    expect(video.currentTime).toBe(1);
    video.dispatchEvent(new Event('seeked'));
    const output = await result;
    expect(output.name).toBe('sample-thumbnail.webp');
    expect(output.type).toBe('image/webp');
    expect(drawImage).toHaveBeenCalledWith(video, 0, 0, 480, 270);
    expect(revokeUrl).toHaveBeenCalledTimes(1);
    expect(video.hasAttribute('src')).toBe(false);
  });

  it('captures immediately for a very short video', async () => {
    Object.defineProperty(video, 'duration', { value: 0.1 });
    const result = generateThumbnail(file);
    video.dispatchEvent(new Event('loadeddata'));
    expect((await result).type).toBe('image/webp');
    expect(video.currentTime).toBe(0);
  });

  it('rejects a video without readable dimensions', async () => {
    Object.defineProperty(video, 'videoWidth', { value: 0 });
    const result = generateThumbnail(file);
    const check = expect(result).rejects.toThrow('readable image');
    video.dispatchEvent(new Event('loadeddata'));
    video.dispatchEvent(new Event('seeked'));
    await check;
    expect(revokeUrl).toHaveBeenCalledTimes(1);
  });

  it('rejects a missing canvas context', async () => {
    jest.mocked(canvas.getContext).mockReturnValue(null);
    const result = generateThumbnail(file);
    const check = expect(result).rejects.toThrow('Unable to generate');
    video.dispatchEvent(new Event('loadeddata'));
    video.dispatchEvent(new Event('seeked'));
    await check;
  });

  it.each([null, new Blob(['png'], { type: 'image/png' }),
    new Blob([new Uint8Array(2 * 1024 * 1024 + 1)], { type: 'image/webp' })])(
    'rejects unsupported or oversized output', async output => {
      blob = output;
      const result = generateThumbnail(file);
      const check = expect(result).rejects.toThrow('WebP thumbnail under 2 MB');
      video.dispatchEvent(new Event('loadeddata'));
      video.dispatchEvent(new Event('seeked'));
      await check;
      expect(revokeUrl).toHaveBeenCalledTimes(1);
    });

  it('reports decoder errors and does not settle twice', async () => {
    const result = generateThumbnail(file);
    const check = expect(result).rejects.toThrow('Could not read');
    video.dispatchEvent(new Event('error'));
    video.dispatchEvent(new Event('error'));
    await check;
    expect(revokeUrl).toHaveBeenCalledTimes(1);
  });

  it('times out a decoder that never produces a frame', async () => {
    const result = generateThumbnail(file);
    const check = expect(result).rejects.toThrow('Could not decode');
    jest.advanceTimersByTime(15000);
    await check;
    expect(revokeUrl).toHaveBeenCalledTimes(1);
  });
});
