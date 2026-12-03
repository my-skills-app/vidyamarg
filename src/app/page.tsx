'use client';

import dynamic from 'next/dynamic';
import { AppBootScreen } from '@/components/common/AppBootScreen';

const App = dynamic(() => import('@/App'), {
  ssr: false,
  loading: () => <AppBootScreen phase="starting" />,
});

export default function Home() {
  return <App />;
}
