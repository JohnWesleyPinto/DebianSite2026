UPDATE users
SET escolaridade = CASE
    WHEN escolaridade IS NULL OR escolaridade = '' THEN NULL
    WHEN lower(escolaridade) LIKE '%fundamental%incompleto%' THEN 'FUNDAMENTAL_INCOMPLETO'
    WHEN lower(escolaridade) LIKE '%fundamental%' THEN 'FUNDAMENTAL_COMPLETO'
    WHEN lower(escolaridade) LIKE '%medio%incompleto%' OR lower(escolaridade) LIKE '%médio%incompleto%' THEN 'MEDIO_INCOMPLETO'
    WHEN lower(escolaridade) LIKE '%medio%' OR lower(escolaridade) LIKE '%médio%' THEN 'MEDIO_COMPLETO'
    WHEN lower(escolaridade) LIKE '%superior%incompleto%' THEN 'SUPERIOR_INCOMPLETO'
    WHEN lower(escolaridade) LIKE '%superior%' THEN 'SUPERIOR_COMPLETO'
    WHEN lower(escolaridade) LIKE '%mestrado%' THEN 'MESTRADO'
    WHEN lower(escolaridade) LIKE '%doutorado%' THEN 'DOUTORADO'
    WHEN lower(escolaridade) LIKE '%pós%' OR lower(escolaridade) LIKE '%pos%' OR lower(escolaridade) LIKE '%gradua%' THEN 'POS_GRADUACAO'
    ELSE 'SUPERIOR_COMPLETO'
END
WHERE escolaridade IS NOT NULL;

ALTER TABLE users DROP CONSTRAINT IF EXISTS users_escolaridade_check;
ALTER TABLE users ADD CONSTRAINT users_escolaridade_check CHECK (
    escolaridade IS NULL OR escolaridade IN (
        'FUNDAMENTAL_INCOMPLETO',
        'FUNDAMENTAL_COMPLETO',
        'MEDIO_INCOMPLETO',
        'MEDIO_COMPLETO',
        'SUPERIOR_INCOMPLETO',
        'SUPERIOR_COMPLETO',
        'POS_GRADUACAO',
        'MESTRADO',
        'DOUTORADO'
    )
);
