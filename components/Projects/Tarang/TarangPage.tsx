import { tarang } from "../project-data";
import { ProjectDetail } from "../project-detail";
import { RepositoryStructure, type RepositoryEntry } from "../repository-structure";

const techStack = [
  { layer: "App", tools: "Flutter · Dart" },
  { layer: "Authentication and data", tools: "Firebase Authentication · Cloud Firestore · Firebase Storage" },
  { layer: "Mapping and location", tools: "OpenStreetMap · flutter_map · latlong2 · geolocator" },
  { layer: "Media and analytics", tools: "image_picker · file_picker · Syncfusion Flutter Charts" },
];

const repositoryEntries: RepositoryEntry[] = [
  {
    name: "lib/",
    description: "Flutter application source.",
    children: [
      { name: "main.dart", description: "Application entry point." },
      { name: "core/", description: "Shared constants, enums, and utilities." },
      { name: "models/", description: "Hazard reports, user profiles, and related data models." },
      { name: "providers/", description: "State for reports, dashboards, and analytics." },
      {
        name: "screens/",
        description: "Role-specific and shared screens.",
        children: [
          { name: "auth/", description: "Sign-in and registration." },
          { name: "citizen/", description: "Hazard reporting and the citizen dashboard." },
          { name: "official/", description: "Report management, alerts, and analytics." },
          { name: "common/", description: "Intro screens and role selection." },
        ],
      },
      { name: "services/", description: "Authentication, location, weather, and related integrations." },
      { name: "widgets/", description: "Reusable Flutter interface components." },
      { name: "live_osm_map.dart", description: "OpenStreetMap widget that plots report locations." },
    ],
  },
  { name: "assets/", description: "Images and icons used by the app." },
  { name: "android/", description: "Android platform files and build settings." },
  { name: "ios/", description: "iOS platform files and build settings." },
  { name: "web/", description: "Web application entry files." },
  { name: "test/", description: "Flutter tests." },
  { name: "firestore.rules", description: "Access rules for the Cloud Firestore database." },
  { name: "pubspec.yaml", description: "Flutter dependencies and asset registration." },
];

export default function TarangPage() {
  return (
    <ProjectDetail
      project={tarang}
      techStack={techStack}
      overview={(
        <>
          <p>
            Tarang is a Flutter app for reporting maritime hazards. Citizens can submit an incident with its location, a photo, and a severity rating, then follow its status. A live map lets users see where active reports are concentrated along the coast.
          </p>
          <p>
            Maritime officials use a separate dashboard to review incoming reports, update their status, and monitor trends. Cloud Firestore streams those updates to the citizen and official views.
          </p>
        </>
      )}
    >
      <RepositoryStructure root="Tarang" entries={repositoryEntries} />
    </ProjectDetail>
  );
}
