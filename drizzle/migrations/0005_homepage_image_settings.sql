CREATE TABLE public.homepage_settings (
  id text PRIMARY KEY DEFAULT 'home' CHECK (id = 'home'),
  hero_image text NOT NULL DEFAULT ''
);
GRANT SELECT ON public.homepage_settings TO anon;
GRANT SELECT, INSERT, UPDATE ON public.homepage_settings TO authenticated;
GRANT ALL ON public.homepage_settings TO service_role;
ALTER TABLE public.homepage_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public homepage image" ON public.homepage_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert homepage image" ON public.homepage_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update homepage image" ON public.homepage_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));