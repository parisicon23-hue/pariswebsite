"use client";

import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { getAdminJson } from "@/lib/api";

type Field = {
  name: string;
  label: string;
  type?: "textarea" | "number" | "checkbox" | "file" | "select" | "multiple";
  options?: { id: number | string; name: string }[];
  required?: boolean;
  initial?: string | boolean;
};

type Row = { id: number; [key: string]: unknown };

export function ContentRecords({ endpoint, title, labelKey, fields }: {
  endpoint: string;
  title: string;
  labelKey: string;
  fields: Field[];
}) {
  const formId = useId();
  const [rows, setRows] = useState<Row[]>([]);
  const [row, setRow] = useState<Row>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const all = await listAdminRecords<Row>(endpoint);
        if (active) setRows(all);
      } catch (error) {
        if (active) setMessage((error as Error).message);
      }
    }
    void load();
    return () => { active = false; };
  }, [endpoint, revision]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    for (const field of fields) {
      if (field.type === "checkbox") data.set(field.name, data.has(field.name) ? "true" : "false");
      if (field.type === "file" && !(data.get(field.name) as File)?.size) data.delete(field.name);
      if (field.type === "multiple" && !data.has(field.name)) data.set(field.name, "");
    }
    setBusy(true);
    try {
      await getAdminJson(row ? `${endpoint}${row.id}/` : endpoint, { method: row ? "PATCH" : "POST", body: data });
      setMessage("Saved.");
      setRow(undefined);
      setRevision((value) => value + 1);
    } catch (error) { setMessage((error as Error).message); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (!row || !window.confirm(`Delete ${String(row[labelKey])}?`)) return;
    setBusy(true);
    try {
      await getAdminJson(`${endpoint}${row.id}/`, { method: "DELETE" });
      setMessage("Deleted.");
      setRow(undefined);
      setRevision((value) => value + 1);
    } catch (error) { setMessage((error as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <section className="border border-navy/10 bg-white p-6">
      <h2 className="font-display text-2xl text-navy">{title}</h2>
      <div className="my-4">
        <Label htmlFor={`${formId}-record`}>Record to edit</Label>
        <Select id={`${formId}-record`} value={row?.id || ""} onChange={(event) => setRow(rows.find((item) => item.id === Number(event.target.value)))}>
          <option value="">Add new record</option>
          {rows.map((item) => <option value={item.id} key={item.id}>{String(item[labelKey])}</option>)}
        </Select>
      </div>
      <form key={`${row?.id || "new"}-${revision}`} onSubmit={submit} className="space-y-4">
        {fields.map((field) => {
          const id = `${formId}-${field.name}`;
          const value = row?.[field.name] ?? field.initial ?? "";
          const props = { id, name: field.name, required: field.required };
          if (field.type === "checkbox") return <label key={id} className="flex items-center gap-2 text-sm"><input {...props} type="checkbox" defaultChecked={Boolean(value)} />{field.label}</label>;
          return <div key={id}>
            <Label htmlFor={id}>{field.label}</Label>
            {field.type === "textarea" ? <Textarea {...props} defaultValue={String(value)} /> :
              field.type === "select" || field.type === "multiple" ? (
                <Select {...props} multiple={field.type === "multiple"} className={field.type === "multiple" ? "h-36" : undefined} defaultValue={field.type === "multiple" ? (Array.isArray(value) ? value.map(String) : []) : String(value)}>
                  {field.type === "select" && <option value="">None</option>}
                  {field.options?.filter((option) => field.name !== "parent" || option.id !== row?.id).map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
                </Select>
              ) : <Input {...props} type={field.type || "text"} defaultValue={field.type === "file" ? undefined : String(value)} accept={field.type === "file" ? "image/jpeg,image/png,image/webp,image/avif" : undefined} min={field.type === "number" ? 0 : undefined} />}
          </div>;
        })}
        <div className="flex gap-2"><Button type="submit" disabled={busy}>Save</Button>{row && <Button type="button" variant="outline" onClick={remove} disabled={busy}>Delete</Button>}</div>
      </form>
      {message && <p role="status" className="mt-4 text-sm text-navy/70">{message}</p>}
    </section>
  );
}

export async function listAdminRecords<T>(endpoint: string): Promise<T[]> {
  const results: T[] = [];
  let page = 1;
  let pages = 1;
  do {
    const batch = await getAdminJson<T[] | { results: T[]; total_pages: number }>(`${endpoint}${endpoint.includes("?") ? "&" : "?"}page_size=48&page=${page}`);
    if (Array.isArray(batch)) return batch;
    results.push(...batch.results);
    pages = batch.total_pages;
    page += 1;
  } while (page <= pages);
  return results;
}
