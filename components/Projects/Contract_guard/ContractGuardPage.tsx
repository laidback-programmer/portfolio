import { contractGuard } from "../project-data";
import { ProjectDetail } from "../project-detail";
import { RepositoryStructure, type RepositoryEntry } from "../repository-structure";

const techStack = [
  { layer: "Frontend", tools: "React 19 · TypeScript · Vite · Tailwind CSS · TanStack Query" },
  { layer: "API and parsing", tools: "Python · FastAPI · Pydantic · PyPDF · python-docx" },
  { layer: "AI and retrieval", tools: "Google Gemini · NumPy · optional FAISS" },
  { layer: "Storage and integrations", tools: "MongoDB Atlas · Motor · Zoho Sign API" },
  { layer: "Deployment", tools: "Vercel" },
];

const repositoryEntries: RepositoryEntry[] = [
  {
    name: "frontend-ui/",
    description: "Vite and React application.",
    children: [
      {
        name: "src/",
        description: "Interface and frontend API integration.",
        children: [
          { name: "App.tsx", description: "Dashboard shell and view selection." },
          { name: "api.ts", description: "HTTP client for the FastAPI backend." },
          { name: "components/", description: "Contract analysis views and shared UI." },
        ],
      },
      { name: "package.json", description: "Frontend dependencies and build commands." },
    ],
  },
  {
    name: "backend/",
    description: "FastAPI application and document-processing logic.",
    children: [
      { name: "main.py", description: "FastAPI app and endpoint definitions." },
      { name: "api/", description: "Request schemas and API error handling." },
      {
        name: "contracts/",
        description: "Services for parsing, analysis, retrieval, and storage.",
        children: [
          { name: "parser.py", description: "Extracts text from contract files." },
          { name: "analyzer.py", description: "Identifies risk clauses and supports keyword fallback." },
          { name: "embedder.py", description: "Builds document embeddings and retrieves relevant passages." },
          { name: "chat_engine.py", description: "Handles document Q&A and conversation history." },
          { name: "store.py", description: "Persists contract records in MongoDB." },
        ],
      },
      { name: "ingestion/", description: "Supporting document ingestion code." },
    ],
  },
  {
    name: "api/",
    description: "Vercel Python entry point.",
    children: [{ name: "index.py", description: "Mounts the FastAPI application under /api." }],
  },
  { name: "frontend/", description: "Separate Streamlit interface." },
  { name: "tests/", description: "Automated checks for the project." },
  { name: "requirements.txt", description: "Backend Python dependencies." },
  { name: "vercel.json", description: "Build and routing configuration for Vercel." },
];

export default function ContractGuardPage() {
  return (
    <ProjectDetail
      project={contractGuard}
      techStack={techStack}
      overview={(
        <>
          <p>
            ContractGuard helps users review agreements they upload as PDF or DOCX files, or paste as text. It summarizes key terms, extracts details such as parties and dates, flags potentially risky clauses, and lets users ask questions grounded in the agreement.
          </p>
          <p>
            The React interface calls a FastAPI backend that combines Gemini-assisted analysis with rule-based clause scoring. MongoDB stores contract records, and the Zoho Sign integration supports signature verification.
          </p>
        </>
      )}
    >
      <RepositoryStructure root="ContractGuard" entries={repositoryEntries} />
    </ProjectDetail>
  );
}
