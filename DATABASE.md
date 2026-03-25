# Documentazione Database B2B Client Hub

Questo documento descrive lo schema del database Supabase utilizzato nell'applicazione.

## Tipi Enumerati

### `tipo_azienda`
Definisce la natura dell'azienda nel sistema.
- `cliente`: Azienda che acquista prodotti.
- `fornitore`: Azienda che fornisce prodotti.
- `entrambi`: Azienda che opera in entrambi i ruoli.

---

## Tabelle

### `aziende`
Memorizza le informazioni principali delle aziende (clienti e fornitori).

| Colonna | Tipo | Descrizione |
| :--- | :--- | :--- |
| `id` | `UUID` | Chiave primaria (default `gen_random_uuid()`) |
| `nome` | `TEXT` | Nome dell'azienda (obbligatorio) |
| `tipo` | `tipo_azienda` | Ruolo dell'azienda (default `cliente`) |
| `indirizzo` | `TEXT` | Indirizzo della sede |
| `citta` | `TEXT` | Città della sede |
| `cap` | `TEXT` | Codice di Avviamento Postale |
| `provincia` | `TEXT` | Sigla della provincia |
| `telefono` | `TEXT` | Recapito telefonico aziendale |
| `email` | `TEXT` | Email aziendale |
| `sito_web` | `TEXT` | URL del sito web aziendale |
| `note` | `TEXT` | Note aggiuntive |
| `created_at` | `TIMESTAMP` | Data di creazione (default `now()`) |

### `contatti`
Persone di riferimento associate a un'azienda.

| Colonna | Tipo | Descrizione |
| :--- | :--- | :--- |
| `id` | `UUID` | Chiave primaria |
| `azienda_id` | `UUID` | FK -> `aziende(id)` (ON DELETE CASCADE) |
| `nome` | `TEXT` | Nome del contatto |
| `cognome` | `TEXT` | Cognome del contatto |
| `ruolo` | `TEXT` | Ruolo aziendale (es. Titolare, Responsabile Acquisti) |
| `email` | `TEXT` | Email personale/professionale |
| `telefono` | `TEXT` | Numero di telefono diretto |
| `note` | `TEXT` | Note specifiche sul contatto |
| `created_at` | `TIMESTAMP` | Data di creazione |

### `categorie_prodotto`
Classificazione merceologica dei prodotti.

| Colonna | Tipo | Descrizione |
| :--- | :--- | :--- |
| `id` | `UUID` | Chiave primaria |
| `nome` | `TEXT` | Nome della categoria (Unique) |
| `descrizione` | `TEXT` | Descrizione della categoria |

### `prodotti`
Catalogo dei prodotti offerti dai fornitori.

| Colonna | Tipo | Descrizione |
| :--- | :--- | :--- |
| `id` | `UUID` | Chiave primaria |
| `categoria_id` | `UUID` | FK -> `categorie_prodotto(id)` (ON DELETE CASCADE) |
| `nome` | `TEXT` | Nome del prodotto |
| `descrizione` | `TEXT` | Descrizione dettagliata |
| `codice` | `TEXT` | Codice prodotto univoco |
| `created_at` | `TIMESTAMP` | Data di creazione |

### `fornitori_categorie` (Relazione Molti-a-Molti)
Associa i fornitori alle categorie di prodotto che trattano.
**Vincolo**: Un fornitore può essere associato al massimo a **2 categorie**.

| Colonna | Tipo | Descrizione |
| :--- | :--- | :--- |
| `id` | `UUID` | Chiave primaria |
| `fornitore_id` | `UUID` | FK -> `aziende(id)` |
| `categoria_id` | `UUID` | FK -> `categorie_prodotto(id)` |

### `interessi_clienti` (Relazione Molti-a-Molti)
Associa i clienti alle categorie di prodotto a cui sono interessati.

| Colonna | Tipo | Descrizione |
| :--- | :--- | :--- |
| `id` | `UUID` | Chiave primaria |
| `cliente_id` | `UUID` | FK -> `aziende(id)` |
| `categoria_id` | `UUID` | FK -> `categorie_prodotto(id)` |

---

## Logica di Business e Vincoli

### Limite Categorie Fornitori
È presente un trigger SQL (`enforce_max_categorie`) che impedisce l'inserimento di più di 2 record nella tabella `fornitori_categorie` per lo stesso `fornitore_id`.

### Sicurezza (RLS)
Tutte le tabelle hanno la **Row Level Security (RLS)** abilitata. Attualmente, essendo un'app gestionale interna, è definita una policy di accesso completo (`ALL`) per tutti gli utenti (permessi `true` su `USING` e `WITH CHECK`).
