CREATE TABLE public.products (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  brand text NOT NULL DEFAULT '',
  category text NOT NULL,
  price numeric NOT NULL,
  old numeric,
  image text NOT NULL DEFAULT '',
  badge text,
  "desc" text,
  in_stock boolean NOT NULL DEFAULT true,
  active boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
GRANT USAGE ON SEQUENCE public.products_id_seq TO authenticated;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads active products" ON public.products FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins insert products" ON public.products FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update products" ON public.products FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete products" ON public.products FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
INSERT INTO public.products (name,brand,category,price,old,image,badge,"desc",sort) VALUES
('سيروم النياسيناميد 10% والزنك 1%','The Ordinary','skin',55,69,'@serum','الأكثر طلباً','لتضييق المسام وتوازن إفراز الدهون',1),
('إكسير الورد الدمشقي والسكوالين','Nadi Atelier','skin',68,NULL,'@rose','إصدار حصري','زيت نباتي فاخر لنضارة ونعومة البشرة',2),
('كريم الترطيب المعزز بالسيراميد','CeraVe','skin',145,NULL,'@cerave','يوصى به طبياً','ترطيب عميق وترميم للحاجز الواقي',3),
('واقي الشمس أنثيليوس يو في مونيور 400','La Roche-Posay','skin',78,92,'@sunscreen','خصم 15%','حماية عالية بملمس خفيف غير دهني',4),
('خلاصة الحلزون المتطورة 96%','COSRX','skin',90,NULL,'@snail','ترند كوري','ترطيب وتجديد مكثف للبشرة الحساسة',5),
('ألفا أربوتين 2% + حمض الهيالورونيك','The Ordinary','skin',95,NULL,'@arbutin','مكافحة تصبغات','يساعد على توحيد لون البشرة',6),
('ماسكارا تكثيف وتطويل فائقة السواد','Essence','makeup',39,49,'@categoryMakeup','خصم 20%','لرموش كثيفة وطويلة بلا تكتل',7),
('أحمر شفاه مطفي ثابت 8 ساعات','Maybelline','makeup',45,NULL,'@categoryMakeup','الأكثر طلباً','درجات دافئة بتغطية كاملة وثبات طويل',8),
('باليت ظلال العيون 12 لون','Nadi Atelier','makeup',189,NULL,'@categoryMakeup','إصدار حصري','ألوان ترابية مطفية ولامعة لعيون آسرة',9),
('كريم أساس عالي التغطية','Maybelline','makeup',72,NULL,'@categoryMakeup','ملمس طبيعي','تغطية مثالية تدوم طويلاً بملمس خفيف',10),
('سيروم الأرجان للشعر التالف','Nadi Atelier','hair',59,74,'@categoryHair','خصم 20%','لمعان ونعومة فورية وتغذية عميقة',11),
('ماسك الكيراتين لإصلاح التقصف','Olaplex','hair',165,NULL,'@categoryHair','يوصى به الصالونات','يرمم الشعر التالف من الداخل خلال دقائق',12),
('شامبو خالٍ من السلفات للتساقط','Dove','hair',38,NULL,'@categoryHair','لطيف للاستخدام اليومي','ينظف بلطف ويقوي جذور الشعر',13),
('زيت جوز الهند العضوي للتغذية','Nadi Atelier','hair',49,NULL,'@categoryHair','ترطيب مكثف','تغذية عميقة لشعر أكثر كثافة ولمعاناً',14),
('لوشن الجسم بزبدة الشيا','Nivea','body',32,NULL,'@categorySkin','ترطيب 48 ساعة','نعومة فورية تناسب كل أنواع البشرة',15),
('مقشر البنفسج والسكر البني','Nadi Atelier','body',45,55,'@editorial','خصم 18%','تقشير لطيف يترك بشرتكِ ناعمة ومتجددة',16),
('مزيل عرق طبيعي بدون ألومنيوم','Nadi Atelier','body',40,NULL,'@categorySkin','حماية طبيعية','انتعاش يدوم مع مكونات نباتية لطيفة',17),
('عطر الورد الدمشقي الفاخر','Nadi Atelier','perfume',220,NULL,'@categoryPerfume','إصدار حصري','عبق الورد الدمشقي بثبات استثنائي',18),
('عطر العود الملكي','Armaf','perfume',180,210,'@categoryPerfume','خصم 14%','مزيج فاخر من العود والمسك والعنبر',19),
('ميست الجسم المنعش بالفانيلا','Bath & Body','perfume',55,NULL,'@categoryPerfume','انتعاش يومي','رائحة حلوة دافئة ترافقكِ طوال اليوم',20),
('مجموعة فرش مكياج احترافية 12 قطعة','Real Techniques','tools',95,NULL,'@categoryMakeup','شعيرات ناعمة','فرش ناعمة لتوزيع مثالي بلا خطوط',21),
('مكواة تصفيف الشعر بالسيراميك','Remington','tools',210,250,'@categoryHair','خصم 16%','تسريحات ناعمة بحرارة متدرجة آمنة',22),
('طقم العناية بالأظافر ستانلس ستيل','Nadi Atelier','tools',25,NULL,'@categorySkin','أساسي','أدوات دقيقة لعناية أنيقة بالأظافر',23);