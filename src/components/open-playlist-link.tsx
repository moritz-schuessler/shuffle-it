import { ExternalLinkIcon } from '@radix-ui/react-icons';

import { buttonVariants } from '@/components/ui/button';
import usePlaylist from '@/hooks/use-playlist';

interface Props {
  label?: string;
  className?: string;
}

// Only rendered in playlist mode; the playlist query is cached from the sync.
const OpenPlaylistLink = ({ label = 'Open in Spotify', className }: Props) => {
  const { data: playlist } = usePlaylist({ enabled: true });

  if (!playlist) {
    return null;
  }

  return (
    <a
      href={playlist.external_urls.spotify}
      target='_blank'
      rel='noreferrer'
      aria-label={`Open the playlist “${playlist.name}” in Spotify`}
      className={buttonVariants({
        variant: 'outline',
        size: 'sm',
        shape: 'pill',
        className,
      })}
    >
      {label}
      <ExternalLinkIcon aria-hidden />
    </a>
  );
};

export default OpenPlaylistLink;
