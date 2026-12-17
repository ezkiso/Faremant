import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

export const getNewQuotesCount = cache(async () => {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from('quotes')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'nueva');

  if (error) {
    console.error('[getNewQuotesCount]', error.message);
    return 0;
  }

  return count ?? 0;
});
