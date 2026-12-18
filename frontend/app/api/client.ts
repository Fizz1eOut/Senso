import { useSupabaseClient } from '#imports';
import type { Database } from '../../types/database';

export const client = () => useSupabaseClient<Database>();
