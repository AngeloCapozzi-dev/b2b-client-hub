# B2B Client Hub

Un'applicazione gestionale per la gestione di aziende (clienti e fornitori), contatti e prodotti.

## 🚀 Caratteristiche

- **Gestione Aziende**: Anagrafica completa per clienti e fornitori.
- **Contatti Referenti**: Gestione dei referenti per ogni azienda.
- **Catalogo Prodotti**: Organizzazione dei prodotti per categorie.
- **Relazioni Intelligenti**: Associazione fornitori-categorie (max 2) e interessi clienti.
- **Dashboard**: Vista riepilogativa delle attività.

## 🛠️ Tecnologie Utilizzate

- **Frontend**: React + TypeScript + Vite
- **UI Framework**: Shadcn UI + Tailwind CSS
- **Database Opzione 1**: Supabase (PostgreSQL)
- **Database Opzione 2**: MySQL Locale (Docker)

---

## 📂 Struttura del Database

- **Supabase**: Documentazione in [DATABASE.md](./DATABASE.md).
- **MySQL**: Script DDL in [database_mysql.sql](./database_mysql.sql).

---

## 🏁 Modalità di Esecuzione

### 1. Utilizzo con Supabase (Default)
Configura il file `.env` con le tue credenziali:
```env
VITE_SUPABASE_URL=tua_url
VITE_SUPABASE_PUBLISHABLE_KEY=tua_key
VITE_USE_LOCAL_DB=false
```

### 2. Utilizzo con MySQL Locale (Docker)
Per far funzionare l'app localmente con MySQL senza dipendere da Supabase:

1. **Avvia i container (MySQL + Backend Proxy)**:
   ```bash
   docker-compose up -d
   ```
   Questo avvierà un database MySQL sulla porta `3306` e un server Node.js sulla porta `3000`.

2. **Configura il file `.env`**:
   ```env
   VITE_USE_LOCAL_DB=true
   ```

3. **Avvia il frontend**:
   ```bash
   npm run dev
   ```

---

## 📦 Installazione Sviluppo

```bash
npm install
npm run dev
```

## 🧪 Test

```bash
npm run test
```

## 📄 Licenza

Questo progetto è distribuito sotto licenza MIT.
