CREATE TABLE public.payment_operator_status (
  operator text PRIMARY KEY,
  blocked boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT payment_operator_status_operator_check CHECK (operator IN ('mvola', 'airtel', 'orange'))
);

GRANT SELECT ON public.payment_operator_status TO authenticated;
GRANT ALL ON public.payment_operator_status TO service_role;

ALTER TABLE public.payment_operator_status ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read payment operator status"
ON public.payment_operator_status FOR SELECT
TO authenticated
USING (true);

INSERT INTO public.payment_operator_status (operator, blocked)
VALUES ('mvola', false), ('airtel', false), ('orange', false);

CREATE OR REPLACE FUNCTION public.admin_set_payment_operator_block(_operator text, _blocked boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE clean_operator text := lower(trim(COALESCE(_operator, '')));
BEGIN
  IF NOT public.has_role((select auth.uid()), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  IF clean_operator NOT IN ('mvola', 'airtel', 'orange') OR _blocked IS NULL THEN
    RAISE EXCEPTION 'invalid_payment_operator';
  END IF;

  INSERT INTO public.payment_operator_status (operator, blocked, updated_at)
  VALUES (clean_operator, _blocked, now())
  ON CONFLICT (operator) DO UPDATE
    SET blocked = EXCLUDED.blocked, updated_at = now();

  PERFORM public.log_audit(
    'admin_set_payment_operator_block',
    jsonb_build_object('operator', clean_operator, 'blocked', _blocked)
  );

  RETURN jsonb_build_object('ok', true, 'operator', clean_operator, 'blocked', _blocked);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.admin_set_payment_operator_block(text, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_payment_operator_block(text, boolean) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.enforce_payment_operator_availability()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  ref text := upper(COALESCE(NEW.mvola_reference, ''));
  selected_operator text;
BEGIN
  IF NEW.type NOT IN ('deposit', 'withdrawal') OR NEW.status <> 'pending' THEN
    RETURN NEW;
  END IF;

  selected_operator := CASE
    WHEN ref LIKE '[MVOLA]%' THEN 'mvola'
    WHEN ref LIKE '[AIRTEL MONEY]%' THEN 'airtel'
    WHEN ref LIKE '[ORANGE MONEY]%' THEN 'orange'
    ELSE NULL
  END;

  IF selected_operator IS NULL THEN
    RAISE EXCEPTION 'invalid_payment_operator';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.payment_operator_status
    WHERE operator = selected_operator AND blocked
  ) THEN
    RAISE EXCEPTION 'payment_operator_unavailable_%', selected_operator;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_payment_operator_availability
BEFORE INSERT ON public.transactions
FOR EACH ROW
EXECUTE FUNCTION public.enforce_payment_operator_availability();