import supabase from "./supabase";
import { parseCabins } from "./cabinSchema";
import type { Cabin } from "../features/cabins/cabinTypes";

export async function getCabins(): Promise<Cabin[]> {
  const { data, error } = await supabase.from("cabins").select("*");

  if (error) throw new Error("Cabins could not be loaded");

  // Treating the response as unknown forces the runtime guard.
  const response: unknown = data;
  return parseCabins(response);
}
