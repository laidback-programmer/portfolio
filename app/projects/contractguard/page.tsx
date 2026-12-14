import type { Metadata } from "next";
import ContractGuardPage from "@/components/Projects/Contract_guard/ContractGuardPage";
import { contractGuard } from "@/components/Projects/project-data";

export const metadata: Metadata = {
  title: `${contractGuard.title} | Aryaraj`,
  description: contractGuard.description,
};

export default ContractGuardPage;
