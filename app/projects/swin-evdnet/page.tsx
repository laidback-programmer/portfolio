import type { Metadata } from "next";
import SwinEVDNetPage from "@/components/Projects/SwinEVDNet/SwinEVDNetPage";
import { swinEvdNet } from "@/components/Projects/project-data";

export const metadata: Metadata = {
  title: `${swinEvdNet.title} | Aryaraj`,
  description: swinEvdNet.description,
};

export default SwinEVDNetPage;
