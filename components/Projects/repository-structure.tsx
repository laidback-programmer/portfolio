import { serif } from "@/lib/serif";
import { File, Folder, Tree } from "@/components/ui/file-tree";

export type RepositoryEntry = {
  name: string;
  description: string;
  children?: readonly RepositoryEntry[];
};

function renderRepositoryEntries(entries: readonly RepositoryEntry[], parentPath: string) {
  return entries.map(({ name, description, children }) => {
    const isFolder = name.endsWith("/");
    const label = isFolder ? name.slice(0, -1) : name;
    const id = `${parentPath}/${label}`;

    if (isFolder) {
      return (
        <Folder key={id} value={id} element={label} title={description}>
          {children && renderRepositoryEntries(children, id)}
        </Folder>
      );
    }

    return (
      <File key={id} value={id} title={description} aria-description={description}>
        {label}
      </File>
    );
  });
}

export function RepositoryStructure({ root, entries }: {
  root: string;
  entries: readonly RepositoryEntry[];
}) {
  return (
    <section aria-labelledby="repository-structure" className="mt-10 border-t border-[var(--works-rule)] pt-7 md:mt-14 md:pt-9">
      <h2 id="repository-structure" className={`${serif.className} text-3xl tracking-tight md:text-4xl`}>
        Repository structure
      </h2>
      <p className="mt-2 text-sm text-[var(--works-muted)]">Key files and directories on the main branch.</p>
      <Tree
        role="group"
        aria-label={`${root} files and folders`}
        className="mt-5 max-w-5xl border border-[var(--works-rule)] p-3 font-mono sm:p-5"
        initialExpandedItems={[root]}
      >
        <Folder value={root} element={root}>
          {renderRepositoryEntries(entries, root)}
        </Folder>
      </Tree>
    </section>
  );
}
