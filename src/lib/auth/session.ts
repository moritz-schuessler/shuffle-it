import { cache } from 'react';
import { headers } from 'next/headers';

import auth from '@/lib/auth/auth';

const getSession = cache(async () => {
  return await auth.api.getSession({ headers: await headers() });
});

export default getSession;
