import { describe, expect, it } from 'vitest';
import { pickVideoSource, shouldPlay, videoBlocked, type PlayState, type VideoFiles } from './hero-motion-rules';

/** Round 11 (client request 2): when a key page's hero clip may load and play (docs/qa/fixes/round11.md, "Hero motion"). */
describe('hero clip loading rules', () => {
  const free = { reducedMotion: false, saveData: false };

  it('lets the clip load only without reduced motion, Save-Data or a 2G connection', () => {
    expect(videoBlocked(free)).toBe(false);
    expect(videoBlocked({ ...free, effectiveType: '4g' })).toBe(false);
    expect(videoBlocked({ ...free, effectiveType: '3g' })).toBe(false);
    // Polish 0 (critique 11-0, issue 5): a phone on 3G keeps the poster (it drifts instead).
    expect(videoBlocked({ ...free, effectiveType: '3g', phone: true })).toBe(true);
    expect(videoBlocked({ ...free, effectiveType: '4g', phone: true })).toBe(false);
    expect(videoBlocked({ ...free, phone: true })).toBe(false);
    expect(videoBlocked({ ...free, reducedMotion: true })).toBe(true);
    expect(videoBlocked({ ...free, reducedMotion: true, effectiveType: '4g' })).toBe(true);
    expect(videoBlocked({ ...free, saveData: true })).toBe(true);
    expect(videoBlocked({ ...free, saveData: true, effectiveType: '4g' })).toBe(true);
    expect(videoBlocked({ ...free, effectiveType: '2g' })).toBe(true);
    expect(videoBlocked({ ...free, effectiveType: 'slow-2g' })).toBe(true);
  });

  it('plays only after the load, in view, in a visible tab, not paused and not blocked', () => {
    const ready: PlayState = { loaded: true, inView: true, hidden: false, paused: false, blocked: false };
    expect(shouldPlay(ready)).toBe(true);
    expect(shouldPlay({ ...ready, loaded: false })).toBe(false);
    expect(shouldPlay({ ...ready, inView: false })).toBe(false);
    expect(shouldPlay({ ...ready, hidden: true })).toBe(false);
    expect(shouldPlay({ ...ready, paused: true })).toBe(false);
    expect(shouldPlay({ ...ready, blocked: true })).toBe(false);
  });

  it('picks the phone crop on a phone and VP9 WebM where the browser plays it, else H.264 MP4', () => {
    const files: VideoFiles = ['/video/a.webm', '/video/a.mp4', '/video/a-phone.webm', '/video/a-phone.mp4'];
    expect(pickVideoSource(files, { phone: false, webm: true })).toBe('/video/a.webm');
    expect(pickVideoSource(files, { phone: false, webm: false })).toBe('/video/a.mp4');
    expect(pickVideoSource(files, { phone: true, webm: true })).toBe('/video/a-phone.webm');
    expect(pickVideoSource(files, { phone: true, webm: false })).toBe('/video/a-phone.mp4');
  });
});
