# How to Start the Mosque Census App

## Step 1: Set up the Database (Supabase)
1.  **Create a Project**: Go to [Supabase](https://supabase.com/) and create a new project.
2.  **Get API Keys**: 
    - Go to **Project Settings** (gear icon) -> **API**.
    - You will see `Project URL` and `anon` / `public` Key. Keep these open.
3.  **Create Tables**:
    - In Supabase, go to the **SQL Editor** (terminal icon on the left).
    - Open the file `supa.sql` in this project folder (`/Users/zakee/Documents/MosqueApp/mosque-census-system/supa.sql`).
    - Copy **all** the code from that file.
    - Paste it into the Supabase SQL Editor and click **RUN**.

## Step 2: Connect the App
1.  **Create Environment File**:
    - In this folder (`mosque-census-system`), create a new file named `.env`.
    - Add the following two lines (replacing the values with yours from Step 1):
    ```env
    VITE_SUPABASE_URL=https://your-project-id.supabase.co
    VITE_SUPABASE_ANON_KEY=eyJh...your-long-anon-key...
    ```

## Step 3: Run the App
1.  Open your terminal in this folder.
2.  Run the development server:
    ```bash
    npm run dev
    ```
3.  Open the link shown (usually `http://localhost:5173`) in your browser.

## Done!
You can now fill out the form and view the data in the Dashboard.
