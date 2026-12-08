export const formatDuration = (durationMs: number) => {
  const totalMinutes = Math.round(durationMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes} min`;
  }

  return `${hours} h ${minutes.toString().padStart(2, '0')} min`;
};

export const formatCount = (count: number, singular: string) =>
  `${count} ${count === 1 ? singular : `${singular}s`}`;
