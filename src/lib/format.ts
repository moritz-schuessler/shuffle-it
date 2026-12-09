export const formatDuration = (durationMs: number) => {
  const totalMinutes = Math.round(durationMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes} min`;
  }

  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
};

export const formatCount = (count: number, singular: string) =>
  `${count} ${count === 1 ? singular : `${singular}s`}`;

export const formatTrackDuration = (durationMs: number) => {
  const totalSeconds = Math.round(durationMs / 1000);
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');

  return `${Math.floor(totalSeconds / 60)}:${seconds}`;
};
