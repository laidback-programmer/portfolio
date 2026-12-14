import { swinEvdNet } from "../project-data";
import { ProjectDetail } from "../project-detail";
import { RepositoryStructure, type RepositoryEntry } from "../repository-structure";

const techStack = [
  { layer: "Model", tools: "Python · PyTorch · MONAI · 3D Swin Transformer" },
  { layer: "MRI preprocessing", tools: "NiBabel · NumPy · SciPy" },
  { layer: "Web interface", tools: "Gradio · Matplotlib" },
  { layer: "Model weights and packaging", tools: "Hugging Face Hub · Docker" },
];

const repositoryEntries: RepositoryEntry[] = [
  { name: "app.py", description: "Gradio interface, sliding-window inference, and result visualization." },
  { name: "model.py", description: "3D Swin Transformer encoder and evidential segmentation model." },
  { name: "preprocess.py", description: "NIfTI loading, volume alignment, and intensity normalization." },
  { name: "smoke_test.py", description: "Model-loading and inference checks." },
  { name: "requirements.txt", description: "Python dependencies for the Gradio app." },
  { name: "Dockerfile", description: "Container build for the application." },
  { name: "run_gradio.sh", description: "Launcher for the Gradio interface." },
  { name: "run_local_api.sh", description: "Launcher that points to a separate FastAPI prototype." },
  { name: "WORKFLOW.md", description: "Architecture and inference pipeline notes." },
];

export default function SwinEVDNetPage() {
  return (
    <ProjectDetail
      project={swinEvdNet}
      techStack={techStack}
      overview={(
        <>
          <p>
            Swin-EVDNet is a research prototype for segmenting brain tumors in 3D MRI scans. The Gradio interface accepts four NIfTI volumes from the same case (T1, T1ce, T2, and FLAIR) and visualizes the model’s predictions as an axial probability overlay and an uncertainty map.
          </p>
          <p>
            The model combines a 3D Swin Transformer encoder with an evidential decoder that estimates uncertainty per voxel. The app also uses the predicted tumor volume to report a low, medium, or high tumor-burden category.
          </p>
        </>
      )}
    >
      <RepositoryStructure root="brain-tumor-app" entries={repositoryEntries} />
    </ProjectDetail>
  );
}
