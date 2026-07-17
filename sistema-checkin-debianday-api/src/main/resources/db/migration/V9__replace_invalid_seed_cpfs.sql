UPDATE users
SET cpf = '10000000019'
WHERE email = 'admin@debiandayjp.org'
  AND cpf = '00000000000'
  AND NOT EXISTS (SELECT 1 FROM users WHERE cpf = '10000000019');

UPDATE users
SET cpf = '20000000027'
WHERE email = 'joao@debiandayjp.org'
  AND cpf = '11111111111'
  AND NOT EXISTS (SELECT 1 FROM users WHERE cpf = '20000000027');

UPDATE users
SET cpf = '30000000035'
WHERE email = 'maria@debiandayjp.org'
  AND cpf = '22222222222'
  AND NOT EXISTS (SELECT 1 FROM users WHERE cpf = '30000000035');

UPDATE users
SET cpf = '40000000043'
WHERE email = 'ana.dev@debiandayjp.org'
  AND cpf = '10000000001'
  AND NOT EXISTS (SELECT 1 FROM users WHERE cpf = '40000000043');

UPDATE users
SET cpf = '50000000051'
WHERE email = 'bruno.dev@debiandayjp.org'
  AND cpf = '10000000002'
  AND NOT EXISTS (SELECT 1 FROM users WHERE cpf = '50000000051');

UPDATE users
SET cpf = '60000000060'
WHERE email = 'carla.dev@debiandayjp.org'
  AND cpf = '10000000003'
  AND NOT EXISTS (SELECT 1 FROM users WHERE cpf = '60000000060');
