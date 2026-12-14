export function kingChapterProgress(
  top: number,
  height: number,
  viewportHeight: number,
) {
  return Math.max(0, Math.min(1, -top / Math.max(1, height - viewportHeight)));
}
