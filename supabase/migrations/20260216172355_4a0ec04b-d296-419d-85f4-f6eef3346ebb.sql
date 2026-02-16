
-- =============================================
-- 1. ROLE ENUM & USER_ROLES TABLE
-- =============================================
CREATE TYPE public.app_role AS ENUM ('customer', 'vendor');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 2. PROFILES TABLE
-- =============================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  preferred_language TEXT DEFAULT 'en',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 3. VENDORS TABLE
-- =============================================
CREATE TABLE public.vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  business_name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 4. HOTELS TABLE
-- =============================================
CREATE TABLE public.hotels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID REFERENCES public.vendors(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  address TEXT,
  city TEXT,
  country TEXT,
  image_url TEXT,
  rating NUMERIC(2,1) DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 5. ROOMS TABLE
-- =============================================
CREATE TABLE public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotel_id UUID REFERENCES public.hotels(id) ON DELETE CASCADE NOT NULL,
  room_number TEXT,
  room_type TEXT NOT NULL DEFAULT 'standard',
  description TEXT,
  price_per_night NUMERIC(10,2) NOT NULL,
  capacity INT DEFAULT 2,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 6. HOTEL_BOOKINGS TABLE
-- =============================================
CREATE TABLE public.hotel_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  hotel_id UUID REFERENCES public.hotels(id) ON DELETE CASCADE NOT NULL,
  room_id UUID REFERENCES public.rooms(id) ON DELETE CASCADE NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  total_price NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.hotel_bookings ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 7. TRAVEL_SERVICES TABLE
-- =============================================
CREATE TABLE public.travel_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID REFERENCES public.vendors(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  origin TEXT,
  destination TEXT,
  price NUMERIC(10,2) NOT NULL,
  departure_date DATE,
  return_date DATE,
  transport_type TEXT DEFAULT 'flight',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.travel_services ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 8. TRAVEL_BOOKINGS TABLE
-- =============================================
CREATE TABLE public.travel_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  service_id UUID REFERENCES public.travel_services(id) ON DELETE CASCADE NOT NULL,
  total_price NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.travel_bookings ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 9. MONUMENTS TABLE
-- =============================================
CREATE TABLE public.monuments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  city TEXT,
  country TEXT,
  image_url TEXT,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.monuments ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 10. MONUMENT_RATINGS TABLE
-- =============================================
CREATE TABLE public.monument_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  monument_id UUID REFERENCES public.monuments(id) ON DELETE CASCADE NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.monument_ratings ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 11. ITINERARIES TABLE
-- =============================================
CREATE TABLE public.itineraries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  destinations JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 12. BILLING TABLE
-- =============================================
CREATE TABLE public.billing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  hotel_booking_id UUID REFERENCES public.hotel_bookings(id) ON DELETE SET NULL,
  travel_booking_id UUID REFERENCES public.travel_bookings(id) ON DELETE SET NULL,
  amount NUMERIC(10,2) NOT NULL,
  payment_method TEXT DEFAULT 'card',
  status TEXT NOT NULL DEFAULT 'pending',
  invoice_number TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.billing ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 13. EMERGENCY_LOGS TABLE
-- =============================================
CREATE TABLE public.emergency_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  emergency_type TEXT NOT NULL,
  description TEXT,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  status TEXT NOT NULL DEFAULT 'reported',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.emergency_logs ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 14. HELPER FUNCTIONS (SECURITY DEFINER)
-- =============================================

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.is_vendor_of_hotel(_user_id UUID, _hotel_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.hotels h
    JOIN public.vendors v ON h.vendor_id = v.id
    WHERE h.id = _hotel_id AND v.profile_id = _user_id
  )
$$;

CREATE OR REPLACE FUNCTION public.is_vendor_of_service(_user_id UUID, _service_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.travel_services ts
    JOIN public.vendors v ON ts.vendor_id = v.id
    WHERE ts.id = _service_id AND v.profile_id = _user_id
  )
$$;

-- =============================================
-- 15. AUTO-CREATE PROFILE ON SIGNUP
-- =============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  
  -- Assign role from metadata or default to customer
  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    COALESCE((NEW.raw_user_meta_data->>'role')::app_role, 'customer')
  );
  
  -- If vendor, create vendor profile
  IF COALESCE(NEW.raw_user_meta_data->>'role', 'customer') = 'vendor' THEN
    INSERT INTO public.vendors (profile_id, business_name)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'business_name', 'My Business'));
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- 16. UPDATED_AT TRIGGER
-- =============================================

CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_vendors_updated_at BEFORE UPDATE ON public.vendors FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_hotels_updated_at BEFORE UPDATE ON public.hotels FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON public.rooms FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_hotel_bookings_updated_at BEFORE UPDATE ON public.hotel_bookings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_travel_services_updated_at BEFORE UPDATE ON public.travel_services FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_travel_bookings_updated_at BEFORE UPDATE ON public.travel_bookings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_monuments_updated_at BEFORE UPDATE ON public.monuments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_monument_ratings_updated_at BEFORE UPDATE ON public.monument_ratings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_itineraries_updated_at BEFORE UPDATE ON public.itineraries FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_billing_updated_at BEFORE UPDATE ON public.billing FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- =============================================
-- 17. RLS POLICIES
-- =============================================

-- PROFILES
CREATE POLICY "Anyone authenticated can view profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- USER_ROLES
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

-- VENDORS
CREATE POLICY "Anyone can view vendors" ON public.vendors FOR SELECT TO authenticated USING (true);
CREATE POLICY "Vendors can update own profile" ON public.vendors FOR UPDATE TO authenticated USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());

-- HOTELS (public read, vendor CRUD on own)
CREATE POLICY "Anyone can view hotels" ON public.hotels FOR SELECT USING (true);
CREATE POLICY "Vendors can insert hotels" ON public.hotels FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.vendors WHERE id = vendor_id AND profile_id = auth.uid())
);
CREATE POLICY "Vendors can update own hotels" ON public.hotels FOR UPDATE TO authenticated USING (public.is_vendor_of_hotel(auth.uid(), id));
CREATE POLICY "Vendors can delete own hotels" ON public.hotels FOR DELETE TO authenticated USING (public.is_vendor_of_hotel(auth.uid(), id));

-- ROOMS (public read, vendor CRUD on own hotel's rooms)
CREATE POLICY "Anyone can view rooms" ON public.rooms FOR SELECT USING (true);
CREATE POLICY "Vendors can insert rooms" ON public.rooms FOR INSERT TO authenticated WITH CHECK (public.is_vendor_of_hotel(auth.uid(), hotel_id));
CREATE POLICY "Vendors can update own rooms" ON public.rooms FOR UPDATE TO authenticated USING (public.is_vendor_of_hotel(auth.uid(), hotel_id));
CREATE POLICY "Vendors can delete own rooms" ON public.rooms FOR DELETE TO authenticated USING (public.is_vendor_of_hotel(auth.uid(), hotel_id));

-- HOTEL_BOOKINGS
CREATE POLICY "Customers can view own bookings" ON public.hotel_bookings FOR SELECT TO authenticated USING (customer_id = auth.uid() OR public.is_vendor_of_hotel(auth.uid(), hotel_id));
CREATE POLICY "Customers can create bookings" ON public.hotel_bookings FOR INSERT TO authenticated WITH CHECK (customer_id = auth.uid() AND public.has_role(auth.uid(), 'customer'));
CREATE POLICY "Customers can update own bookings" ON public.hotel_bookings FOR UPDATE TO authenticated USING (customer_id = auth.uid());

-- TRAVEL_SERVICES (public read, vendor CRUD on own)
CREATE POLICY "Anyone can view travel services" ON public.travel_services FOR SELECT USING (true);
CREATE POLICY "Vendors can insert travel services" ON public.travel_services FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.vendors WHERE id = vendor_id AND profile_id = auth.uid())
);
CREATE POLICY "Vendors can update own services" ON public.travel_services FOR UPDATE TO authenticated USING (public.is_vendor_of_service(auth.uid(), id));
CREATE POLICY "Vendors can delete own services" ON public.travel_services FOR DELETE TO authenticated USING (public.is_vendor_of_service(auth.uid(), id));

-- TRAVEL_BOOKINGS
CREATE POLICY "Customers can view own travel bookings" ON public.travel_bookings FOR SELECT TO authenticated USING (customer_id = auth.uid() OR public.is_vendor_of_service(auth.uid(), service_id));
CREATE POLICY "Customers can create travel bookings" ON public.travel_bookings FOR INSERT TO authenticated WITH CHECK (customer_id = auth.uid() AND public.has_role(auth.uid(), 'customer'));
CREATE POLICY "Customers can update own travel bookings" ON public.travel_bookings FOR UPDATE TO authenticated USING (customer_id = auth.uid());

-- MONUMENTS (public read)
CREATE POLICY "Anyone can view monuments" ON public.monuments FOR SELECT USING (true);

-- MONUMENT_RATINGS
CREATE POLICY "Anyone can view ratings" ON public.monument_ratings FOR SELECT USING (true);
CREATE POLICY "Customers can create ratings" ON public.monument_ratings FOR INSERT TO authenticated WITH CHECK (customer_id = auth.uid() AND public.has_role(auth.uid(), 'customer'));
CREATE POLICY "Customers can update own ratings" ON public.monument_ratings FOR UPDATE TO authenticated USING (customer_id = auth.uid());
CREATE POLICY "Customers can delete own ratings" ON public.monument_ratings FOR DELETE TO authenticated USING (customer_id = auth.uid());

-- ITINERARIES (private to customer)
CREATE POLICY "Customers can view own itineraries" ON public.itineraries FOR SELECT TO authenticated USING (customer_id = auth.uid());
CREATE POLICY "Customers can create itineraries" ON public.itineraries FOR INSERT TO authenticated WITH CHECK (customer_id = auth.uid());
CREATE POLICY "Customers can update own itineraries" ON public.itineraries FOR UPDATE TO authenticated USING (customer_id = auth.uid());
CREATE POLICY "Customers can delete own itineraries" ON public.itineraries FOR DELETE TO authenticated USING (customer_id = auth.uid());

-- BILLING (private to customer)
CREATE POLICY "Customers can view own billing" ON public.billing FOR SELECT TO authenticated USING (customer_id = auth.uid());
CREATE POLICY "Customers can create billing records" ON public.billing FOR INSERT TO authenticated WITH CHECK (customer_id = auth.uid());

-- EMERGENCY_LOGS
CREATE POLICY "Users can create emergency logs" ON public.emergency_logs FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can view own emergency logs" ON public.emergency_logs FOR SELECT TO authenticated USING (user_id = auth.uid());

-- =============================================
-- 18. SEED MONUMENT DATA
-- =============================================

INSERT INTO public.monuments (name, description, city, country, latitude, longitude, image_url) VALUES
('Colosseum', 'Ancient amphitheater in the center of Rome, built of concrete and sand.', 'Rome', 'Italy', 41.8902102, 12.4922309, 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600'),
('Eiffel Tower', 'Wrought-iron lattice tower on the Champ de Mars in Paris.', 'Paris', 'France', 48.8583701, 2.2944813, 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=600'),
('Sagrada Familia', 'Large unfinished basilica designed by Antoni Gaudí.', 'Barcelona', 'Spain', 41.4036299, 2.1743558, 'https://images.unsplash.com/photo-1583779457711-ab081ae9c060?w=600'),
('Parthenon', 'Former temple on the Athenian Acropolis dedicated to Athena.', 'Athens', 'Greece', 37.9715323, 23.7267166, 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=600'),
('Taj Mahal', 'Ivory-white marble mausoleum on the right bank of the Yamuna.', 'Agra', 'India', 27.1751448, 78.0421422, 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=600');
