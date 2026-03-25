
-- Tipo azienda enum
CREATE TYPE public.tipo_azienda AS ENUM ('cliente', 'fornitore', 'entrambi');

-- Tabella aziende (clienti e fornitori)
CREATE TABLE public.aziende (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo tipo_azienda NOT NULL DEFAULT 'cliente',
  indirizzo TEXT,
  citta TEXT,
  cap TEXT,
  provincia TEXT,
  telefono TEXT,
  email TEXT,
  sito_web TEXT,
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabella contatti (persone referenti di un'azienda)
CREATE TABLE public.contatti (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  azienda_id UUID NOT NULL REFERENCES public.aziende(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  cognome TEXT NOT NULL,
  ruolo TEXT,
  email TEXT,
  telefono TEXT,
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Categorie prodotto
CREATE TABLE public.categorie_prodotto (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  descrizione TEXT
);

-- Prodotti
CREATE TABLE public.prodotti (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  categoria_id UUID NOT NULL REFERENCES public.categorie_prodotto(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  descrizione TEXT,
  codice TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Fornitori-Categorie (max 2 categorie per fornitore, enforced via trigger)
CREATE TABLE public.fornitori_categorie (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  fornitore_id UUID NOT NULL REFERENCES public.aziende(id) ON DELETE CASCADE,
  categoria_id UUID NOT NULL REFERENCES public.categorie_prodotto(id) ON DELETE CASCADE,
  UNIQUE(fornitore_id, categoria_id)
);

-- Trigger per limitare max 2 categorie per fornitore
CREATE OR REPLACE FUNCTION public.check_max_categorie_fornitore()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT COUNT(*) FROM public.fornitori_categorie WHERE fornitore_id = NEW.fornitore_id) >= 2 THEN
    RAISE EXCEPTION 'Un fornitore può avere al massimo 2 categorie di prodotto';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER enforce_max_categorie
BEFORE INSERT ON public.fornitori_categorie
FOR EACH ROW EXECUTE FUNCTION public.check_max_categorie_fornitore();

-- Interessi clienti (quali categorie interessano a quali clienti)
CREATE TABLE public.interessi_clienti (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID NOT NULL REFERENCES public.aziende(id) ON DELETE CASCADE,
  categoria_id UUID NOT NULL REFERENCES public.categorie_prodotto(id) ON DELETE CASCADE,
  UNIQUE(cliente_id, categoria_id)
);

-- Indici
CREATE INDEX idx_contatti_azienda ON public.contatti(azienda_id);
CREATE INDEX idx_prodotti_categoria ON public.prodotti(categoria_id);
CREATE INDEX idx_interessi_cliente ON public.interessi_clienti(cliente_id);
CREATE INDEX idx_fornitori_cat_fornitore ON public.fornitori_categorie(fornitore_id);

-- RLS (accesso pubblico per app interna)
ALTER TABLE public.aziende ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contatti ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorie_prodotto ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prodotti ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fornitori_categorie ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interessi_clienti ENABLE ROW LEVEL SECURITY;

-- Policy di accesso completo (app interna senza autenticazione utente)
CREATE POLICY "Accesso completo aziende" ON public.aziende FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Accesso completo contatti" ON public.contatti FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Accesso completo categorie" ON public.categorie_prodotto FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Accesso completo prodotti" ON public.prodotti FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Accesso completo fornitori_categorie" ON public.fornitori_categorie FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Accesso completo interessi" ON public.interessi_clienti FOR ALL USING (true) WITH CHECK (true);
