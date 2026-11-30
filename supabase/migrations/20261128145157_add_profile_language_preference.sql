ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS language_preference text;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'profiles_language_preference_check'
          AND conrelid = 'public.profiles'::regclass
    ) THEN
        ALTER TABLE public.profiles
        ADD CONSTRAINT profiles_language_preference_check
        CHECK (
            language_preference IS NULL
            OR language_preference IN ('en', 'pa', 'hi')
        );
    END IF;
END
$$;

GRANT UPDATE (language_preference)
ON public.profiles TO authenticated;
