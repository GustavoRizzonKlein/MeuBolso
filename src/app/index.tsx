import { Redirect } from 'expo-router';

import { useAuth } from '@/contexts/auth-context';

export default function Index() {
  const { usuario } = useAuth();
  return <Redirect href={usuario ? '/inicio' : '/login'} />;
}
