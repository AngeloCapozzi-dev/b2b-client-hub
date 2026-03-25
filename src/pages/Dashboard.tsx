import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Users, Package, Tags } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Dashboard() {
  const [queryType, setQueryType] = useState("interessi_cliente");
  const [selectedAzienda, setSelectedAzienda] = useState<string>("");
  const [selectedCategoria, setSelectedCategoria] = useState<string>("");

  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const [aziende, contatti, prodotti, categorie] = await Promise.all([
        supabase.from("aziende").select("id", { count: "exact" }),
        supabase.from("contatti").select("id", { count: "exact" }),
        supabase.from("prodotti").select("id", { count: "exact" }),
        supabase.from("categorie_prodotto").select("id", { count: "exact" }),
      ]);
      return {
        aziende: aziende.count ?? 0,
        contatti: contatti.count ?? 0,
        prodotti: prodotti.count ?? 0,
        categorie: categorie.count ?? 0,
      };
    },
  });

  const { data: aziende } = useQuery({
    queryKey: ["aziende-list"],
    queryFn: async () => {
      const { data } = await supabase.from("aziende").select("id, nome, tipo").order("nome");
      return data ?? [];
    },
  });

  const { data: categorie } = useQuery({
    queryKey: ["categorie-list"],
    queryFn: async () => {
      const { data } = await supabase.from("categorie_prodotto").select("id, nome").order("nome");
      return data ?? [];
    },
  });

  // Query: interessi di un cliente
  const { data: interessiCliente } = useQuery({
    queryKey: ["interessi-cliente", selectedAzienda],
    enabled: queryType === "interessi_cliente" && !!selectedAzienda,
    queryFn: async () => {
      const { data } = await supabase
        .from("interessi_clienti")
        .select("categoria_id, categorie_prodotto(nome)")
        .eq("cliente_id", selectedAzienda);
      return data ?? [];
    },
  });

  // Query: clienti interessati a una categoria
  const { data: clientiPerCategoria } = useQuery({
    queryKey: ["clienti-categoria", selectedCategoria],
    enabled: queryType === "clienti_per_categoria" && !!selectedCategoria,
    queryFn: async () => {
      const { data } = await supabase
        .from("interessi_clienti")
        .select("cliente_id, aziende(nome, email)")
        .eq("categoria_id", selectedCategoria);
      return data ?? [];
    },
  });

  // Query: fornitori per categoria
  const { data: fornitoriPerCategoria } = useQuery({
    queryKey: ["fornitori-categoria", selectedCategoria],
    enabled: queryType === "fornitori_per_categoria" && !!selectedCategoria,
    queryFn: async () => {
      const { data } = await supabase
        .from("fornitori_categorie")
        .select("fornitore_id, aziende(nome, email)")
        .eq("categoria_id", selectedCategoria);
      return data ?? [];
    },
  });

  // Query: contatti di un'azienda
  const { data: contattiAzienda } = useQuery({
    queryKey: ["contatti-azienda", selectedAzienda],
    enabled: queryType === "contatti_azienda" && !!selectedAzienda,
    queryFn: async () => {
      const { data } = await supabase
        .from("contatti")
        .select("*")
        .eq("azienda_id", selectedAzienda);
      return data ?? [];
    },
  });

  const statCards = [
    { label: "Aziende", value: stats?.aziende ?? 0, icon: Building2 },
    { label: "Contatti", value: stats?.contatti ?? 0, icon: Users },
    { label: "Prodotti", value: stats?.prodotti ?? 0, icon: Package },
    { label: "Categorie", value: stats?.categorie ?? 0, icon: Tags },
  ];

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-foreground mb-6">Dashboard & Interrogazioni</h1>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Interroga il Database</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 flex-wrap">
            <Select value={queryType} onValueChange={(v) => { setQueryType(v); setSelectedAzienda(""); setSelectedCategoria(""); }}>
              <SelectTrigger className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="interessi_cliente">Interessi di un cliente</SelectItem>
                <SelectItem value="clienti_per_categoria">Clienti per categoria</SelectItem>
                <SelectItem value="fornitori_per_categoria">Fornitori per categoria</SelectItem>
                <SelectItem value="contatti_azienda">Contatti di un'azienda</SelectItem>
              </SelectContent>
            </Select>

            {(queryType === "interessi_cliente" || queryType === "contatti_azienda") && (
              <Select value={selectedAzienda} onValueChange={setSelectedAzienda}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Seleziona azienda..." />
                </SelectTrigger>
                <SelectContent>
                  {aziende?.map((a) => (
                    <SelectItem key={a.id} value={a.id}>{a.nome} ({a.tipo})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {(queryType === "clienti_per_categoria" || queryType === "fornitori_per_categoria") && (
              <Select value={selectedCategoria} onValueChange={setSelectedCategoria}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Seleziona categoria..." />
                </SelectTrigger>
                <SelectContent>
                  {categorie?.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Results */}
          {queryType === "interessi_cliente" && selectedAzienda && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Categoria di interesse</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {interessiCliente?.length === 0 && (
                  <TableRow><TableCell className="text-muted-foreground">Nessun interesse registrato</TableCell></TableRow>
                )}
                {interessiCliente?.map((i: any) => (
                  <TableRow key={i.categoria_id}>
                    <TableCell>{i.categorie_prodotto?.nome}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {queryType === "clienti_per_categoria" && selectedCategoria && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Azienda Cliente</TableHead>
                  <TableHead>Email</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clientiPerCategoria?.length === 0 && (
                  <TableRow><TableCell colSpan={2} className="text-muted-foreground">Nessun cliente interessato</TableCell></TableRow>
                )}
                {clientiPerCategoria?.map((c: any) => (
                  <TableRow key={c.cliente_id}>
                    <TableCell>{c.aziende?.nome}</TableCell>
                    <TableCell>{c.aziende?.email ?? "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {queryType === "fornitori_per_categoria" && selectedCategoria && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fornitore</TableHead>
                  <TableHead>Email</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fornitoriPerCategoria?.length === 0 && (
                  <TableRow><TableCell colSpan={2} className="text-muted-foreground">Nessun fornitore trovato</TableCell></TableRow>
                )}
                {fornitoriPerCategoria?.map((f: any) => (
                  <TableRow key={f.fornitore_id}>
                    <TableCell>{f.aziende?.nome}</TableCell>
                    <TableCell>{f.aziende?.email ?? "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {queryType === "contatti_azienda" && selectedAzienda && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Cognome</TableHead>
                  <TableHead>Ruolo</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Telefono</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contattiAzienda?.length === 0 && (
                  <TableRow><TableCell colSpan={5} className="text-muted-foreground">Nessun contatto trovato</TableCell></TableRow>
                )}
                {contattiAzienda?.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.nome}</TableCell>
                    <TableCell>{c.cognome}</TableCell>
                    <TableCell>{c.ruolo ?? "-"}</TableCell>
                    <TableCell>{c.email ?? "-"}</TableCell>
                    <TableCell>{c.telefono ?? "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
}
