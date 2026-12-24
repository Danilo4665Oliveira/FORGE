-- FORGE — Etapa 2: exercícios padrão do sistema (seed).
-- Lista inicial em pt-BR. Sem imagens ainda (dependem de assets com licença).

insert into public.exercises (origin, name, muscle_group, equipment) values
  ('system', 'Supino reto', 'Peito', 'Barra'),
  ('system', 'Supino inclinado', 'Peito', 'Barra'),
  ('system', 'Crucifixo', 'Peito', 'Halteres'),
  ('system', 'Puxada frontal', 'Costas', 'Polia'),
  ('system', 'Remada curvada', 'Costas', 'Barra'),
  ('system', 'Levantamento terra', 'Costas', 'Barra'),
  ('system', 'Agachamento livre', 'Pernas', 'Barra'),
  ('system', 'Leg press', 'Pernas', 'Máquina'),
  ('system', 'Cadeira extensora', 'Pernas', 'Máquina'),
  ('system', 'Mesa flexora', 'Pernas', 'Máquina'),
  ('system', 'Desenvolvimento', 'Ombros', 'Halteres'),
  ('system', 'Elevação lateral', 'Ombros', 'Halteres'),
  ('system', 'Rosca direta', 'Bíceps', 'Barra'),
  ('system', 'Tríceps na corda', 'Tríceps', 'Polia'),
  ('system', 'Abdominal supra', 'Abdômen', null),
  ('system', 'Panturrilha em pé', 'Panturrilha', 'Máquina');
