import type { Metadata } from "next";
import TarangPage from "@/components/Projects/Tarang/TarangPage";
import { tarang } from "@/components/Projects/project-data";

export const metadata: Metadata = {
  title: `${tarang.title} | Aryaraj`,
  description: tarang.description,
};

export default TarangPage;
