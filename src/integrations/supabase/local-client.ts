// Mock Supabase client that talks to local Express/MySQL
const BASE_URL = 'http://localhost:3000/api';

const createThenable = (fetcher: () => Promise<any>) => {
  const promise = fetcher();
  return {
    then: (onSuccess: any, onError: any) => promise.then(onSuccess, onError),
    catch: (onError: any) => promise.catch(onError),
    finally: (onFinally: any) => promise.finally(onFinally),
    [Symbol.toStringTag]: 'Promise',
    ...promise
  };
};

export const localClient = {
  from: (table: string) => ({
    select: (selectStr = '*', options?: { count?: string }) => ({
      order: (col: string) => {
        return createThenable(async () => {
          try {
            const res = await fetch(`${BASE_URL}/${table}?select=${encodeURIComponent(selectStr)}&order=${col}`);
            const data = await res.json();
            return { data: Array.isArray(data) ? data : [], error: null };
          } catch (error) {
            console.error(`Error fetching ${table}:`, error);
            return { data: [], error };
          }
        });
      },
      eq: (col: string, val: any) => {
        return createThenable(async () => {
          try {
            const res = await fetch(`${BASE_URL}/${table}?select=${encodeURIComponent(selectStr)}&${col}=${val}`);
            const data = await res.json();
            return { data: Array.isArray(data) ? data : [], error: null };
          } catch (error) {
            console.error(`Error fetching ${table} with eq:`, error);
            return { data: [], error };
          }
        });
      },
      then: (onSuccess: any, onError: any) => {
        const promise = (async () => {
          try {
            if (options?.count === 'exact') {
              const res = await fetch(`${BASE_URL}/custom/dashboard-stats`);
              const stats = await res.json();
              const keyMap: Record<string, string> = {
                'aziende': 'aziende',
                'contatti': 'contatti',
                'prodotti': 'prodotti',
                'categorie_prodotto': 'categorie'
              };
              return { count: stats[keyMap[table]] ?? 0, error: null };
            }
            const res = await fetch(`${BASE_URL}/${table}?select=${encodeURIComponent(selectStr)}`);
            const data = await res.json();
            return { data: Array.isArray(data) ? data : [], error: null };
          } catch (error) {
            console.error(`Error in select then for ${table}:`, error);
            return { data: [], error };
          }
        })();
        return promise.then(onSuccess, onError);
      }
    }),
    insert: (data: any) => {
      return createThenable(async () => {
        try {
          const res = await fetch(`${BASE_URL}/${table}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          const result = await res.json();
          return { data: result, error: null };
        } catch (error) {
          return { data: null, error };
        }
      });
    },
    delete: () => ({
      eq: (col: string, val: any) => {
        return createThenable(async () => {
          try {
            await fetch(`${BASE_URL}/${table}?${col}=${val}`, { method: 'DELETE' });
            return { error: null };
          } catch (error) {
            return { error };
          }
        });
      }
    })
  })
};
