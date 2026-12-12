# HealthVault Prototype

HealthVault is a student project demonstrating a personal health organizer with HTML, CSS, JavaScript, Supabase authentication and storage, and an Android WebView wrapper.

## Features

- Account sign-in and owner-scoped Supabase records
- Fictional sample profile and sample records kept separate from account records
- Saved demo profile
- Medication create, search, edit, and delete
- Measurement create, search, edit, and delete
- Document details and optional private PDF/JPEG/PNG upload, search, open, edit, and delete
- Account activity timeline, dashboard totals, and account summary
- Condition-based care organizer showing linked demo doctors and medication history
- Browser and Android file selection for document uploads
- On-device OCR suggestions for blood pressure, glucose, and diagnosis text explicitly present in a report image, with user review before saving

All entries must remain fictional. This prototype is not a medical service and is not suitable for real patient information.

The report scanner uses Tesseract.js in the browser to recognize text from JPEG/PNG images. The selected image is processed on the device for scanning; it is uploaded to the private Supabase bucket only after the user chooses to save the reviewed report. OCR may misread text. It does not diagnose or infer conditions, and every extracted value must be checked before saving. Do not use real health documents.

## One-time Supabase setup

1. Open the Supabase project’s **SQL Editor**.
2. Open [`healthvault_setup.sql`](healthvault_setup.sql), copy its full contents into the SQL Editor, and run it once. It creates the profile, measurement, and document tables, their owner-only row policies, and a private document bucket with a 10 MB PDF/JPEG/PNG limit.
3. Keep the existing `public.medications` table and its owner-only RLS policies. The app expects the columns `id`, `user_id`, `medication_name`, `dosage`, `frequency`, `instructions`, `created_at`, and `updated_at`.
4. In Supabase Authentication → URL Configuration, set the local development Site URL to `http://localhost:3000/healthvault/` and include it in the allowed redirect URLs.
5. To enable the **Conditions & Care** page, open [`healthvault_conditions.sql`](healthvault_conditions.sql) in Supabase SQL Editor and run it once. It creates an owner-only table for condition, doctor, clinic, and medication demo entries.

## Run in a desktop browser

1. Make sure `app/src/main/assets/healthvault/backend/.env` contains `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for the backend health check. Keep `.env` private. Never put a service-role key in the browser app.
2. Open a terminal in `app/src/main/assets/healthvault/backend` and run `node server.js`.
3. Leave that terminal open and visit `http://localhost:3000/healthvault/` in Edge or another browser.

The browser app uses a Supabase publishable key with row-level security. Do not disable RLS or use real health information.

## Run the Android app

Open the `healthvault` project folder in Android Studio, allow Gradle sync to finish, and run the app on an emulator or device. The Android WebView loads the bundled files from `app/src/main/assets/healthvault/` and uses the system document picker for demo-file uploads.

## Project layout

- `app/src/main/assets/healthvault/` — web app, styles, JavaScript, and local Express development server
- `healthvault_setup.sql` — Supabase tables, storage bucket, grants, and owner-only policies
- `app/src/main/java/com/example/MainActivity.kt` — Android WebView, printing, and document picker bridge

## Limitations

Profile, medication, measurement, and document entries are demonstration records. The app does not diagnose, recommend treatment, or provide emergency help. Production use with real health information would require a separate security, privacy, legal, accessibility, and clinical review.
