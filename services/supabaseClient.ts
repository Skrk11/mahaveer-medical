
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://azhswywgjxuioaefskjb.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_gUJ0NNf1iXFbbQzWwuG0eQ_hTFWzF3C';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
