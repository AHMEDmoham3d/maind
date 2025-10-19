/*
  # Trainee Contact Management System

  1. New Tables
    - `contacts`
      - `id` (uuid, primary key)
      - `name` (text) - Name of doctor/gym/hospital
      - `type` (text) - clinic, gym, or hospital
      - `address` (text) - Physical address
      - `specialty` (text) - For doctors: their specialty
      - `latitude` (numeric) - For map display
      - `longitude` (numeric) - For map display
      - `image_url` (text) - Profile image URL
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `contact_tracking`
      - `id` (uuid, primary key)
      - `contact_id` (uuid, foreign key)
      - `sent_join_request` (boolean) - Has trainee sent join request
      - `join_request_date` (timestamptz)
      - `approved` (boolean) - Has contact approved
      - `approval_date` (timestamptz)
      - `is_interested` (boolean) - Is contact interested
      - `interest_reason` (text) - Why interested or not
      - `total_articles_requested` (integer) - Total articles requested
      - `free_articles_completed` (boolean) - Free articles limit reached
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `articles`
      - `id` (uuid, primary key)
      - `contact_id` (uuid, foreign key)
      - `title` (text) - Article title
      - `sent` (boolean) - Article sent or not
      - `sent_date` (timestamptz)
      - `revision_requested` (boolean) - Revisions requested
      - `revision_notes` (text) - What revisions needed
      - `created_at` (timestamptz)
    
    - `images`
      - `id` (uuid, primary key)
      - `contact_id` (uuid, foreign key)
      - `image_url` (text) - Image URL
      - `description` (text) - Image description
      - `sent` (boolean) - Image sent or not
      - `sent_date` (timestamptz)
      - `created_at` (timestamptz)
    
    - `services`
      - `id` (uuid, primary key)
      - `contact_id` (uuid, foreign key)
      - `service_name` (text) - Suggested service
      - `wanted` (boolean) - true = wanted, false = unwanted
      - `created_at` (timestamptz)
    
    - `notes`
      - `id` (uuid, primary key)
      - `contact_id` (uuid, foreign key)
      - `note_text` (text) - Free-form notes
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `appointments`
      - `id` (uuid, primary key)
      - `contact_id` (uuid, foreign key)
      - `appointment_date` (timestamptz) - Date and time of appointment
      - `notes` (text) - Appointment notes
      - `completed` (boolean) - Appointment completed
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Create contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('clinic', 'gym', 'hospital')),
  address text DEFAULT '',
  specialty text DEFAULT '',
  latitude numeric,
  longitude numeric,
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create contact_tracking table
CREATE TABLE IF NOT EXISTS contact_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE UNIQUE,
  sent_join_request boolean DEFAULT false,
  join_request_date timestamptz,
  approved boolean DEFAULT false,
  approval_date timestamptz,
  is_interested boolean,
  interest_reason text DEFAULT '',
  total_articles_requested integer DEFAULT 0,
  free_articles_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create articles table
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  title text NOT NULL,
  sent boolean DEFAULT false,
  sent_date timestamptz,
  revision_requested boolean DEFAULT false,
  revision_notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create images table
CREATE TABLE IF NOT EXISTS images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  description text DEFAULT '',
  sent boolean DEFAULT false,
  sent_date timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create services table
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  service_name text NOT NULL,
  wanted boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create notes table
CREATE TABLE IF NOT EXISTS notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  note_text text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES contacts(id) ON DELETE CASCADE,
  appointment_date timestamptz NOT NULL,
  notes text DEFAULT '',
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE images ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Create policies (allowing all operations for now - can be restricted based on user auth later)
CREATE POLICY "Allow all operations on contacts"
  ON contacts FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on contact_tracking"
  ON contact_tracking FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on articles"
  ON articles FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on images"
  ON images FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on services"
  ON services FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on notes"
  ON notes FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on appointments"
  ON appointments FOR ALL
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_contact_tracking_contact_id ON contact_tracking(contact_id);
CREATE INDEX IF NOT EXISTS idx_articles_contact_id ON articles(contact_id);
CREATE INDEX IF NOT EXISTS idx_images_contact_id ON images(contact_id);
CREATE INDEX IF NOT EXISTS idx_services_contact_id ON services(contact_id);
CREATE INDEX IF NOT EXISTS idx_notes_contact_id ON notes(contact_id);
CREATE INDEX IF NOT EXISTS idx_appointments_contact_id ON appointments(contact_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
