-- Script para crear la tabla de actividades en Supabase

CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL DEFAULT auth.uid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  priority TEXT NOT NULL,
  category TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  folder_name TEXT DEFAULT 'General',
  file_url TEXT,
  completed_at TIMESTAMP WITH TIME ZONE,
  weight NUMERIC DEFAULT 0,
  repo_url TEXT,
  grade NUMERIC,
  time_spent_seconds NUMERIC DEFAULT 0
);

CREATE TABLE flashcards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL DEFAULT auth.uid(),
  folder_path TEXT NOT NULL DEFAULT 'General',
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  dificultad TEXT DEFAULT 'perfecta',
  fallos_consecutivos INTEGER DEFAULT 0,
  ultima_revision TIMESTAMP WITH TIME ZONE
);

-- Configurar permisos de RLS
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;

-- Políticas para activities
CREATE POLICY "Usuarios pueden ver sus propias actividades" 
ON activities FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden insertar sus propias actividades" 
ON activities FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden actualizar sus propias actividades" 
ON activities FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden eliminar sus propias actividades" 
ON activities FOR DELETE 
USING (auth.uid() = user_id);

-- Políticas para flashcards
CREATE POLICY "Usuarios pueden ver sus propias flashcards" 
ON flashcards FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden insertar sus propias flashcards" 
ON flashcards FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden actualizar sus propias flashcards" 
ON flashcards FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden eliminar sus propias flashcards" 
ON flashcards FOR DELETE 
USING (auth.uid() = user_id);

-- Tabla de Ramos (Cursos)
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL DEFAULT auth.uid(),
  name TEXT NOT NULL,
  color TEXT DEFAULT 'bg-slate-800',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios pueden ver sus propios ramos" 
ON courses FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden insertar sus propios ramos" 
ON courses FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden actualizar sus propios ramos" 
ON courses FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Usuarios pueden eliminar sus propios ramos" 
ON courses FOR DELETE 
USING (auth.uid() = user_id);
